import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PublicPortfolioPage, {
  generateMetadata,
} from "@/app/u/[username]/page";
import { PublicPortfolioView } from "@/frontend/components/portfolio/PublicPortfolioView";
import { createEmptyProfile, type Profile } from "@/shared/types/profile";

const mockNotFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", () => ({
  notFound: () => mockNotFound(),
}));

type MockQueryResult = {
  data: unknown | null;
  error: { message: string } | null;
};

const mockMaybeSingle = vi.fn<() => Promise<MockQueryResult>>();
const mockEqCalls: Array<[string, unknown]> = [];

const mockQueryBuilder = {
  select: vi.fn(() => mockQueryBuilder),
  eq: vi.fn((col: string, val: unknown) => {
    mockEqCalls.push([col, val]);
    return mockQueryBuilder;
  }),
  maybeSingle: () => mockMaybeSingle(),
};

const mockFrom = vi.fn(() => mockQueryBuilder);

vi.mock("@/backend/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    from: mockFrom,
  })),
}));

const sampleProfile: Profile = {
  ...createEmptyProfile("user-123"),
  username: "alexdev",
  is_public: true,
  template_id: "modern-tech",
  full_name: "Alex Rivera",
  headline: "Senior Full-Stack Engineer",
  summary: "Building reliable web applications and developer tools.",
  email: "alex@example.com",
  phone: "+1 555-0199",
  location: "San Francisco, CA",
  github_url: "https://github.com/alexrivera",
  linkedin_url: "https://linkedin.com/in/alexrivera",
  avatar_url: "https://demo.supabase.co/storage/v1/object/public/avatars/alex.png",
  skills: ["TypeScript", "Next.js", "PostgreSQL"],
  experience: [
    {
      id: "exp-1",
      company: "Acme Cloud",
      role: "Staff Software Engineer",
      location: "Remote",
      start_date: "2022-03",
      current: true,
      description: "Led platform architecture and Next.js migration.",
    },
  ],
  projects: [
    {
      id: "proj-1",
      title: "Dev_Deck",
      role: "Creator",
      tech_stack: ["Next.js", "Supabase", "Tailwind CSS"],
      description: "CV and public portfolio builder for software engineers.",
      github_url: "https://github.com/alexrivera/dev-deck",
      demo_url: "https://devdeck.example.com",
      screenshots: [
        "https://demo.supabase.co/storage/v1/object/public/screenshots/deck-1.png",
        "https://demo.supabase.co/storage/v1/object/public/screenshots/deck-2.png",
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      school: "State University",
      degree: "B.S.",
      field: "Computer Science",
      start_date: "2016-09",
      end_date: "2020-05",
      gpa: "3.9/4.0",
      description: "Graduated with honors.",
    },
  ],
};

describe("PublicPortfolioPage SSR", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEqCalls.length = 0;
  });

  it("calls notFound when profile is private or missing", async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: null });

    await expect(
      PublicPortfolioPage({ params: Promise.resolve({ username: "missing-user" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalled();
  });

  it("calls notFound when returned row has is_public !== true", async () => {
    mockMaybeSingle.mockResolvedValueOnce({
      data: { ...sampleProfile, is_public: false },
      error: null,
    });

    await expect(
      PublicPortfolioPage({ params: Promise.resolve({ username: "alexdev" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalled();
  });

  it("normalizes username to lowercase and renders public portfolio", async () => {
    mockMaybeSingle.mockResolvedValueOnce({
      data: {
        ...sampleProfile,
        summary: null,
        skills: null,
      },
      error: null,
    });

    const element = await PublicPortfolioPage({
      params: Promise.resolve({ username: "AlexDev" }),
    });
    render(element);

    expect(mockFrom).toHaveBeenCalledWith("profiles");
    expect(mockEqCalls).toContainEqual(["username", "alexdev"]);
    expect(mockEqCalls).toContainEqual(["is_public", true]);

    expect(screen.getByRole("heading", { name: "Alex Rivera" })).toBeInTheDocument();
    expect(screen.getByText("Senior Full-Stack Engineer")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Experience" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Projects" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Education" })).toBeInTheDocument();
  });

  it("generates OpenGraph metadata for public profile and fallback for missing", async () => {
    mockMaybeSingle.mockResolvedValueOnce({
      data: sampleProfile,
      error: null,
    });

    const meta = await generateMetadata({
      params: Promise.resolve({ username: "alexdev" }),
    });

    expect(meta.title).toContain("Alex Rivera");
    expect(meta.title).toContain("Senior Full-Stack Engineer");
    expect(meta.description).toContain(
      "Building reliable web applications and developer tools."
    );
    expect(meta.openGraph?.title).toContain("Alex Rivera");
    expect(meta.openGraph?.images).toEqual([
      {
        url: "https://demo.supabase.co/storage/v1/object/public/avatars/alex.png",
        alt: "Alex Rivera",
      },
    ]);

    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: null });
    const missingMeta = await generateMetadata({
      params: Promise.resolve({ username: "nobody" }),
    });
    expect(missingMeta.title).toBe("Portfolio Not Found | Dev_Deck");
  });
});

describe("PublicPortfolioView", () => {
  it("renders all English sections, avatar, skills, experience, projects with screenshots and links, and education", () => {
    render(<PublicPortfolioView profile={sampleProfile} />);

    expect(screen.getByRole("heading", { name: "Alex Rivera" })).toBeInTheDocument();
    expect(screen.getByAltText("Alex Rivera avatar")).toHaveAttribute(
      "src",
      sampleProfile.avatar_url
    );

    expect(screen.getByRole("heading", { name: "About" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Skills" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Experience" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Projects" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Education" })).toBeInTheDocument();

    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("Staff Software Engineer")).toBeInTheDocument();
    expect(screen.getByText("Dev_Deck")).toBeInTheDocument();
    expect(screen.getByText("State University")).toBeInTheDocument();

    const githubLink = screen.getByRole("link", { name: /^GitHub$/i });
    expect(githubLink).toBeInTheDocument();
    const projectGithub = screen.getByRole("link", { name: /Source Code|GitHub Repo/i });
    expect(projectGithub).toHaveAttribute(
      "href",
      "https://github.com/alexrivera/dev-deck"
    );
    const liveDemo = screen.getByRole("link", { name: /Live Demo/i });
    expect(liveDemo).toHaveAttribute("href", "https://devdeck.example.com");

    const screenshots = screen.getAllByAltText(/Dev_Deck screenshot/i);
    expect(screenshots).toHaveLength(2);
  });
});
