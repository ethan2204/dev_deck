import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildRewritePrompt } from "@/backend/ai/prompt";

const mockGetUser = vi.fn();

vi.mock("@/backend/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: {
      getUser: mockGetUser,
    },
  })),
}));

import { POST } from "@/app/api/ai/rewrite/route";

describe("AI rewrite prompt grounding", () => {
  it("instructs English output and forbids inventing metrics, roles, or tech", () => {
    const prompt = buildRewritePrompt({
      title: "Task Tracker",
      role: "Backend",
      techStack: ["Node.js", "PostgreSQL"],
      rawDescription: "Built REST APIs for login and tasks.",
    });
    expect(prompt.system).toMatch(/English/i);
    expect(prompt.system).toMatch(/do not invent|never add|only use/i);
    expect(prompt.user).toContain("Task Tracker");
    expect(prompt.user).toContain("Node.js, PostgreSQL");
    expect(prompt.user).toContain("Built REST APIs for login and tasks.");
  });
});

describe("POST /api/ai/rewrite", () => {
  const originalApiKey = process.env.LLM_API_KEY;
  const originalModel = process.env.LLM_MODEL;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.LLM_API_KEY = "test-key";
    process.env.LLM_MODEL = "gemini-2.5-flash";
  });

  afterEach(() => {
    process.env.LLM_API_KEY = originalApiKey;
    process.env.LLM_MODEL = originalModel;
    vi.unstubAllGlobals();
  });

  it("returns 401 when user is unauthenticated", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: null },
      error: null,
    });

    const req = new Request("http://localhost/api/ai/rewrite", {
      method: "POST",
      body: JSON.stringify({ rawDescription: "Built APIs" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 when rawDescription is empty", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: "user-1" } },
      error: null,
    });

    const req = new Request("http://localhost/api/ai/rewrite", {
      method: "POST",
      body: JSON.stringify({ title: "App", rawDescription: "   " }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 and never calls the LLM when rawDescription is over the limit", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: "user-1" } },
      error: null,
    });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const req = new Request("http://localhost/api/ai/rewrite", {
      method: "POST",
      body: JSON.stringify({ title: "App", rawDescription: "x".repeat(5001) }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 504 when the LLM call times out", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: "user-1" } },
      error: null,
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("The operation timed out.", "TimeoutError");
      })
    );

    const req = new Request("http://localhost/api/ai/rewrite", {
      method: "POST",
      body: JSON.stringify({ rawDescription: "Built REST APIs." }),
    });
    const res = await POST(req);
    expect(res.status).toBe(504);
  });

  it("returns 503 when LLM_API_KEY is not configured", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: "user-1" } },
      error: null,
    });
    delete process.env.LLM_API_KEY;

    const req = new Request("http://localhost/api/ai/rewrite", {
      method: "POST",
      body: JSON.stringify({
        title: "Task Tracker",
        techStack: ["Node.js"],
        rawDescription: "Built REST APIs for login and tasks.",
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(503);
  });

  it("returns 200 with suggestion when authenticated and LLM responds", async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: "user-1" } },
      error: null,
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: "- Developed REST APIs for authentication and task management using Node.js and PostgreSQL.",
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    const req = new Request("http://localhost/api/ai/rewrite", {
      method: "POST",
      body: JSON.stringify({
        title: "Task Tracker",
        role: "Backend",
        techStack: ["Node.js", "PostgreSQL"],
        rawDescription: "Built REST APIs for login and tasks.",
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as { suggestion: string };
    expect(json.suggestion).toContain("Node.js");
  });
});
