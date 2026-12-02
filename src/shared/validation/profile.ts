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

const USERNAME_PATTERN = /^[a-z0-9-]+$/;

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
        "Username may only contain lowercase letters, numbers, and hyphens.",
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

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/\S+$/i.test(val),
    "Must be a valid http:// or https:// URL."
  );

export const educationItemSchema = z.object({
  id: z.string().min(1),
  school: z.string().trim().min(1, "School name is required."),
  degree: z.string().trim().min(1, "Degree is required."),
  field: z.string().trim().optional(),
  start_date: z.string().trim().min(1, "Start date is required."),
  end_date: z.string().trim().optional(),
  gpa: z.string().trim().optional(),
  description: z.string().trim().optional(),
});

export const experienceItemSchema = z.object({
  id: z.string().min(1),
  company: z.string().trim().min(1, "Company name is required."),
  role: z.string().trim().min(1, "Role is required."),
  location: z.string().trim().optional(),
  start_date: z.string().trim().min(1, "Start date is required."),
  end_date: z.string().trim().optional(),
  current: z.boolean().optional(),
  description: z.string().trim(),
});

export const projectItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Project title is required."),
  role: z.string().trim().optional(),
  tech_stack: z.array(z.string().trim().min(1)),
  description: z.string().trim(),
  github_url: optionalUrlSchema.optional(),
  demo_url: optionalUrlSchema.optional(),
  screenshots: z
    .array(
      z
        .string()
        .trim()
        .refine(
          (val) => /^https?:\/\/\S+$/i.test(val),
          "Each screenshot must be a valid http:// or https:// URL."
        )
    )
    .max(3, "Each project can have at most 3 screenshot URLs.")
    .optional(),
});

export const profileSchema = z
  .object({
    id: z.string().min(1),
    username: z.string().trim().toLowerCase().nullable(),
    is_public: z.boolean(),
    template_id: z.enum(TEMPLATE_IDS),
    full_name: z.string().trim(),
    headline: z.string().trim(),
    summary: z.string().trim(),
    email: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        "Please enter a valid email address."
      ),
    phone: z.string().trim(),
    location: z.string().trim(),
    github_url: optionalUrlSchema,
    linkedin_url: optionalUrlSchema,
    avatar_url: optionalUrlSchema.nullable(),
    skills: z.array(z.string().trim().min(1)),
    education: z.array(educationItemSchema),
    experience: z.array(experienceItemSchema),
    projects: z.array(projectItemSchema),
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
        message: "A username slug is required before making your portfolio public.",
      });
    }
  });
