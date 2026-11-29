import { NextResponse } from "next/server";
import { getAIConfig } from "@/lib/ai-config";

const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const GEMINI_INLINE_MAX_AUDIO_BYTES = 20 * 1024 * 1024;
const TIMEOUT_MS = 30_000;

const transcriptionLanguage: Record<string, string> = {
  en: "en",
  fr: "fr",
  ar: "ar",
  darija: "ar",
};

const geminiLanguageCodes: Record<string, string[]> = {
  en: ["en-US"],
  fr: ["fr-FR"],
  ar: ["ar-EG"],
  darija: [],
};

const geminiVocabulary = [
  "Marrakech",
  "Fes",
  "Chefchaouen",
  "Casablanca",
  "Rabat",
  "Essaouira",
  "Tangier",
  "Agadir",
  "Jemaa el-Fnaa",
  "Medina",
  "souk",
  "riad",
  "Darija",
];

function safeFilename(name: string) {
  const base = name.split(/[\\/]/).pop() ?? "voice.webm";
  return base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "voice.webm";
}

function errorDetail(raw: string) {
  try {
    const parsed = JSON.parse(raw) as {
      error?: { message?: string } | string;
    };
    return typeof parsed.error === "string"
      ? parsed.error
      : (parsed.error?.message ?? raw);
  } catch {
    return raw;
  }
}

function extractGeminiText(raw: string) {
  try {
    const data = JSON.parse(raw) as {
      output_text?: string;
      steps?: Array<{
        content?: Array<{ type?: string; text?: string }>;
      }>;
    };
    if (typeof data.output_text === "string" && data.output_text.trim()) {
      return data.output_text.trim();
    }
    for (const step of data.steps ?? []) {
      for (const item of step.content ?? []) {
        if (typeof item.text === "string" && item.text.trim()) {
          return item.text.trim();
        }
      }
    }
  } catch {
    // Keep the missing-transcript error below.
  }
  return "";
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }

  const audio = formData.get("audio");
  if (!(audio instanceof File) || audio.size === 0) {
    return NextResponse.json(
      { error: "An audio recording is required.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Recording is too large (maximum 25 MB).", code: "AUDIO_TOO_LARGE" },
      { status: 413 },
    );
  }

  const requestedLanguage =
    typeof formData.get("language") === "string"
      ? (formData.get("language") as string)
      : "en";
  const language = transcriptionLanguage[requestedLanguage];

  const config = getAIConfig();
  if (!config) {
    return NextResponse.json(
      {
        error:
          "Speech-to-text is not configured. Add AI_API_KEY to the server environment to enable the audio fallback.",
        code: "AI_NOT_CONFIGURED",
      },
      { status: 503 },
    );
  }

  if (config.provider === "gemini" && audio.size > GEMINI_INLINE_MAX_AUDIO_BYTES) {
    return NextResponse.json(
      {
        error:
          "Recording is too large for inline Gemini transcription (maximum 20 MB).",
        code: "AUDIO_TOO_LARGE",
      },
      { status: 413 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response =
      config.provider === "gemini"
        ? await fetch(
            `${config.nativeBaseUrl ?? "https://generativelanguage.googleapis.com/v1beta"}/interactions`,
            {
              method: "POST",
              headers: {
                "x-goog-api-key": config.apiKey,
                "Content-Type": "application/json",
                "Api-Revision": "2026-05-20",
              },
              signal: controller.signal,
              body: JSON.stringify({
                model: config.transcriptionModel.startsWith("models/")
                  ? config.transcriptionModel
                  : `models/${config.transcriptionModel}`,
                input: [
                  {
                    type: "audio",
                    data: Buffer.from(await audio.arrayBuffer()).toString("base64"),
                    mime_type: audio.type || "audio/webm",
                  },
                ],
                generation_config: {
                  transcription_config: {
                    language_codes: geminiLanguageCodes[requestedLanguage] ?? [],
                    custom_vocabulary: geminiVocabulary,
                  },
                },
              }),
            },
          )
        : await fetch(`${config.chatBaseUrl}/audio/transcriptions`, {
            method: "POST",
            headers: { Authorization: `Bearer ${config.apiKey}` },
            signal: controller.signal,
            body: (() => {
              const body = new FormData();
              body.append("model", config.transcriptionModel);
              body.append("file", audio, safeFilename(audio.name));
              if (language) body.append("language", language);
              body.append(
                "prompt",
                "WalkMa travel assistant in Morocco. Place names include Marrakech, Fes, Chefchaouen, Casablanca, Rabat, Essaouira, Tangier and Agadir.",
              );
              return body;
            })(),
          });

    const raw = await response.text();
    if (!response.ok) {
      const detail = errorDetail(raw);
      return NextResponse.json(
        {
          error: `Speech-to-text provider returned an error (${response.status}). ${detail}`.trim(),
          code: "TRANSCRIPTION_PROVIDER_ERROR",
        },
        { status: 502 },
      );
    }

    const text =
      config.provider === "gemini"
        ? extractGeminiText(raw)
        : (() => {
            try {
              return (JSON.parse(raw) as { text?: string }).text?.trim() ?? "";
            } catch {
              return "";
            }
          })();

    if (!text) {
      return NextResponse.json(
        { error: "No speech was detected.", code: "NO_SPEECH" },
        { status: 422 },
      );
    }

    return NextResponse.json({ text: text.slice(0, 4000) });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return NextResponse.json(
      {
        error: aborted
          ? "Transcription took too long. Please try again."
          : "Could not reach the speech-to-text provider.",
        code: aborted ? "TRANSCRIPTION_TIMEOUT" : "TRANSCRIPTION_UNAVAILABLE",
      },
      { status: aborted ? 504 : 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
