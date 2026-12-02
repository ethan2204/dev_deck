"use client";

import { useState } from "react";
import { Check, Loader2, Sparkles, X } from "lucide-react";

type ProjectAiRewriterProps = {
  title: string;
  role?: string;
  techStack: string[];
  description: string;
  onApply: (nextDescription: string) => void;
};

/**
 * Inline AI rewrite trigger and side-by-side Original vs Suggestion approval UI.
 */
export function ProjectAiRewriter({
  title,
  role,
  techStack,
  description,
  onApply,
}: ProjectAiRewriterProps) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canRewrite = description.trim().length > 0 && !loading;

  async function handleRewrite() {
    if (!canRewrite) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/rewrite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          role,
          techStack,
          rawDescription: description,
        }),
      });

      const payload = (await response.json()) as {
        suggestion?: string;
        error?: string;
      };

      if (!response.ok || !payload.suggestion) {
        setError(payload.error || "Unable to generate AI rewrite.");
        return;
      }

      setSuggestion(payload.suggestion);
    } catch {
      setError("Network error while contacting AI rewrite service.");
    } finally {
      setLoading(false);
    }
  }

  function handleApply() {
    if (!suggestion) return;
    onApply(suggestion);
    setSuggestion(null);
    setError(null);
  }

  function handleDiscard() {
    setSuggestion(null);
    setError(null);
  }

  return (
    <div className="mt-2 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleRewrite}
          disabled={!canRewrite}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:border-slate-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          )}
          {loading ? "Rewriting..." : "AI Rewrite"}
        </button>

        {!description.trim() && (
          <span className="text-xs text-slate-500">
            Add a draft description to enable AI Rewrite.
          </span>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
        >
          {error}
        </p>
      )}

      {suggestion !== null && (
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800">
              Review AI Rewrite
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDiscard}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                Discard
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
              >
                <Check className="h-3.5 w-3.5" />
                Apply
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Original
              </p>
              <p className="whitespace-pre-wrap text-xs text-slate-700">
                {description}
              </p>
            </div>

            <div className="rounded-md border border-emerald-200 bg-emerald-50/60 p-2.5">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                AI Suggestion
              </p>
              <p className="whitespace-pre-wrap text-xs text-slate-900">
                {suggestion}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
