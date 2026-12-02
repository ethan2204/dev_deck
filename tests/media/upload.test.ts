import { describe, expect, it } from "vitest";
import { validateImageFile } from "@/frontend/lib/media/upload";

describe("media image validation", () => {
  it("accepts JPEG, PNG, WebP under 2MB", () => {
    expect(validateImageFile({ type: "image/png", size: 500_000 })).toEqual({ valid: true });
    expect(validateImageFile({ type: "image/webp", size: 1_900_000 })).toEqual({ valid: true });
  });

  it("rejects videos, PDFs, and files over 2MB", () => {
    expect(validateImageFile({ type: "video/mp4", size: 500_000 }).valid).toBe(false);
    expect(validateImageFile({ type: "application/pdf", size: 500_000 }).valid).toBe(false);
    expect(validateImageFile({ type: "image/jpeg", size: 2_500_000 }).valid).toBe(false);
  });
});
