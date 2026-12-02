import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { DashboardWorkspace } from "@/frontend/components/dashboard/DashboardWorkspace";
import { signOut } from "@/backend/auth/actions";
import { getMyProfile } from "@/backend/profile/repository";
import { createServerSupabaseClient } from "@/backend/supabase/server";

export const dynamic = "force-dynamic";

async function handleSignOut() {
  "use server";
  await signOut();
  redirect("/login");
}

/**
 * Protected dashboard page where students manage their single-source-of-truth CV and portfolio.
 */
export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await getMyProfile(user.id);

  return (
    <div className="min-h-screen bg-slate-50 print:min-h-0 print:bg-white">
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <Link
              href="/"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              Dev_Deck
            </Link>
            <p className="text-xs text-slate-500">
              Signed in as {user.email ?? "Developer"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {profile.is_public && profile.username && (
              <Link
                href={`/u/${profile.username}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-4 w-4" />
                View Public Portfolio
              </Link>
            )}

            <form action={handleSignOut}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 print:max-w-none print:p-0">
        <div className="no-print mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Profile &amp; CV Builder
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your details once to power your ATS-friendly CV and public
            developer portfolio.
          </p>
        </div>

        <DashboardWorkspace initialProfile={profile} />
      </main>
    </div>
  );
}
