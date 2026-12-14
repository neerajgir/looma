import OpenAI from "openai";
import { eq } from "drizzle-orm";
import { db, users } from "@/db";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import {
  AZURE_API_VERSION,
  detectProvider,
  type AIProviderId,
} from "@/lib/ai-providers";

export const DEFAULT_AI_BASE_URL = "https://api.openai.com/v1";
export const DEFAULT_AI_MODEL = "gpt-4o-mini";

/** Placeholder stored for providers that run without a key (local models). */
const KEYLESS_PLACEHOLDER = "no-key-required";

const ALLOWED_ELEMENT_TYPES = new Set([
  "rectangle",
  "diamond",
  "ellipse",
  "arrow",
  "line",
  "text",
]);

const MAX_ELEMENTS = 80;

export type StoredAISettings = {
  apiKey: string;
  baseUrl: string;
  model: string;
};

export type AISettingsSummary = {
  configured: boolean;
  provider: AIProviderId;
  providerName: string;
  baseUrl: string;
  model: string;
  keyPreview: string | null;
  keyOptional: boolean;
};

export type DiagramSettingsInput = {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
};

export type GeneratedDoc = {
  title: string;
  markdown: string;
};

export class AIConfigurationError extends Error {}

function normalizeBaseUrl(value?: string | null): string {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_AI_BASE_URL;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AIConfigurationError(
      "Base URL must be a valid URL, e.g. https://api.openai.com/v1"
    );
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new AIConfigurationError(
      "Base URL must start with http:// or https://"
    );
  }

  return trimmed.replace(/\/+$/, "");
}

/** Azure needs `api-version` as a query param, which the OpenAI SDK adds separately. */
function splitAzureUrl(baseUrl: string): { url: string; apiVersion: string } {
  const match = baseUrl.match(/[?&]api-version=([^&]+)/i);
  const apiVersion = match
    ? decodeURIComponent(match[1])
    : AZURE_API_VERSION;
  const url = baseUrl
    .replace(/([?&])api-version=[^&]*/i, "$1")
    .replace(/[?&]$/, "")
    .replace(/\/+$/, "");

  return { url, apiVersion };
}

function maskKey(apiKey: string): string | null {
  if (apiKey === KEYLESS_PLACEHOLDER) return null;
  if (apiKey.length <= 4) return "••••";
  return `••••${apiKey.slice(-4)}`;
}

function summarize(settings: StoredAISettings | null): AISettingsSummary {
  const provider = detectProvider(
    settings?.baseUrl ?? DEFAULT_AI_BASE_URL
  );

  if (!settings) {
    return {
      configured: false,
      provider: provider.id,
      providerName: provider.name,
      baseUrl: DEFAULT_AI_BASE_URL,
      model: DEFAULT_AI_MODEL,
      keyPreview: null,
      keyOptional: !!provider.keyOptional,
    };
  }

  return {
    configured: true,
    provider: provider.id,
    providerName: provider.name,
    baseUrl: settings.baseUrl,
    model: settings.model,
    keyPreview: maskKey(settings.apiKey),
    keyOptional: !!provider.keyOptional,
  };
}

export async function getStoredAISettings(
  email: string
): Promise<StoredAISettings | null> {
  const [row] = await db
    .select({
      apiKey: users.aiApiKey,
      baseUrl: users.aiBaseUrl,
      model: users.aiModel,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!row?.apiKey) return null;

  return {
    apiKey: decryptSecret(row.apiKey),
    baseUrl: row.baseUrl ?? DEFAULT_AI_BASE_URL,
    model: row.model ?? DEFAULT_AI_MODEL,
  };
}

export async function getAISettingsSummary(
  email: string
): Promise<AISettingsSummary> {
  return summarize(await getStoredAISettings(email));
}

export async function saveAISettings(
  email: string,
  input: DiagramSettingsInput
): Promise<AISettingsSummary> {
  const existing = await getStoredAISettings(email);
  const baseUrl = normalizeBaseUrl(input.baseUrl ?? existing?.baseUrl);
  const model =
    input.model?.trim() || existing?.model || DEFAULT_AI_MODEL;

  const provider = detectProvider(baseUrl);
  const previousProvider = existing
    ? detectProvider(existing.baseUrl).id
    : null;

  const canReuseStoredKey =
    !!existing &&
    previousProvider === provider.id &&
    existing.apiKey !== KEYLESS_PLACEHOLDER;

  const apiKey =
    input.apiKey?.trim() ||
    (canReuseStoredKey ? existing!.apiKey : "") ||
    (provider.keyOptional ? KEYLESS_PLACEHOLDER : "");

  if (!apiKey) {
    throw new AIConfigurationError(
      `${provider.name} requires an API key.`
    );
  }

  await db
    .insert(users)
    .values({
      email,
      aiApiKey: encryptSecret(apiKey),
      aiBaseUrl: baseUrl,
      aiModel: model,
    })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        aiApiKey: encryptSecret(apiKey),
        aiBaseUrl: baseUrl,
        aiModel: model,
      },
    });

  return summarize({ apiKey, baseUrl, model });
}

