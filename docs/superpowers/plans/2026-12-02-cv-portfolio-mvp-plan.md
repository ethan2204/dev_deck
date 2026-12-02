# Dev_Deck (CV & Portfolio Builder MVP) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack MVP web platform where software students enter their profile data once, polish project descriptions in English with an AI editor that never fabricates achievements, preview/export 2 English CV templates to PDF via CSS Print, and publish a mobile-responsive public portfolio at `/u/[username]`.

**Architecture:** Unified Next.js (App Router, TypeScript) application deployed on Vercel, backed by Supabase (Email/Password Auth, Postgres with Row Level Security, and Storage for static images). Dashboard editing, live CV preview, and CSS `@media print` PDF export run in Client Components; `/u/[username]` renders via Server Components for fast mobile load and OpenGraph sharing; `POST /api/ai/rewrite` runs on the Next.js server to protect the LLM API key and enforce anti-hallucination constraints.

**Tech Stack:** Next.js (App Router, TypeScript), React, Tailwind CSS, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), Zod, Vitest + React Testing Library, Playwright, Vercel.

**Spec:** [2026-12-02-cv-portfolio-mvp-design.md](file:///e:/cv_portfolio_support/docs/superpowers/specs/2026-12-02-cv-portfolio-mvp-design.md)

## Global Constraints

- **Auth:** Email/Password via Supabase Auth; 1 account = 1 primary profile in MVP.
- **Output Language:** Fixed **English** for section headings on both CV templates, the Public Portfolio page, and `AI editor` output.
- **AI Guardrail:** AI only restructures text from real user-provided input; **never invent metrics, achievements, technologies, or roles not present in the input**; LLM API keys must never be exposed to the client.
- **Media:** Static images only (1 avatar + max 1–3 screenshots per project); validate file type and size limit on both client and Supabase Storage policy.
- **PDF Export:** Browser **CSS `@media print`** formatted for A4 so text remains crisp, selectable vector text (no server-side headless browser).
- **Public Portfolio:** `/u/[username]` rendered server-side (Next.js App Router), mobile-responsive, and respects `is_public` (returns 404 when disabled or missing).

## Review Focus

- **AI hallucination / invented metrics:** `POST /api/ai/rewrite` must enforce strict grounding in user input and reject empty/missing input (tested in Task 5).
- **Unauthorized profile or media access:** RLS and Storage policies must block user A from reading/updating user B's private profile or overwriting user B's images (tested in Task 1 & Task 4).
- **Invalid or reserved `username` slugs:** Usernames like `login`, `dashboard`, `api`, `u`, or containing spaces/symbols must be rejected before saving (tested in Task 3).
- **Private portfolio leak:** `/u/[username]` must return 404 (`notFound()`) when `is_public === false` or `username` does not exist (tested in Task 7).
- **Mobile horizontal overflow & print layout breakage:** Public portfolio on 375px mobile viewport must have `scrollWidth <= innerWidth`, and print styles must hide dashboard navigation (tested in Task 6 & Task 8).

---

### Task 1: Project Scaffolding, Supabase Clients & Database Schema

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.env.example`
- Create: `src/types/profile.ts`
- Create: `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`
- Create: `supabase/migrations/0001_initial_schema.sql`
- Test: `tests/types/profile.test.ts`

**Interfaces:**
- Produces: `Profile`, `ProjectItem`, `ExperienceItem`, `EducationItem`, `TemplateId` (`"clean-ats" | "modern-tech"`) in `src/types/profile.ts`.
- Produces: `createBrowserSupabaseClient()` in `src/lib/supabase/client.ts`; `createServerSupabaseClient()` in `src/lib/supabase/server.ts`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { createEmptyProfile, TEMPLATE_IDS } from "@/types/profile";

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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/types/profile.test.ts`
Expected: FAIL because `package.json`, `vitest.config.ts`, and `src/types/profile.ts` do not exist yet.

- [ ] **Step 3: Initialize Next.js + TypeScript + Tailwind + Vitest + Supabase packages**

Create `package.json` (Next.js App Router, React, Tailwind CSS, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `lucide-react`, `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`), `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, and `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `LLM_API_KEY`, `LLM_MODEL`).

- [ ] **Step 4: Implement `src/types/profile.ts`, Supabase clients, and SQL schema**

