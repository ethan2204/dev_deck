import { beforeEach, describe, expect, it, vi } from "vitest";
import { getMyProfile } from "@/backend/profile/repository";

const maybeSingleMock = vi.fn();

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.mock("@/backend/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: maybeSingleMock }),
      }),
    }),
  })),
}));

describe("getMyProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws instead of returning an empty profile when the query fails", async () => {
    maybeSingleMock.mockResolvedValue({
      data: null,
      error: { message: "connection timeout" },
    });

    await expect(getMyProfile("user-1")).rejects.toThrow(
      "Failed to load profile: connection timeout"
    );
  });

  it("returns an empty profile only when no row exists yet", async () => {
    maybeSingleMock.mockResolvedValue({ data: null, error: null });

    const profile = await getMyProfile("user-1");

    expect(profile.id).toBe("user-1");
    expect(profile.projects).toEqual([]);
  });
});
