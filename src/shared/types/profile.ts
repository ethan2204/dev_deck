export const TEMPLATE_IDS = ["clean-ats", "modern-tech"] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  field?: string;
  start_date: string;
  end_date?: string;
  gpa?: string;
  description?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location?: string;
  start_date: string;
  end_date?: string;
  current?: boolean;
  description: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  role?: string;
  tech_stack: string[];
  description: string;
  github_url?: string;
  demo_url?: string;
  screenshots?: string[];
}

export interface Profile {
  id: string;
  username: string | null;
  is_public: boolean;
  template_id: TemplateId;
  full_name: string;
  headline: string;
  summary: string;
  email: string;
  phone: string;
  location: string;
  github_url: string;
  linkedin_url: string;
  avatar_url: string | null;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  updated_at?: string | null;
}

/**
 * Returns an initialized Profile record with English CV defaults and private visibility.
 */
export function createEmptyProfile(userId: string): Profile {
  return {
    id: userId,
    username: null,
    is_public: false,
    template_id: "clean-ats",
    full_name: "",
    headline: "",
    summary: "",
    email: "",
    phone: "",
    location: "",
    github_url: "",
    linkedin_url: "",
    avatar_url: null,
    skills: [],
    education: [],
    experience: [],
    projects: [],
    updated_at: null,
  };
}
