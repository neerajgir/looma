/**
 * Provider presets for the BYOK AI layer.
 *
 * Everything here is client-safe: no secrets, no server-only imports.
 * Any OpenAI-compatible endpoint works — presets only prefill URL, model and
 * key hints, plus the small transport quirks some vendors need.
 */

export type AIProviderId =
  | "openai"
  | "openrouter"
  | "groq"
  | "gemini"
  | "mistral"
  | "deepseek"
  | "together"
  | "ollama"
  | "azure"
  | "custom";

export type AIProviderPreset = {
  id: AIProviderId;
  name: string;
  baseUrl: string;
  defaultModel: string;
  keyHint: string;
  /** Local or self-hosted providers that do not require a real key. */
  keyOptional?: boolean;
  description: string;
};

export const AZURE_API_VERSION = "2024-10-21";

export const AI_PROVIDERS: AIProviderPreset[] = [
  {
    id: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    keyHint: "sk-...",
    description: "Official OpenAI API.",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "openai/gpt-4o-mini",
    keyHint: "sk-or-...",
    description: "One key for hundreds of models.",
  },
  {
    id: "groq",
    name: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    defaultModel: "llama-3.3-70b-versatile",
    keyHint: "gsk_...",
    description: "Very fast Llama and Whisper models.",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    defaultModel: "gemini-2.0-flash",
    keyHint: "AIza...",
    description: "Gemini through the OpenAI-compatible endpoint.",
  },
  {
    id: "mistral",
    name: "Mistral",
    baseUrl: "https://api.mistral.ai/v1",
    defaultModel: "mistral-large-latest",
    keyHint: "...",
    description: "Mistral open and commercial models.",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    keyHint: "sk-...",
    description: "Low-cost reasoning and chat models.",
  },
  {
    id: "together",
    name: "Together AI",
    baseUrl: "https://api.together.xyz/v1",
    defaultModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
    keyHint: "...",
    description: "Open models hosted on Together.",
  },
  {
    id: "ollama",
    name: "Ollama / LM Studio",
    baseUrl: "http://localhost:11434/v1",
    defaultModel: "llama3.2",
    keyHint: "No key needed",
    keyOptional: true,
    description: "Local models on your machine.",
  },
  {
    id: "azure",
    name: "Azure OpenAI",
    baseUrl: "",
    defaultModel: "gpt-4o-mini",
    keyHint: "Azure key",
    description:
      "Use your deployment URL, e.g. https://<resource>.openai.azure.com/openai/deployments/<deployment>",
  },
  {
    id: "custom",
    name: "Custom endpoint",
    baseUrl: "",
    defaultModel: "",
    keyHint: "...",
    description: "Any OpenAI-compatible base URL.",
  },
];

const PROVIDER_BY_ID = new Map(AI_PROVIDERS.map((p) => [p.id, p]));

export function getProviderPreset(id: AIProviderId): AIProviderPreset {
  return PROVIDER_BY_ID.get(id) ?? PROVIDER_BY_ID.get("custom")!;
}

function normalizeForMatch(value?: string | null): string {
  const trimmed = value?.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(trimmed);
    return `${url.protocol}//${url.host}${url.pathname}`
      .replace(/\/+$/, "")
      .toLowerCase();
  } catch {
    return trimmed.replace(/\/+$/, "").toLowerCase();
  }
}

function isLocalHost(value: string): boolean {
  try {
    const { hostname } = new URL(value);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname === "[::1]" ||
      hostname.endsWith(".local")
    );
  } catch {
    return false;
  }
}

/** Infers the provider from a base URL. Falls back to `custom`. */
export function detectProvider(
  baseUrl?: string | null
): AIProviderPreset {
  const raw = baseUrl?.trim() ?? "";
  const normalized = normalizeForMatch(raw);

  if (!normalized) return getProviderPreset("custom");

  if (normalized.includes("openai.azure.com")) {
    return getProviderPreset("azure");
  }

  if (isLocalHost(raw)) {
    return getProviderPreset("ollama");
  }

  const match = AI_PROVIDERS.filter((provider) => provider.baseUrl)
    .map((provider) => ({
      provider,
      prefix: normalizeForMatch(provider.baseUrl),
    }))
    .filter(({ prefix }) => normalized.startsWith(prefix))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0];

  return match?.provider ?? getProviderPreset("custom");
}
