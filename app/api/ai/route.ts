import { currentUser } from "@clerk/nextjs/server";
import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import {
  AIConfigurationError,
  clearAISettings,
  generateDiagramElements,
  getAISettingsSummary,
  getStoredAISettings,
  saveAISettings,
} from "@/lib/ai";
import { consumeCredit, getUserCredits } from "@/lib/credits";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_PROMPT_LENGTH = 2000;

async function getSessionEmail(): Promise<string | null> {
  const user = await currentUser();
  return user?.primaryEmailAddress?.emailAddress ?? null;
}

/** Returns the current user's BYOK configuration. The key itself is never sent. */
export async function GET() {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const settings = await getAISettingsSummary(email);
    return NextResponse.json(settings);
  } catch (error) {
    console.error("Failed to read AI settings:", error);
    return NextResponse.json(
      { error: "Failed to read AI settings" },
      { status: 500 }
    );
  }
}

/** Saves or updates the OpenAI-compatible provider used by the current user. */
export async function PUT(req: NextRequest) {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const settings = await saveAISettings(email, {
      apiKey: typeof body.apiKey === "string" ? body.apiKey : undefined,
      baseUrl: typeof body.baseUrl === "string" ? body.baseUrl : undefined,
      model: typeof body.model === "string" ? body.model : undefined,
    });

    return NextResponse.json(settings);
  } catch (error) {
    if (error instanceof AIConfigurationError) {
      return NextResponse.json(
        { error: "INVALID_AI_SETTINGS", message: error.message },
        { status: 400 }
      );
    }

    console.error("Failed to save AI settings:", error);
    return NextResponse.json(
      { error: "Failed to save AI settings" },
      { status: 500 }
    );
  }
}

/** Removes the stored provider key. */
export async function DELETE() {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await clearAISettings(email);
    return NextResponse.json({ configured: false });
  } catch (error) {
    console.error("Failed to clear AI settings:", error);
    return NextResponse.json(
      { error: "Failed to clear AI settings" },
      { status: 500 }
    );
  }
}

/** Generates Excalidraw element skeletons with the user's own provider key. */
export async function POST(req: NextRequest) {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    prompt?: unknown;
    mode?: unknown;
    instruction?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return NextResponse.json(
      { error: "INVALID_PROMPT", message: "A prompt is required." },
      { status: 400 }
    );
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      {
        error: "INVALID_PROMPT",
        message: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.`,
      },
      { status: 400 }
    );
  }

  const mode = typeof body.mode === "string" ? body.mode : undefined;
  const instruction =
    typeof body.instruction === "string" ? body.instruction : undefined;

  try {
    const settings = await getStoredAISettings(email);

    if (!settings) {
      return NextResponse.json(
        {
          error: "AI_NOT_CONFIGURED",
          message:
            "Connect an OpenAI-compatible provider before generating diagrams.",
        },
        { status: 428 }
      );
    }

    const credits = await getUserCredits(email);

    if (credits !== null && credits <= 0) {
      return NextResponse.json(
        {
          error: "CREDITS_EXHAUSTED",
          message: "You are out of credits. Top up to keep generating.",
          credits: 0,
        },
        { status: 402 }
      );
    }

    const result = await generateDiagramElements({
      settings,
      prompt,
      mode,
      instruction,
    });

    const remaining =
      credits === null ? null : await consumeCredit(email);

    return NextResponse.json({ ...result, credits: remaining });
  } catch (error) {
    if (error instanceof AIConfigurationError) {
      return NextResponse.json(
        { error: "INVALID_AI_SETTINGS", message: error.message },
        { status: 400 }
      );
    }

    if (error instanceof OpenAI.AuthenticationError) {
      return NextResponse.json(
        {
          error: "PROVIDER_AUTH_FAILED",
          message: "The AI provider rejected the stored API key.",
        },
        { status: 400 }
      );
    }

    if (error instanceof OpenAI.RateLimitError) {
      return NextResponse.json(
        {
          error: "PROVIDER_RATE_LIMITED",
          message: "The AI provider rate-limited the request. Try again shortly.",
        },
        { status: 429 }
      );
    }

    if (error instanceof OpenAI.APIConnectionError) {
      return NextResponse.json(
        {
          error: "PROVIDER_UNREACHABLE",
          message: "Could not reach the configured base URL.",
        },
        { status: 502 }
      );
    }

    if (error instanceof OpenAI.APIError) {
      return NextResponse.json(
        {
          error: "PROVIDER_ERROR",
          message: error.message || "The AI provider returned an error.",
        },
        { status: 502 }
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          error: "INVALID_MODEL_OUTPUT",
          message: "The model did not return usable diagram JSON. Try again.",
        },
        { status: 502 }
      );
    }

    console.error("AI generation failed:", error);
    const message =
      error instanceof Error ? error.message : "Unknown generation error";
    return NextResponse.json(
      { error: "AI_GENERATION_FAILED", message },
      { status: 500 }
    );
  }
}
