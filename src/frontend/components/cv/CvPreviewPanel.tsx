"use client";

import { Printer } from "lucide-react";
import type { Profile, TemplateId } from "@/shared/types/profile";
import { CvCleanAts } from "./CvCleanAts";
import { CvModernTech } from "./CvModernTech";

type CvPreviewPanelProps = {
  profile: Profile;
  onTemplateChange: (templateId: TemplateId) => void;
};

const TEMPLATE_OPTIONS: { id: TemplateId; label: string }[] = [
  { id: "clean-ats", label: "Clean ATS" },
  { id: "modern-tech", label: "Modern Tech" },
];

/**
 * Live A4 CV preview panel with template switcher and browser print-to-PDF export.
 */
export function CvPreviewPanel({
  profile,
  onTemplateChange,
}: CvPreviewPanelProps) {
  function handleExportPdf() {
    window.print();
  }

  return (
    <section aria-label="CV Live Preview" className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div
          role="group"
          aria-label="CV Template"
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1"
        >
          {TEMPLATE_OPTIONS.map((option) => {
            const isActive = profile.template_id === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onTemplateChange(option.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleExportPdf}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <Printer className="h-3.5 w-3.5" />
          Export PDF
        </button>
      </div>

      <div className="overflow-x-auto print:overflow-visible">
        {profile.template_id === "modern-tech" ? (
          <CvModernTech profile={profile} />
        ) : (
          <CvCleanAts profile={profile} />
        )}
      </div>
    </section>
  );
}
