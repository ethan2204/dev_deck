import { describe, expect, it } from "vitest";
import { createEmptyProfile, TEMPLATE_IDS } from "@/shared/types/profile";

describe("profile types", () => {
  it("creates an empty profile with English CV defaults and is_public false", () => {
    const profile = createEmptyProfile("user-123");
    expect(profile.id).toBe("user-123");
    expect(profile.is_public).toBe(false);
    expect(profile.template_id).toBe("clean-ats");
    expect(TEMPLATE_IDS).toEqual(["clean-ats", "modern-tech"]);
    expect(profile.projects).toEqual([]);
  });
});
