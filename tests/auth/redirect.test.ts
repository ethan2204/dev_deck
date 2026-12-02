import { describe, expect, it } from "vitest";
import { sanitizeRedirectPath } from "@/frontend/lib/auth/redirect";

const ORIGIN = "http://localhost:3000";

describe("sanitizeRedirectPath", () => {
  it("keeps same-origin paths including query and hash", () => {
    expect(sanitizeRedirectPath("/dashboard/preview?tab=cv#top", ORIGIN)).toBe(
      "/dashboard/preview?tab=cv#top"
    );
  });

  it("falls back to /dashboard when next is missing or relative", () => {
    expect(sanitizeRedirectPath(undefined, ORIGIN)).toBe("/dashboard");
    expect(sanitizeRedirectPath("", ORIGIN)).toBe("/dashboard");
    expect(sanitizeRedirectPath("dashboard", ORIGIN)).toBe("/dashboard");
  });

  it.each([
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
    "https://evil.com",
    "javascript:alert(1)",
  ])("rejects off-origin target %j", (nextPath) => {
    expect(sanitizeRedirectPath(nextPath, ORIGIN)).toBe("/dashboard");
  });
});
