import { beforeEach, describe, expect, it, vi } from "vitest";
import { signInWithEmail, signOut, signUpWithEmail } from "@/backend/auth/actions";

const signUpMock = vi.fn();
const signInWithPasswordMock = vi.fn();
const signOutMock = vi.fn();

vi.mock("@/backend/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: {
      signUp: signUpMock,
      signInWithPassword: signInWithPasswordMock,
      signOut: signOutMock,
    },
  })),
}));

describe("auth server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects invalid email and short password on signUpWithEmail", async () => {
    expect(await signUpWithEmail("not-an-email", "secret123")).toEqual({
      error: "Please enter a valid email address.",
    });
    expect(await signUpWithEmail("student@uni.edu", "123")).toEqual({
      error: "Password must be at least 6 characters.",
    });
    expect(signUpMock).not.toHaveBeenCalled();
  });

  it("returns confirmation notice when signUpWithEmail succeeds without active session", async () => {
    signUpMock.mockResolvedValue({
      data: { user: { id: "u-1" }, session: null },
      error: null,
    });

    const result = await signUpWithEmail("  Student@Uni.edu ", "secret123");

    expect(signUpMock).toHaveBeenCalledWith({
      email: "student@uni.edu",
      password: "secret123",
    });
    expect(result).toEqual({
      requiresEmailConfirmation: true,
      message:
        "Account created. Please check your email to confirm your account before signing in.",
    });
  });

  it("propagates Supabase errors on signInWithEmail", async () => {
    signInWithPasswordMock.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: "Invalid login credentials" },
    });

    const result = await signInWithEmail("student@uni.edu", "wrongpass");

    expect(result).toEqual({ error: "Invalid login credentials" });
  });

  it("signs out cleanly via Supabase", async () => {
    signOutMock.mockResolvedValue({ error: null });

    const result = await signOut();

    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({});
  });
});
