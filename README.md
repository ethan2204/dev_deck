# Dev_Deck

CV and Public Portfolio Builder for Software Students — built with Next.js (App Router), TypeScript, Tailwind CSS, and Supabase.

## Features

- **Authentication & Route Protection**: Email/password sign-up and sign-in (`/register`, `/login`) with Supabase Auth and middleware protection for `/dashboard`.
- **Single-Source-of-Truth Profile**: Manage contact details, summary, skills, education, experience, and projects in `/dashboard`.
- **Media Upload**: Upload avatar and project cover images directly to Supabase Storage (`portfolio-media` bucket) with client-side MIME/size validation.
- **AI Project Rewriter**: Rewrite project bullets (`POST /api/ai/rewrite`) with strict prompt guardrails (no fabricated metrics or technologies) and side-by-side user confirmation before applying.
- **Live A4 CV Preview & PDF Export**: Switch between `Clean ATS` and `Modern Tech` templates and export via browser print (`@media print` A4 layout).
- **Public Portfolio**: Server-rendered `/u/[username]` route with OpenGraph metadata, responsive mobile layout, and 404 handling for private or non-existent usernames.

---

## Local Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required variables:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase project anon/public key |
| `LLM_API_KEY` | Gemini API key used by `POST /api/ai/rewrite` |
| `LLM_MODEL` | Gemini model name (default: `gemini-3.5-flash-lite`) |

### 3. Apply Supabase Migrations

Run the SQL migrations in order against your Supabase project (via Supabase Dashboard SQL Editor or Supabase CLI):

1. `supabase/migrations/0001_initial_schema.sql` — creates `profiles` table, RLS policies, and `updated_at` trigger.
2. `supabase/migrations/0002_storage_policies.sql` — creates `portfolio-media` storage bucket and user-scoped upload/read/delete policies.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Testing & Verification

```bash
# Unit & component tests (Vitest)
npm run test

# TypeScript check
npm run typecheck

# Production build
npm run build

# E2E acceptance tests (Playwright)
npx playwright install chromium
npx playwright test tests/e2e/acceptance.spec.ts
```

To run the optional live-environment E2E flow against a real Supabase test user, set:

```bash
E2E_TEST_EMAIL=your-test-user@example.com
E2E_TEST_PASSWORD=your-test-password
E2E_PUBLIC_USERNAME=your-public-username
```

---

## Vercel Deployment Checklist

1. **Create Supabase Production Project** and apply `0001_initial_schema.sql` and `0002_storage_policies.sql`.
2. **Import Repository into Vercel** (Framework Preset: Next.js).
3. **Configure Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `LLM_API_KEY`
   - `LLM_MODEL`
4. **Configure Supabase Auth Redirect URLs** in Supabase Dashboard (`Authentication -> URL Configuration`) to include your Vercel production domain.
5. **Deploy** and verify `/login`, `/register`, `/dashboard`, and `/u/[username]`.

---

## Manual Acceptance Checklist

- [ ] **Auth**: Visiting `/dashboard` unauthenticated redirects to `/login`; `/register` and `/login` create/sign in users cleanly.
- [ ] **Profile**: Editing profile fields, skills, education, experience, and projects persists across page reloads.
- [ ] **Media**: Uploading an avatar or project image stores it in `portfolio-media` and renders it in `/dashboard` and `/u/[username]`.
- [ ] **AI Guardrail**: `POST /api/ai/rewrite` returns 401 when unauthenticated, preserves factual scope without inventing metrics/skills, and requires explicit user confirmation before overwriting project bullets.
- [ ] **CSS Print A4 PDF**:
  1. Open `/dashboard` and switch between `Clean ATS` and `Modern Tech`.
  2. Click **Export PDF** (or press `Ctrl+P` / `Cmd+P`).
  3. In the print dialog, set Paper Size to **A4**, Margins to **Default/None** (as needed), and Destination to **Save as PDF**.
  4. Verify navigation/form controls (`.no-print`) are hidden, typography/colors render cleanly, and no awkward mid-card page breaks occur.
- [ ] **Mobile Portfolio**: Open `/u/[username]` at `375x812` viewport and confirm no horizontal overflow (`scrollWidth <= innerWidth`), and confirm `/u/__nonexistent_test_user__` returns `404`.
