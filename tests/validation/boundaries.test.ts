import { describe, expect, it } from "vitest";
import {
  PROFILE_LIMITS,
  formatFirstIssue,
  profileSchema,
  validateUsername,
} from "@/shared/validation/profile";
import { createEmptyProfile } from "@/shared/types/profile";

const USER_ID = "00000000-0000-0000-0000-000000000001";

function project(overrides: Record<string, unknown> = {}) {
  return {
    id: "proj-1",
    title: "DevDeck",
    tech_stack: ["Next.js"],
    description: "Portfolio builder",
    ...overrides,
  };
}

describe("username hyphen rules", () => {
  it.each(["-abc", "abc-", "a--b", "---"])("rejects %j", (slug) => {
    expect(validateUsername(slug).valid).toBe(false);
  });

  it("accepts single inner hyphens", () => {
    expect(validateUsername("a-b-c").valid).toBe(true);
  });
});

describe("profileSchema length boundaries", () => {
  it("accepts a full_name exactly at the limit and rejects one char over", () => {
    const base = createEmptyProfile(USER_ID);
    const atLimit = "a".repeat(PROFILE_LIMITS.shortText);
    expect(
      profileSchema.safeParse({ ...base, full_name: atLimit }).success,
    ).toBe(true);
    expect(
      profileSchema.safeParse({ ...base, full_name: `${atLimit}a` }).success,
    ).toBe(false);
  });

  it("rejects too many skills and too many projects", () => {
    const base = createEmptyProfile(USER_ID);
    const skills = Array.from(
      { length: PROFILE_LIMITS.skills + 1 },
      (_, i) => `s${i}`,
    );
    expect(profileSchema.safeParse({ ...base, skills }).success).toBe(false);

    const projects = Array.from({ length: PROFILE_LIMITS.items + 1 }, (_, i) =>
      project({ id: `p${i}` }),
    );
    expect(profileSchema.safeParse({ ...base, projects }).success).toBe(false);
  });

  it("names the offending field in the error message", () => {
    const base = createEmptyProfile(USER_ID);
    const parsed = profileSchema.safeParse({
      ...base,
      projects: [project(), project({ id: "p2", title: "x".repeat(201) })],
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(formatFirstIssue(parsed.error)).toBe(
        "Project 2 › title: Must be 200 characters or fewer.",
      );
    }
  });
});

describe("project screenshots", () => {
  it("drops blank screenshot slots instead of blocking the save", () => {
    const parsed = profileSchema.safeParse({
      ...createEmptyProfile(USER_ID),
      projects: [
        project({ screenshots: ["https://example.com/1.png", "", "  "] }),
      ],
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.projects[0].screenshots).toEqual([
        "https://example.com/1.png",
      ]);
    }
  });

  it("still rejects non-URL screenshots", () => {
    const parsed = profileSchema.safeParse({
      ...createEmptyProfile(USER_ID),
      projects: [project({ screenshots: ["not-a-url"] })],
    });
    expect(parsed.success).toBe(false);
  });
});
