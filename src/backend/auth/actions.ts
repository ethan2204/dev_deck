"use server";

import { z } from "zod";
import { createServerSupabaseClient } from "@/backend/supabase/server";

export type AuthActionResult = {
  error?: string;
  message?: string;
  requiresEmailConfirmation?: boolean;
};

const MIN_PASSWORD_LENGTH = 6;

function buildCredentialsSchema(requireMinPasswordLength: boolean) {
  return z.object({
    email: z.string().trim().email("Please enter a valid email address."),
    password: requireMinPasswordLength
      ? z
          .string()
          .min(
            MIN_PASSWORD_LENGTH,
            `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
          )
      : z.string().min(1, "Password is required."),
  });
}

function validateCredentials(
  email: string,
  password: string,
  requireMinPasswordLength: boolean
):
  | { success: true; data: { email: string; password: string } }
  | { success: false; error: string } {
  const parsed = buildCredentialsSchema(requireMinPasswordLength).safeParse({
    email,
    password,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid email or password.",
    };
  }

  return {
    success: true,
    data: {
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
    },
  };
}

/**
 * Registers a new user account with email and password via Supabase Auth.
 */
export async function signUpWithEmail(
  email: string,
  password: string
): Promise<AuthActionResult> {
  const validated = validateCredentials(email, password, true);
  if (!validated.success) {
    return { error: validated.error };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email: validated.data.email,
    password: validated.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  if (!data.session) {
    return {
      requiresEmailConfirmation: true,
      message:
        "Account created. Please check your email to confirm your account before signing in.",
    };
  }

  return {};
}

/**
 * Signs an existing user in with email and password via Supabase Auth.
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthActionResult> {
  const validated = validateCredentials(email, password, false);
  if (!validated.success) {
    return { error: validated.error };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: validated.data.email,
    password: validated.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  return {};
}

/**
 * Signs the current user out of Supabase Auth.
 */
export async function signOut(): Promise<AuthActionResult> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { error: error.message };
  }

  return {};
}
