export type AIProvider = "openai" | "gemini";

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  chatBaseUrl: string;
  chatModel: string;
  transcriptionModel: string;
  nativeBaseUrl?: string;
}

const OPENAI_CHAT_BASE_URL = "https://api.openai.com/v1";
const GEMINI_OPENAI_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai";

function trimTrailingSlashes(value: string) {
  return value.replace(/\/+$/, "");
}

function isGoogleGenerativeLanguageUrl(value: string) {
  return value.includes("generativelanguage.googleapis.com");
}

export function getAIConfig(): AIConfig | null {
  const apiKey = process.env.AI_API_KEY?.trim();
  if (!apiKey) return null;

  const explicitProvider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const configuredBaseUrl = process.env.AI_BASE_URL?.trim();
  const looksLikeGemini =
    explicitProvider === "gemini" ||
    (!explicitProvider &&
      ((configuredBaseUrl && isGoogleGenerativeLanguageUrl(configuredBaseUrl)) ||
        apiKey.startsWith("AIza")));
  const provider: AIProvider = looksLikeGemini ? "gemini" : "openai";

  const configured = configuredBaseUrl
    ? trimTrailingSlashes(configuredBaseUrl)
    : looksLikeGemini
      ? GEMINI_OPENAI_BASE_URL
      : OPENAI_CHAT_BASE_URL;

  const chatBaseUrl =
    looksLikeGemini &&
    isGoogleGenerativeLanguageUrl(configured) &&
    !configured.endsWith("/openai")
      ? `${configured}/openai`
      : configured;

  return {
    provider,
    apiKey,
    chatBaseUrl,
    chatModel:
      process.env.AI_MODEL?.trim() ||
      (looksLikeGemini ? "gemini-3.5-flash-lite" : "gpt-4o-mini"),
    transcriptionModel:
      process.env.AI_TRANSCRIPTION_MODEL?.trim() ||
      (looksLikeGemini ? "gemini-3.5-transcribe" : "whisper-1"),
    nativeBaseUrl: looksLikeGemini
      ? chatBaseUrl.replace(/\/openai$/, "")
      : undefined,
  };
}
