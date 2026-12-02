"use client";

/**
 * Shown when the dashboard cannot load the profile. Rendering an empty form
 * here instead would let a save overwrite the user's real data.
 */
export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-12">
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-lg font-semibold text-slate-900">
          We couldn&apos;t load your profile
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your saved data is safe. Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
