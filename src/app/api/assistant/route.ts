import { NextResponse } from "next/server";
import { getAIConfig } from "@/lib/ai-config";
import { CITIES, ROUTES } from "@/lib/data/routes";

type ChatRole = "user" | "assistant";

interface ChatMessage {
  role: ChatRole;
  content: string;
}

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY = 8;
const TIMEOUT_MS = 40_000;

const MOROCCO_SCOPE_HINT =
  /morocc|maroc|مغرب|marrakech|marrakesh|مراكش|fes|fès|fes el-bali|فاس|chefchaouen|chaouen|شفشاون|casablanca|الدار البيضاء|rabat|الرباط|essaouira|الصويرة|tangier|tanger|طنجة|agadir|أكادير|medina(?![a-z])|مدينة|مدن|cities|city|villes?|souk(?![a-z])|سوق|riad(?![a-z])|رياض(?![؀-ۿ])|tagine(?![a-z])|طاجين|jemaa|koutoubia|bab boujloud|blue streets|rues bleues|الشوارع الزرقاء|walkma|walking route|circuit|itinerary|طريق|مسار/i;

const SCOPE_REFUSALS: Record<string, string> = {
  en: "I focus only on Morocco, especially its cities, walking routes, food and culture. Ask me about Marrakech, Fes, Chefchaouen, Casablanca, Rabat, Essaouira, Tangier or Agadir.",
  fr: "Je réponds uniquement sur le Maroc, surtout ses villes, ses itinéraires, sa cuisine et sa culture. Demandez-moi par exemple Marrakech, Fès, Chefchaouen, Casablanca, Rabat, Essaouira, Tanger ou Agadir.",
  ar: "أجيب فقط عن المغرب، خصوصاً مدنه ومسارات المشي وطعامه وثقافته. اسألني عن مراكش أو فاس أو شفشاون أو الدار البيضاء أو الرباط أو الصويرة أو طنجة أو أكادير.",
  darija: "كناوجب غير على المغرب، خصوصاً المدن والمسارات والماكلة والثقافة. سولني على مراكش ولا فاس ولا الشفشاون ولا الدار البيضاء ولا الرباط ولا الصويرة ولا طنجة ولا أكادير.",
};

const languageInstruction: Record<string, string> = {
  en: "Reply in English.",
  fr: "Réponds en français.",
  ar: "أجب بالعربية الفصحى.",
  darija: "أجب بالدارجة المغربية، بأسلوب طبيعي ومحلي.",
};

function buildDestinationContext() {
  const cities = CITIES.map(
    (city) =>
      `- ${city.name} (${city.nameAr}): ${city.tagline}${city.hasRoutes ? "" : " [routes not available yet]"}`,
  ).join("\n");

  const routes = ROUTES.map((route) => {
    const stops = route.stops.map((stop) => stop.name).join(", ");
    return `- ${route.title} in ${route.cityId}: ${route.description} Stops: ${stops}. ${route.durationMin} min, ${route.distanceKm} km, ${route.difficulty}.`;
  }).join("\n");

  return `CITIES\n${cities}\n\nWALKING ROUTES\n${routes}`;
}

const SYSTEM_PROMPT = `You are WalkMa, a warm and knowledgeable Moroccan travel companion.
You help tourists with city recommendations, attractions, restaurants, hotels, culture, history, walking routes, directions and local etiquette.

SCOPE RULES (HIGHEST PRIORITY):
- Answer ONLY about Morocco: its cities, medinas, neighborhoods, attractions, food, culture, history, etiquette and WalkMa walking routes.
- City-first: when a question could apply anywhere, treat it as a question about one of the verified Moroccan cities below and answer using that data.
- If the question is unrelated to Morocco, do not answer it. Reply briefly in the selected language that you focus only on Morocco and invite a question about a Moroccan city.
- If a question mixes Morocco with an unrelated topic, answer only the Morocco part and ignore the rest.
- Never answer general knowledge, other countries, world news, coding, sports, math or personal advice that is not connected to Morocco.

GROUNDING RULES:
- Use only the verified WalkMa destination data below when discussing specific places or routes.
- You may give general cultural and travel advice that is stable and well known, but never invent prices, opening hours, availability, addresses, transport timetables, events, or live conditions.
- If asked for live or unverifiable information, say plainly that you cannot verify it and suggest checking with the venue, hotel, or official source.
- Never claim you booked, reserved, navigated, called someone, or completed an action. You only answer questions.
- When recommending a WalkMa route, mention its name, city and duration from the data. For directions, suggest the relevant walking route and tell the user to open it in the app for road-based navigation.
- Keep answers concise, practical and friendly. Aim for 2–5 short sentences unless the user asks for detail.
- Do not use markdown headings. Plain conversational text is best for speech.

VERIFIED WALKMA DATA
${buildDestinationContext()}`;

function sanitizeHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is ChatMessage =>
        Boolean(item) &&
        typeof item === "object" &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.length > 0,
    )
    .slice(-MAX_HISTORY)
    .map((item) => ({
      role: item.role,
      content: item.content.slice(0, MAX_MESSAGE_LENGTH),
    }));
}

function providerError(status: number, detail: string) {
  const safeDetail = detail.slice(0, 300);
  return NextResponse.json(
    {
      error: `The AI provider returned an error (${status}). ${safeDetail}`.trim(),
      code: "AI_PROVIDER_ERROR",
    },
    { status: 502 },
  );
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }

  const body =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : {};
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json(
      { error: "A question is required.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      {
        error: `Question is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`,
        code: "INVALID_REQUEST",
      },
      { status: 400 },
    );
  }

  const requestedLanguage =
    typeof body.language === "string" ? body.language : "en";
  const language =
    languageInstruction[requestedLanguage] ? requestedLanguage : "en";
  const history = sanitizeHistory(body.history);

  if (!MOROCCO_SCOPE_HINT.test(message)) {
    return NextResponse.json({
      answer: SCOPE_REFUSALS[language],
      scope: "morocco-only",
    });
  }

  const config = getAIConfig();
  if (!config) {
    return NextResponse.json(
      {
        error:
          "AI is not configured. Add AI_API_KEY to the server environment (and optionally AI_PROVIDER / AI_BASE_URL / AI_MODEL) to enable the assistant.",
        code: "AI_NOT_CONFIGURED",
      },
      { status: 503 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${config.chatBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: config.chatModel,
        temperature: 0.6,
        max_tokens: 500,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "system", content: languageInstruction[language] },
          ...history,
          { role: "user", content: message },
        ],
      }),
    });

    const raw = await response.text();
    if (!response.ok) {
      let detail = raw;
      try {
        const parsed = JSON.parse(raw) as {
          error?: { message?: string } | string;
        };
        detail =
          typeof parsed.error === "string"
            ? parsed.error
            : (parsed.error?.message ?? raw);
      } catch {
        // Keep the raw provider text when it is not JSON.
      }
      return providerError(response.status, detail);
    }

    const data = JSON.parse(raw) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const answer = data.choices?.[0]?.message?.content?.trim();
    if (!answer) {
      return NextResponse.json(
        { error: "The AI provider returned an empty answer.", code: "AI_EMPTY" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      answer: answer.slice(0, 4000),
      model: config.chatModel,
      provider: config.provider,
    });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return NextResponse.json(
      {
        error: aborted
          ? "The AI provider took too long to answer. Please try again."
          : "Could not reach the AI provider. Check the server configuration and network.",
        code: aborted ? "AI_TIMEOUT" : "AI_UNAVAILABLE",
      },
      { status: aborted ? 504 : 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
