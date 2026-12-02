import { describe, expect, it } from "vitest";
import {
  RESERVED_USERNAMES,
  profileSchema,
  validateUsername,
} from "@/shared/validation/profile";
import { createEmptyProfile } from "@/shared/types/profile";

describe("username validation", () => {
  it("accepts lowercase alphanumeric slugs with hyphens", () => {
    expect(validateUsername("minh-nguyen-dev")).toEqual({ valid: true });
  });

  it("rejects reserved system routes and invalid characters", () => {
    expect(validateUsername("dashboard").valid).toBe(false);
    expect(validateUsername("login").valid).toBe(false);
    expect(validateUsername("api").valid).toBe(false);
    expect(validateUsername("Minh Nguyen!").valid).toBe(false);
    expect(validateUsername("ab").valid).toBe(false);
  });

  it("rejects all reserved usernames and slugs over 30 chars", () => {
    for (const reserved of RESERVED_USERNAMES) {
      expect(validateUsername(reserved).valid).toBe(false);
    }
    expect(validateUsername("a".repeat(31)).valid).toBe(false);
    expect(validateUsername("abc").valid).toBe(true);
    expect(validateUsername("a".repeat(30)).valid).toBe(true);
  });
});

describe("profileSchema", () => {
  it("accepts a valid empty profile", () => {
    const profile = createEmptyProfile("00000000-0000-0000-0000-000000000001");
    const parsed = profileSchema.safeParse(profile);
    expect(parsed.success).toBe(true);
  });

  it("limits project screenshots to at most 3 URLs", () => {
    const profile = {
      ...createEmptyProfile("00000000-0000-0000-0000-000000000001"),
      projects: [
        {
          id: "proj-1",
          title: "DevDeck",
          tech_stack: ["Next.js", "TypeScript"],
          description: "Portfolio builder",
          github_url: "https://github.com/example/dev-deck",
          demo_url: "https://dev-deck.example.com",
          screenshots: [
            "https://example.com/1.png",
            "https://example.com/2.png",
            "https://example.com/3.png",
            "https://example.com/4.png",
          ],
        },
      ],
    };

    const parsed = profileSchema.safeParse(profile);
    expect(parsed.success).toBe(false);
  });
});