Implement `Profile`, `ProjectItem`, `ExperienceItem`, `EducationItem`, `TEMPLATE_IDS`, and `createEmptyProfile(userId: string): Profile` in `src/types/profile.ts`.
Implement `createBrowserSupabaseClient()` in `src/lib/supabase/client.ts` and `createServerSupabaseClient()` in `src/lib/supabase/server.ts`.
Create `supabase/migrations/0001_initial_schema.sql` defining `public.profiles` (`id uuid primary key references auth.users(id) on delete cascade`, `username text unique`, `is_public boolean not null default false`, `template_id text not null default 'clean-ats'`, `full_name text`, `headline text`, `summary text`, `email text`, `phone text`, `location text`, `github_url text`, `linkedin_url text`, `avatar_url text`, `skills text[]`, `education jsonb`, `experience jsonb`, `projects jsonb`, `updated_at timestamptz`) with RLS enabled: owners can `select/insert/update` their own row (`auth.uid() = id`); anon/public can `select` only where `is_public = true`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/types/profile.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add package.json tsconfig.json next.config.ts vitest.config.ts .env.example src/types/profile.ts src/lib/supabase/ supabase/migrations/0001_initial_schema.sql tests/types/profile.test.ts
git commit -m "chore: scaffold Next.js app, Supabase clients, and initial profile schema"
```

---

### Task 2: Module `auth` — Email/Password Auth & Protected Routes

**Files:**
- Create: `src/middleware.ts`
- Create: `src/lib/auth/actions.ts`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/register/page.tsx`
- Test: `tests/auth/middleware.test.ts`

**Interfaces:**
- Consumes: `createServerSupabaseClient()` from `src/lib/supabase/server.ts`.
- Produces: `isProtectedPath(pathname: string): boolean` in `src/middleware.ts`; `signUpWithEmail(email, password)`, `signInWithEmail(email, password)`, `signOut()` in `src/lib/auth/actions.ts`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { isProtectedPath } from "@/middleware";

