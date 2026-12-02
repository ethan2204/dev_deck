import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { isProtectedPath, middleware } from "@/middleware";

const getUserMock = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      getUser: getUserMock,
    },
  })),
}));

describe("auth route protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
  });

  it("protects dashboard routes and leaves public portfolio and auth routes open", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/dashboard/preview")).toBe(true);
    expect(isProtectedPath("/dashboard-extra")).toBe(false);
    expect(isProtectedPath("/u/ethan")).toBe(false);
    expect(isProtectedPath("/login")).toBe(false);
    expect(isProtectedPath("/register")).toBe(false);
  });

  it("redirects unauthenticated requests on /dashboard to /login with next param", async () => {
    getUserMock.mockResolvedValue({ data: { user: null } });

    const request = new NextRequest("http://localhost:3000/dashboard/preview");
    const response = await middleware(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fdashboard%2Fpreview"
    );
  });

  it("allows authenticated requests on /dashboard through", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-1" } } });

    const request = new NextRequest("http://localhost:3000/dashboard");
    const response = await middleware(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("allows unauthenticated requests on public routes through", async () => {
    getUserMock.mockResolvedValue({ data: { user: null } });

    const request = new NextRequest("http://localhost:3000/u/ethan");
    const response = await middleware(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });
});