export async function clearAISettings(email: string): Promise<void> {
  await db
    .update(users)
    .set({ aiApiKey: null, aiBaseUrl: null, aiModel: null })
    .where(eq(users.email, email));
}

export function createAIClient(settings: StoredAISettings): OpenAI {
  const provider = detectProvider(settings.baseUrl);
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (provider.id === "azure") {
    const { url, apiVersion } = splitAzureUrl(settings.baseUrl);

    return new OpenAI({
      apiKey: settings.apiKey || "azure",
      baseURL: url,
      defaultHeaders: { "api-key": settings.apiKey },
      defaultQuery: { "api-version": apiVersion },
    });
  }

  const extraHeaders: Record<string, string> = {};

  if (provider.id === "openrouter") {
    extraHeaders["HTTP-Referer"] = appUrl;
    extraHeaders["X-Title"] = "Looma";
  }

  return new OpenAI({
    apiKey:
      settings.apiKey && settings.apiKey !== KEYLESS_PLACEHOLDER
        ? settings.apiKey
        : "local-model",
    baseURL: settings.baseUrl,
    defaultHeaders:
      Object.keys(extraHeaders).length > 0 ? extraHeaders : undefined,
  });
}

const SYSTEM_PROMPT = `You are Looma's diagram engine. You convert a written idea into an Excalidraw scene and a matching written document.

Return a single JSON object shaped exactly like:
{"elements":[ ... ],"doc":{"title":"...","markdown":"..."}}

Element rules:
- Allowed types: "rectangle", "diamond", "ellipse", "arrow", "line", "text".
- Every element needs: id (unique string), type, x, y (integers, >= 0).
- Shapes also need width and height (integers, >= 20).
- Put readable copy in label: {"text": "..."} on shapes instead of separate text elements.
- Connect shapes with arrows that reference ids: {"type":"arrow","id":"a1","x":0,"y":0,"start":{"id":"node1"},"end":{"id":"node2"}}.
- Define nodes before the arrows that use them.
- Keep the layout readable: >= 60px gaps between nodes, flow left to right or top to bottom.
- Use 4-14 elements unless the user explicitly asks for more. Never exceed 40.

Document rules:
- "title" is a short plain-text title, 3-8 words.
- "markdown" is a complete GitHub-flavored markdown document.
- Start with "# <title>".
- Add a one-paragraph summary, then 2-4 sections such as "## Overview", "## How it works", and "## Components" or "## Steps".
- Explain the same idea as the diagram. Mention every shape label in the diagram.
- Use bullets and bold text for scanning. Keep it 150-350 words.
- No code fences unless the user explicitly asks for code.

No comments, no trailing commas, no explanations outside the JSON.`;

function buildUserPrompt(payload: {
  prompt: string;
  mode?: string;
  instruction?: string;
}): string {
  const lines = [`Diagram kind: ${payload.mode ?? "diagram"}`];

  if (payload.instruction) {
    lines.push(`Style guidance: ${payload.instruction}`);
  }

  lines.push(`Request: ${payload.prompt}`);
  return lines.join("\n");
}

function coerceNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function extractJson(raw: string): unknown {
  const trimmed = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Model did not return JSON.");
  }

  return JSON.parse(trimmed.slice(start, end + 1));
}

function sanitizeElements(value: unknown): Record<string, unknown>[] {
  const parsed = value as { elements?: unknown };
  const list = Array.isArray(parsed?.elements)
    ? parsed.elements
    : Array.isArray(value)
      ? value
      : null;

  if (!list) throw new Error("Model response is missing an elements array.");

  const elements = list
    .filter(
      (el): el is Record<string, unknown> =>
        !!el &&
        typeof el === "object" &&
        ALLOWED_ELEMENT_TYPES.has(String((el as Record<string, unknown>).type))
    )
    .slice(0, MAX_ELEMENTS)
    .map((el, index) => {
      const type = String(el.type);
      const base: Record<string, unknown> = {
        id:
          typeof el.id === "string" && el.id.trim()
            ? el.id
            : `ai-${index}`,
        type,
        x: coerceNumber(el.x, index * 40),
        y: coerceNumber(el.y, 0),
      };

      if (type === "arrow" || type === "line") {
        if (el.start && typeof el.start === "object") base.start = el.start;
        if (el.end && typeof el.end === "object") base.end = el.end;
        base.width = Math.max(20, coerceNumber(el.width, 120));
        base.height = coerceNumber(el.height, 0);
        return base;
      }

      base.width = Math.max(20, coerceNumber(el.width, type === "text" ? 160 : 180));
      base.height = Math.max(
        20,
        coerceNumber(el.height, type === "text" ? 40 : 80)
      );

      if (el.label && typeof el.label === "object") base.label = el.label;
      if (el.backgroundColor) base.backgroundColor = el.backgroundColor;
      if (el.strokeColor) base.strokeColor = el.strokeColor;

      return base;
    });

  if (elements.length === 0) {
    throw new Error("Model returned no usable elements.");
  }

  // Drop bindings that point at shapes the model forgot to emit, otherwise
  // Excalidraw logs "No element for start binding" and draws a stray arrow.
  const ids = new Set(
    elements
      .filter((el) => el.type !== "arrow" && el.type !== "line")
      .map((el) => String(el.id))
  );

  for (const el of elements) {
    if (el.type !== "arrow" && el.type !== "line") continue;

    if (el.start && ids.has(String((el.start as { id?: unknown }).id)) === false) {
      delete el.start;
    }

    if (el.end && ids.has(String((el.end as { id?: unknown }).id)) === false) {
      delete el.end;
    }
  }

  return elements;
}

