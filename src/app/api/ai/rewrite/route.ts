import { NextResponse } from "next/server";
import { z } from "zod";
import { buildRewritePrompt } from "@/backend/ai/prompt";
import { createServerSupabaseClient } from "@/backend/supabase/server";
import { PROFILE_LIMITS } from "@/shared/validation/profile";

// Bound every field: the prompt is forwarded to a paid LLM API, so an
// unbounded body would let any signed-in user run up token costs.
const rewriteRequestSchema = z.object({
  title: z.string().max(PROFILE_LIMITS.shortText).optional().default(""),
  role: z.string().max(PROFILE_LIMITS.shortText).optional(),
  techStack: z
    .array(z.string().max(PROFILE_LIMITS.skill))
    .max(PROFILE_LIMITS.techStack)
    .optional()
    .default([]),
  rawDescription: z
    .string()
    .trim()
    .min(1, "Project description is required for AI rewrite.")
    .max(
      PROFILE_LIMITS.description,
      `Project description must be ${PROFILE_LIMITS.description} characters or fewer for AI rewrite.`,
    ),
});

// Upper bound on a single LLM call so a hung provider can't leave the
// "Rewriting..." button spinning forever.
const LLM_TIMEOUT_MS = 30_000;

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message?: string };
}

interface OpenAiResponse {
  choices?: Array<{
    message?: { content?: string };
  }>;
  error?: { message?: string };
}

async function generateWithGemini(
  apiKey: string,
  model: string,
  system: string,
  user: string,
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: system }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: user }],
        },
      ],
      generationConfig: {
        temperature: 0.3,
      },
    }),
  });

  const data = (await response.json()) as GeminiResponse;
  if (!response.ok) {
    throw new Error(data.error?.message || "Gemini API request failed.");
  }

  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? "";

  if (!text) {
    throw new Error("LLM returned an empty suggestion.");
  }

  return text;
}

async function generateWithOpenAiCompatible(
  apiKey: string,
  model: string,
  system: string,
  user: string,
): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  const data = (await response.json()) as OpenAiResponse;
  if (!response.ok) {
    throw new Error(data.error?.message || "LLM API request failed.");
  }

  const text = data.choices?.[0]?.message?.content?.trim() ?? "";
  if (!text) {
    throw new Error("LLM returned an empty suggestion.");
  }

  return text;
}

/**
 * Rewrites a project description into grounded English CV bullet points.
 */
export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = rewriteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid rewrite request payload.",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.LLM_API_KEY?.trim();
  if (!apiKey || apiKey === "your-llm-api-key") {
    return NextResponse.json(
      { error: "LLM_API_KEY is not configured on the server." },
      { status: 503 },
    );
  }

  const model = process.env.LLM_MODEL?.trim() || "gemini-3.5-flash-lite";
  const { system, user: userPrompt } = buildRewritePrompt(parsed.data);

  try {
    const suggestion = model.toLowerCase().startsWith("gemini")
      ? await generateWithGemini(apiKey, model, system, userPrompt)
      : await generateWithOpenAiCompatible(apiKey, model, system, userPrompt);

    return NextResponse.json({ suggestion });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      return NextResponse.json(
        { error: "The AI service took too long to respond. Please try again." },
        { status: 504 }
      );
    }
    const message =
      err instanceof Error ? err.message : "Failed to generate AI rewrite.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
