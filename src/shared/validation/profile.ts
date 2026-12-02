import { z } from "zod";
import { TEMPLATE_IDS } from "@/shared/types/profile";

export const RESERVED_USERNAMES = [
  "login",
  "register",
  "dashboard",
  "api",
  "u",
  "admin",
  "auth",
] as const;

// Lowercase alphanumeric groups joined by single hyphens: no leading,
// trailing, or repeated hyphens (e.g. "-abc", "abc-", "a--b").
const USERNAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const PROFILE_LIMITS = {
  shortText: 200,
  summary: 2000,
  description: 5000,
  url: 2048,
  skill: 50,
  skills: 50,
  techStack: 30,
  items: 20,
} as const;

function boundedText(max: number) {
  return z.string().trim().max(max, `Must be ${max} characters or fewer.`);
}

/**
 * Validates a public portfolio username slug: 3–30 chars, lowercase alphanumeric
 * and hyphens only, and not in RESERVED_USERNAMES.
 */
export function validateUsername(slug: string): {
  valid: boolean;
  error?: string;
} {
  if (slug.length < 3 || slug.length > 30) {
    return {
      valid: false,
      error: "Username must be between 3 and 30 characters.",
    };
  }

  if (!USERNAME_PATTERN.test(slug)) {
    return {
      valid: false,
      error:
        "Username may only contain lowercase letters, numbers, and single hyphens between them.",
    };
  }

  if ((RESERVED_USERNAMES as readonly string[]).includes(slug)) {
    return {
      valid: false,
      error: "This username is reserved and cannot be used.",
    };
  }

  return { valid: true };
}

const optionalUrlSchema = boundedText(PROFILE_LIMITS.url).refine(
  (val) => val === "" || /^https?:\/\/\S+$/i.test(val),
  "Must be a valid http:// or https:// URL.",
);

export const educationItemSchema = z.object({
  id: z.string().min(1),
  school: boundedText(PROFILE_LIMITS.shortText).min(
    1,
    "School name is required.",
  ),
  degree: boundedText(PROFILE_LIMITS.shortText).min(1, "Degree is required."),
  field: boundedText(PROFILE_LIMITS.shortText).optional(),
  start_date: boundedText(PROFILE_LIMITS.shortText).min(
    1,
    "Start date is required.",
  ),
  end_date: boundedText(PROFILE_LIMITS.shortText).optional(),
  gpa: boundedText(PROFILE_LIMITS.shortText).optional(),
  description: boundedText(PROFILE_LIMITS.description).optional(),
});

export const experienceItemSchema = z.object({
  id: z.string().min(1),
  company: boundedText(PROFILE_LIMITS.shortText).min(
    1,
    "Company name is required.",
  ),
  role: boundedText(PROFILE_LIMITS.shortText).min(1, "Role is required."),
  location: boundedText(PROFILE_LIMITS.shortText).optional(),
  start_date: boundedText(PROFILE_LIMITS.shortText).min(
    1,
    "Start date is required.",
  ),
  end_date: boundedText(PROFILE_LIMITS.shortText).optional(),
  current: z.boolean().optional(),
  description: boundedText(PROFILE_LIMITS.description),
});

export const projectItemSchema = z.object({
  id: z.string().min(1),
  title: boundedText(PROFILE_LIMITS.shortText).min(
    1,
    "Project title is required.",
  ),
  role: boundedText(PROFILE_LIMITS.shortText).optional(),
  tech_stack: z
    .array(boundedText(PROFILE_LIMITS.skill).min(1))
    .max(
      PROFILE_LIMITS.techStack,
      `At most ${PROFILE_LIMITS.techStack} technologies per project.`,
    ),
  description: boundedText(PROFILE_LIMITS.description),
  github_url: optionalUrlSchema.optional(),
  demo_url: optionalUrlSchema.optional(),
  // Blank slots ("Add screenshot URL" left empty) are dropped instead of
  // failing validation and blocking the whole profile save.
  screenshots: z
    .preprocess(
      (val) =>
        Array.isArray(val)
          ? val.filter((v) => !(typeof v === "string" && v.trim() === ""))
          : val,
      z
        .array(
          boundedText(PROFILE_LIMITS.url).refine(
            (val) => /^https?:\/\/\S+$/i.test(val),
            "Each screenshot must be a valid http:// or https:// URL.",
          ),
        )
        .max(3, "Each project can have at most 3 screenshot URLs."),
    )
    .optional(),
});

export const profileSchema = z
  .object({
    id: z.string().min(1),
    username: z.string().trim().toLowerCase().nullable(),
    is_public: z.boolean(),
    template_id: z.enum(TEMPLATE_IDS),
    full_name: boundedText(PROFILE_LIMITS.shortText),
    headline: boundedText(PROFILE_LIMITS.shortText),
    summary: boundedText(PROFILE_LIMITS.summary),
    email: boundedText(PROFILE_LIMITS.shortText).refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Please enter a valid email address.",
    ),
    phone: boundedText(PROFILE_LIMITS.shortText),
    location: boundedText(PROFILE_LIMITS.shortText),
    github_url: optionalUrlSchema,
    linkedin_url: optionalUrlSchema,
    avatar_url: optionalUrlSchema.nullable(),
    skills: z
      .array(boundedText(PROFILE_LIMITS.skill).min(1))
      .max(PROFILE_LIMITS.skills, `At most ${PROFILE_LIMITS.skills} skills.`),
    education: z
      .array(educationItemSchema)
      .max(
        PROFILE_LIMITS.items,
        `At most ${PROFILE_LIMITS.items} education entries.`,
      ),
    experience: z
      .array(experienceItemSchema)
      .max(
        PROFILE_LIMITS.items,
        `At most ${PROFILE_LIMITS.items} experience entries.`,
      ),
    projects: z
      .array(projectItemSchema)
      .max(PROFILE_LIMITS.items, `At most ${PROFILE_LIMITS.items} projects.`),
    updated_at: z.string().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.username !== null && data.username !== "") {
      const check = validateUsername(data.username);
      if (!check.valid) {
        ctx.addIssue({
          code: "custom",
          path: ["username"],
          message: check.error ?? "Invalid username.",
        });
      }
    }

    if (data.is_public && (!data.username || data.username.trim() === "")) {
      ctx.addIssue({
        code: "custom",
        path: ["username"],
        message:
          "A username slug is required before making your portfolio public.",
      });
    }
  });

const FIELD_LABELS: Record<string, string> = {
  projects: "Project",
  education: "Education",
  experience: "Experience",
  skills: "Skill",
  tech_stack: "technology",
  screenshots: "screenshot",
};

/**
 * Returns the first validation message, prefixed with a readable field name
 * (e.g. "Project 2 › title: Must be 200 characters or fewer.") so users can
 * find which input is out of bounds in a long form.
 */
export function formatFirstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Please check your inputs.";
  if (issue.code !== "too_big" || issue.path.length === 0) {
    return issue.message;
  }

  const label = issue.path
    .map((part) =>
      typeof part === "number"
        ? String(part + 1)
        : (FIELD_LABELS[String(part)] ?? String(part).replace(/_/g, " ")),
    )
    .join(" ")
    .replace(/ (\d+) /g, " $1 › ");

  return `${label}: ${issue.message}`;
}