function fallbackTitle(prompt: string): string {
  const firstLine =
    prompt
      .split("\n")
      .map((line) => line.replace(/^[#\-*\d.\s]+/, "").trim())
      .find(Boolean) ?? "";

  return (firstLine || "Generated diagram").slice(0, 80);
}

function collectLabels(elements: Record<string, unknown>[]): string[] {
  const labels: string[] = [];

  for (const element of elements) {
    const label = element.label as { text?: unknown } | undefined;
    const text = label?.text ?? element.text;

    if (typeof text === "string" && text.trim()) {
      labels.push(text.trim());
    }
  }

  return labels;
}

function buildFallbackDoc(
  prompt: string,
  elements: Record<string, unknown>[]
): GeneratedDoc {
  const title = fallbackTitle(prompt);
  const labels = collectLabels(elements);
  const parts = [
    `# ${title}`,
    "",
    prompt.trim(),
    "",
    "## Overview",
    "",
    `This document describes **${title.toLowerCase()}** and the diagram generated alongside it.`,
  ];

  if (labels.length) {
    parts.push("", "## Components", "");
    for (const label of labels) {
      parts.push(`- **${label}**`);
    }
  }

  parts.push(
    "",
    "## How it works",
    "",
    "Follow the diagram from the starting point and move through each connected step in order. Each shape represents a single part of the flow, and arrows show how work moves between them.",
    ""
  );

  return { title, markdown: parts.join("\n") };
}

function sanitizeDocument(
  value: unknown,
  prompt: string,
  elements: Record<string, unknown>[]
): GeneratedDoc {
  const fallback = buildFallbackDoc(prompt, elements);
  const raw = (value as { doc?: unknown })?.doc;

  if (!raw || typeof raw !== "object") return fallback;

  const doc = raw as { title?: unknown; markdown?: unknown };
  const markdown =
    typeof doc.markdown === "string" ? doc.markdown.trim() : "";
  const title =
    typeof doc.title === "string" && doc.title.trim()
      ? doc.title.trim()
      : fallback.title;

  if (!markdown) return fallback;

  return {
    title: title.slice(0, 120),
    markdown: markdown.slice(0, 20_000),
  };
}

export async function generateDiagramElements(payload: {
  settings: StoredAISettings;
  prompt: string;
  mode?: string;
  instruction?: string;
}): Promise<{
  elements: Record<string, unknown>[];
  doc: GeneratedDoc;
  model: string;
  baseUrl: string;
  usage: { promptTokens?: number; completionTokens?: number } | null;
}> {
  const client = createAIClient(payload.settings);

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: buildUserPrompt(payload) },
  ];

  let completion: OpenAI.Chat.ChatCompletion;

  try {
    completion = await client.chat.completions.create({
      model: payload.settings.model,
      temperature: 0.4,
      messages,
    });
  } catch (error) {
    // Some OpenAI-compatible vendors reject tuning params (reasoning models,
    // strict gateways). Retry once with the minimal payload before failing.
    const isParamRejection =
      error instanceof OpenAI.BadRequestError &&
      /temperature|unsupported|unrecognized|invalid parameter/i.test(
        error.message
      );

    if (!isParamRejection) throw error;

    completion = await client.chat.completions.create({
      model: payload.settings.model,
      messages,
    });
  }

  const content = completion.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Model returned an empty response.");
  }

  const parsed = extractJson(content);
  const elements = sanitizeElements(parsed);
  const doc = sanitizeDocument(parsed, payload.prompt, elements);

  return {
    elements,
    doc,
    model: payload.settings.model,
    baseUrl: payload.settings.baseUrl,
    usage: completion.usage
      ? {
          promptTokens: completion.usage.prompt_tokens,
          completionTokens: completion.usage.completion_tokens,
        }
      : null,
  };
}