describe("auth route protection", () => {
  it("protects dashboard routes and leaves public portfolio and auth routes open", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/dashboard/preview")).toBe(true);
    expect(isProtectedPath("/u/ethan")).toBe(false);
    expect(isProtectedPath("/login")).toBe(false);
    expect(isProtectedPath("/register")).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/auth/middleware.test.ts`
Expected: FAIL with module not found `@/middleware`.

- [ ] **Step 3: Implement `src/middleware.ts`, `src/lib/auth/actions.ts`, and auth pages**

Implement `isProtectedPath` and Next.js `middleware(request)` using `@supabase/ssr` to refresh session cookies and redirect unauthenticated requests on `/dashboard*` to `/login`.
Implement `signUpWithEmail`, `signInWithEmail`, `signOut` in `src/lib/auth/actions.ts` and build clean email/password forms in `src/app/(auth)/login/page.tsx` and `src/app/(auth)/register/page.tsx` with clear validation and error messages.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/auth/middleware.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/middleware.ts src/lib/auth/actions.ts src/app/\(auth\)/ tests/auth/middleware.test.ts
git commit -m "feat(auth): add email/password auth pages and dashboard middleware"
```

---

### Task 3: Module `profile` — Validation, Username Slug & Profile Form

**Files:**
- Create: `src/lib/validation/profile.ts`
- Create: `src/lib/profile/repository.ts`
- Create: `src/components/profile/ProfileForm.tsx`
- Create: `src/components/profile/ProjectSection.tsx`
- Create: `src/app/dashboard/page.tsx`
- Test: `tests/validation/profile.test.ts`

**Interfaces:**
- Consumes: `Profile`, `createEmptyProfile` from `src/types/profile.ts`; `createServerSupabaseClient` / `createBrowserSupabaseClient`.
- Produces: `validateUsername(slug: string): { valid: boolean; error?: string }`, `profileSchema` (Zod) in `src/lib/validation/profile.ts`; `getMyProfile(userId: string): Promise<Profile>`, `upsertMyProfile(profile: Profile): Promise<{ error?: string }>` in `src/lib/profile/repository.ts`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { validateUsername } from "@/lib/validation/profile";

describe("username validation", () => {
  it("accepts lowercase alphanumeric slugs with hyphens", () => {
    expect(validateUsername("minh-nguyen-dev")).toEqual({ valid: true });
  });

  it("rejects reserved system routes and invalid characters", () => {
    expect(validateUsername("dashboard").valid).toBe(false);
    expect(validateUsername("login").valid).toBe(false);
    expect(validateUsername("api").valid).toBe(false);
    expect(validateUsername("Minh Nguyen!").valid).toBe(false);
    expect(validateUsername("ab").valid).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/validation/profile.test.ts`
Expected: FAIL because `src/lib/validation/profile.ts` does not exist.

- [ ] **Step 3: Implement `src/lib/validation/profile.ts`, repository, and Dashboard form**

Implement `RESERVED_USERNAMES` (`["login", "register", "dashboard", "api", "u", "admin", "auth"]`), `validateUsername` (3–30 chars, `^[a-z0-9-]+$`, not reserved), and `profileSchema` (limiting project screenshots to max 3 URLs).
Implement `getMyProfile` and `upsertMyProfile` in `src/lib/profile/repository.ts`.
Build `ProfileForm.tsx`, `ProjectSection.tsx`, and `src/app/dashboard/page.tsx` so students enter personal info, skills, education, experience, projects (with `github_url`, `demo_url`), `username`, and `is_public` toggle once.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/validation/profile.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/validation/profile.ts src/lib/profile/repository.ts src/components/profile/ src/app/dashboard/page.tsx tests/validation/profile.test.ts
git commit -m "feat(profile): add profile validation, repository, and dashboard form"
```

---

### Task 4: Module `media` — Static Image Upload (Avatar & Project Screenshots)

**Files:**
- Create: `src/lib/media/upload.ts`
- Create: `src/components/media/ImageUploader.tsx`
- Create: `supabase/migrations/0002_storage_policies.sql`
- Test: `tests/media/upload.test.ts`

**Interfaces:**
- Consumes: `createBrowserSupabaseClient()` from `src/lib/supabase/client.ts`.
- Produces: `validateImageFile(file: { type: string; size: number }): { valid: boolean; error?: string }`, `uploadProfileImage(userId: string, folder: "avatar" | "projects", file: File): Promise<string>` in `src/lib/media/upload.ts`; `ImageUploader` component.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { validateImageFile } from "@/lib/media/upload";

describe("media image validation", () => {
  it("accepts JPEG, PNG, WebP under 2MB", () => {
    expect(validateImageFile({ type: "image/png", size: 500_000 })).toEqual({ valid: true });
    expect(validateImageFile({ type: "image/webp", size: 1_900_000 })).toEqual({ valid: true });
  });

  it("rejects videos, PDFs, and files over 2MB", () => {
    expect(validateImageFile({ type: "video/mp4", size: 500_000 }).valid).toBe(false);
    expect(validateImageFile({ type: "application/pdf", size: 500_000 }).valid).toBe(false);
    expect(validateImageFile({ type: "image/jpeg", size: 2_500_000 }).valid).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/media/upload.test.ts`
Expected: FAIL because `src/lib/media/upload.ts` does not exist.

- [ ] **Step 3: Implement `src/lib/media/upload.ts`, `ImageUploader.tsx`, and Storage RLS**

Implement `validateImageFile` (`ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]`, `MAX_IMAGE_BYTES = 2 * 1024 * 1024`) and `uploadProfileImage` uploading to Supabase Storage bucket `portfolio-media/{userId}/{folder}/{uuid}.{ext}`.
Create `supabase/migrations/0002_storage_policies.sql` creating public-read bucket `portfolio-media` with 2MB limit, allowed mime types, and RLS restricting `insert/update/delete` to `auth.uid()::text = (storage.foldername(name))[1]`.
Wire `ImageUploader.tsx` into `ProfileForm.tsx` (1 avatar) and `ProjectSection.tsx` (max 3 screenshots per project).

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/media/upload.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/media/upload.ts src/components/media/ImageUploader.tsx supabase/migrations/0002_storage_policies.sql tests/media/upload.test.ts
git commit -m "feat(media): add static image upload validation, uploader UI, and storage policies"
```

---

### Task 5: Module `AI editor` — Inline Rewrite API & Diff Approval UI

**Files:**
- Create: `src/lib/ai/prompt.ts`
- Create: `src/app/api/ai/rewrite/route.ts`
- Create: `src/components/ai/ProjectAiRewriter.tsx`
- Test: `tests/ai/rewrite.test.ts`

**Interfaces:**
- Consumes: `createServerSupabaseClient()` from `src/lib/supabase/server.ts`.
- Produces: `buildRewritePrompt(input: { title: string; role?: string; techStack: string[]; rawDescription: string }): { system: string; user: string }` in `src/lib/ai/prompt.ts`; `POST /api/ai/rewrite` returning `{ suggestion: string }`; `ProjectAiRewriter` component.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { buildRewritePrompt } from "@/lib/ai/prompt";

describe("AI rewrite prompt grounding", () => {
  it("instructs English output and forbids inventing metrics, roles, or tech", () => {
    const prompt = buildRewritePrompt({
      title: "Task Tracker",
      role: "Backend",
      techStack: ["Node.js", "PostgreSQL"],
      rawDescription: "Built REST APIs for login and tasks.",
    });
    expect(prompt.system).toMatch(/English/i);
    expect(prompt.system).toMatch(/do not invent|never add|only use/i);
    expect(prompt.user).toContain("Task Tracker");
    expect(prompt.user).toContain("Node.js, PostgreSQL");
    expect(prompt.user).toContain("Built REST APIs for login and tasks.");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/ai/rewrite.test.ts`
Expected: FAIL because `src/lib/ai/prompt.ts` does not exist.

- [ ] **Step 3: Implement `src/lib/ai/prompt.ts`, `/api/ai/rewrite`, and `ProjectAiRewriter.tsx`**

Implement `buildRewritePrompt` enforcing concise English CV bullet points grounded strictly in user input (zero fabricated metrics/achievements/tech).
Implement `POST /api/ai/rewrite` in `src/app/api/ai/rewrite/route.ts`: verify authenticated user via `createServerSupabaseClient()`, validate non-empty `rawDescription` with Zod (400 if empty), call server-side LLM using `process.env.LLM_API_KEY`, and return `{ suggestion }`.
Build `ProjectAiRewriter.tsx` showing Original vs AI Suggestion side-by-side with **Apply** and **Discard** buttons inside `ProjectSection.tsx`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/ai/rewrite.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/ai/prompt.ts src/app/api/ai/rewrite/route.ts src/components/ai/ProjectAiRewriter.tsx tests/ai/rewrite.test.ts
git commit -m "feat(ai): add grounded English project rewrite API and comparison UI"
```

---

### Task 6: Module `template & preview` — 2 English CV Templates & CSS Print PDF

**Files:**
- Create: `src/components/cv/CvCleanAts.tsx`
- Create: `src/components/cv/CvModernTech.tsx`
- Create: `src/components/cv/CvPreviewPanel.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/app/dashboard/page.tsx`
- Test: `tests/cv/templates.test.tsx`

**Interfaces:**
- Consumes: `Profile`, `TemplateId` from `src/types/profile.ts`.
- Produces: `CvCleanAts({ profile })`, `CvModernTech({ profile })`, `CvPreviewPanel({ profile, onTemplateChange })`.

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CvCleanAts } from "@/components/cv/CvCleanAts";
import { CvModernTech } from "@/components/cv/CvModernTech";
import { createEmptyProfile } from "@/types/profile";

describe("CV templates", () => {
  const sample = {
    ...createEmptyProfile("u1"),
    full_name: "An Tran",
    headline: "Junior Software Engineer",
    skills: ["TypeScript", "React"],
    projects: [{ id: "p1", title: "Dev_Deck", tech_stack: ["Next.js"], description: "Built CV builder." }],
  };

  it("renders English section headings and user data in both templates", () => {
    const { unmount } = render(<CvCleanAts profile={sample} />);
    expect(screen.getByText("An Tran")).toBeInTheDocument();
    expect(screen.getByText(/Projects/i)).toBeInTheDocument();
    expect(screen.getByText(/Skills/i)).toBeInTheDocument();
    unmount();

    render(<CvModernTech profile={sample} />);
    expect(screen.getByText("An Tran")).toBeInTheDocument();
    expect(screen.getByText("Dev_Deck")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/cv/templates.test.tsx`
Expected: FAIL because template components do not exist.

- [ ] **Step 3: Implement `CvCleanAts.tsx`, `CvModernTech.tsx`, `CvPreviewPanel.tsx`, and `@media print` CSS**

Build `CvCleanAts` (single-column ATS-friendly) and `CvModernTech` (two-column modern tech layout) using English section labels (`Summary`, `Skills`, `Experience`, `Projects`, `Education`).
Build `CvPreviewPanel` with template switcher (`clean-ats` / `modern-tech`) and **Export PDF** button calling `window.print()`.
Add `@page { size: A4; margin: 12mm; }` and `@media print` rules in `src/app/globals.css` hiding `.no-print` dashboard chrome and preserving selectable text.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/cv/templates.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/cv/ src/app/globals.css src/app/dashboard/page.tsx tests/cv/templates.test.tsx
git commit -m "feat(cv): add Clean ATS and Modern Tech templates with CSS Print PDF export"
```

---

### Task 7: Module `public portfolio` — SSR `/u/[username]` & Mobile-First View

**Files:**
- Create: `src/components/portfolio/PublicPortfolioView.tsx`
- Create: `src/app/u/[username]/page.tsx`
- Test: `tests/portfolio/public-page.test.tsx`

**Interfaces:**
- Consumes: `createServerSupabaseClient()` from `src/lib/supabase/server.ts`; `Profile` from `src/types/profile.ts`.
- Produces: SSR `PublicPortfolioPage({ params })` + `generateMetadata({ params })` at `/u/[username]`; `PublicPortfolioView({ profile })`.

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PublicPortfolioPage from "@/app/u/[username]/page";

const mockNotFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({ notFound: () => mockNotFound() }));

describe("PublicPortfolioPage SSR", () => {
  it("calls notFound when profile is private or missing", async () => {
    await expect(
      PublicPortfolioPage({ params: Promise.resolve({ username: "missing-user" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/portfolio/public-page.test.tsx`
Expected: FAIL because `src/app/u/[username]/page.tsx` does not exist.

- [ ] **Step 3: Implement `PublicPortfolioView.tsx` and `src/app/u/[username]/page.tsx`**

Implement `PublicPortfolioPage` querying `profiles` by `username` where `is_public = true` and invoking `notFound()` when absent or private; implement `generateMetadata` for OpenGraph title/description/avatar.
Implement `PublicPortfolioView` with English headings, mobile-first responsive layout (no horizontal overflow), project screenshot gallery, and GitHub/Live Demo links.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/portfolio/public-page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/portfolio/PublicPortfolioView.tsx src/app/u/\[username\]/page.tsx tests/portfolio/public-page.test.tsx
git commit -m "feat(portfolio): add SSR /u/[username] public portfolio page"
```

---

### Task 8: Module `nghiệm thu và deploy` — E2E Acceptance & Deployment Setup

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/acceptance.spec.ts`, `README.md`

**Interfaces:**
- Consumes: All routes (`/register`, `/login`, `/dashboard`, `/api/ai/rewrite`, `/u/[username]`).
- Produces: Automated E2E acceptance suite + Vercel & Supabase production deployment checklist in `README.md`.

- [ ] **Step 1: Write the E2E acceptance test (`tests/e2e/acceptance.spec.ts`)**

Cover:
1. Register/login with email & password -> redirected to `/dashboard`.
2. Fill profile + project -> run AI rewrite -> verify suggestion diff renders and Apply updates description.
3. Switch between `Clean ATS` and `Modern Tech` templates -> verify preview updates.
4. Enable `is_public`, set `username`, open `/u/[username]` at `375x812` mobile viewport -> assert `document.documentElement.scrollWidth <= window.innerWidth`.

- [ ] **Step 2: Run full unit/component test suite and build check**

Run: `npx vitest run && npm run build`
Expected: All Vitest suites PASS and Next.js production build succeeds with 0 errors.

- [ ] **Step 3: Run E2E acceptance suite against local/staging server**

Run: `npx playwright test tests/e2e/acceptance.spec.ts`
Expected: PASS

- [ ] **Step 4: Document Vercel + Supabase deployment & manual PDF print check in `README.md`**

Include environment variables, Supabase migration push (`supabase db push`), Vercel deployment steps, and manual print-to-PDF A4 verification checklist.

- [ ] **Step 5: Commit**

```bash
git add playwright.config.ts tests/e2e/acceptance.spec.ts README.md
git commit -m "test(e2e): add acceptance suite and deployment documentation"
```
