"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/backend/supabase/server";
import { profileSchema } from "@/shared/validation/profile";
import {
  TEMPLATE_IDS,
  createEmptyProfile,
  type EducationItem,
  type ExperienceItem,
  type Profile,
  type ProjectItem,
  type TemplateId,
} from "@/shared/types/profile";

type ProfileRow = {
  id: string;
  username: string | null;
  is_public: boolean | null;
  template_id: string | null;
  full_name: string | null;
  headline: string | null;
  summary: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  avatar_url: string | null;
  skills: string[] | null;
  education: EducationItem[] | null;
  experience: ExperienceItem[] | null;
  projects: ProjectItem[] | null;
  updated_at: string | null;
};

function normalizeTemplateId(value: string | null): TemplateId {
  if (value && (TEMPLATE_IDS as readonly string[]).includes(value)) {
    return value as TemplateId;
  }
  return "clean-ats";
}

function normalizeProfileRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    username: row.username ?? null,
    is_public: Boolean(row.is_public),
    template_id: normalizeTemplateId(row.template_id),
    full_name: row.full_name ?? "",
    headline: row.headline ?? "",
    summary: row.summary ?? "",
    email: row.email ?? "",
    phone: row.phone ?? "",
    location: row.location ?? "",
    github_url: row.github_url ?? "",
    linkedin_url: row.linkedin_url ?? "",
    avatar_url: row.avatar_url ?? null,
    skills: Array.isArray(row.skills) ? row.skills : [],
    education: Array.isArray(row.education) ? row.education : [],
    experience: Array.isArray(row.experience) ? row.experience : [],
    projects: Array.isArray(row.projects) ? row.projects : [],
    updated_at: row.updated_at ?? null,
  };
}

/**
 * Fetches the authenticated user's profile from Supabase, returning an initialized
 * empty profile if no row exists yet and normalizing SQL null columns.
 * Throws when the query fails so callers never mistake an error for a new profile.
 */
export async function getMyProfile(userId: string): Promise<Profile> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  // Surface read failures instead of returning an empty profile: an empty
  // form saved after a transient error would overwrite the user's real data.
  if (error) {
    throw new Error(`Failed to load profile: ${error.message}`);
  }

  if (!data) {
    return createEmptyProfile(userId);
  }

  return normalizeProfileRow(data as ProfileRow);
}

/**
 * Validates and upserts the authenticated user's profile, normalizing username
 * to lowercase (or null when empty).
 */
export async function upsertMyProfile(
  profile: Profile
): Promise<{ error?: string }> {
  const parsed = profileSchema.safeParse(profile);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid profile data.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "You must be signed in to save your profile." };
  }

  if (user.id !== parsed.data.id) {
    return { error: "You can only update your own profile." };
  }

  const normalizedUsername =
    parsed.data.username && parsed.data.username.trim() !== ""
      ? parsed.data.username.trim().toLowerCase()
      : null;

  const payload = {
    id: user.id,
    username: normalizedUsername,
    is_public: parsed.data.is_public,
    template_id: parsed.data.template_id,
    full_name: parsed.data.full_name,
    headline: parsed.data.headline,
    summary: parsed.data.summary,
    email: parsed.data.email,
    phone: parsed.data.phone,
    location: parsed.data.location,
    github_url: parsed.data.github_url,
    linkedin_url: parsed.data.linkedin_url,
    avatar_url:
      parsed.data.avatar_url && parsed.data.avatar_url.trim() !== ""
        ? parsed.data.avatar_url.trim()
        : null,
    skills: parsed.data.skills,
    education: parsed.data.education,
    experience: parsed.data.experience,
    projects: parsed.data.projects,
  };

  const { error } = await supabase
    .from("profiles")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    if (error.code === "23505") {
      return {
        error: "That username is already taken. Please choose another.",
      };
    }
    return { error: error.message };
  }

  try {
    revalidatePath("/dashboard");
  } catch {
    // Ignore when invoked outside a Next.js request lifecycle (e.g. unit tests).
  }

  return {};
}
