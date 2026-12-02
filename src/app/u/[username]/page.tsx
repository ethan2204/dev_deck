import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicPortfolioView } from "@/frontend/components/portfolio/PublicPortfolioView";
import { createServerSupabaseClient } from "@/backend/supabase/server";
import {
  TEMPLATE_IDS,
  type EducationItem,
  type ExperienceItem,
  type Profile,
  type ProjectItem,
  type TemplateId,
} from "@/shared/types/profile";

type PublicPortfolioPageProps = {
  params: Promise<{ username: string }>;
};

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
    is_public: row.is_public === true,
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

async function fetchPublicProfile(rawUsername: string): Promise<Profile | null> {
  const normalizedUsername = rawUsername.trim().toLowerCase();
  if (!normalizedUsername) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", normalizedUsername)
    .eq("is_public", true)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const row = data as ProfileRow;
  if (row.is_public !== true) {
    return null;
  }

  return normalizeProfileRow(row);
}

/**
 * Generates OpenGraph and page metadata for public /u/[username] portfolios.
 */
export async function generateMetadata({
  params,
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await fetchPublicProfile(username);

  if (!profile) {
    return {
      title: "Portfolio Not Found | Dev_Deck",
    };
  }

  const displayName =
    profile.full_name.trim() || profile.username || "Developer Portfolio";
  const title = profile.headline.trim()
    ? `${displayName} — ${profile.headline.trim()} | Dev_Deck`
    : `${displayName} | Dev_Deck`;
  const description =
    profile.summary.trim() ||
    profile.headline.trim() ||
    `${displayName}'s developer portfolio on Dev_Deck.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      ...(profile.avatar_url
        ? {
            images: [
              {
                url: profile.avatar_url,
                alt: displayName,
              },
            ],
          }
        : {}),
    },
  };
}

/**
 * Server-rendered public portfolio route at /u/[username].
 */
export default async function PublicPortfolioPage({
  params,
}: PublicPortfolioPageProps) {
  const { username } = await params;
  const profile = await fetchPublicProfile(username);

  if (!profile || profile.is_public !== true) {
    notFound();
  }

  return <PublicPortfolioView profile={profile} />;
}
