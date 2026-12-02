import type { Profile } from "@/shared/types/profile";

type CvTemplateProps = {
  profile: Profile;
};

function formatDateRange(
  startDate: string,
  endDate?: string,
  current?: boolean
): string {
  const start = startDate.trim();
  const end = current ? "Present" : (endDate ?? "").trim();
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

/**
 * Single-column, ATS-friendly English CV template with high-contrast typography and selectable text.
 */
export function CvCleanAts({ profile }: CvTemplateProps) {
  const contactItems = [
    profile.email,
    profile.phone,
    profile.location,
    profile.github_url,
    profile.linkedin_url,
  ]
    .map((item) => item.trim())
    .filter(Boolean);

  const hasContent =
    Boolean(profile.full_name.trim()) ||
    Boolean(profile.headline.trim()) ||
    Boolean(profile.summary.trim()) ||
    contactItems.length > 0 ||
    profile.skills.length > 0 ||
    profile.experience.length > 0 ||
    profile.projects.length > 0 ||
    profile.education.length > 0;

  return (
    <article
      aria-label="Clean ATS CV"
      className="cv-print-container mx-auto min-h-[297mm] w-full max-w-[210mm] bg-white p-8 font-sans text-[13px] leading-relaxed text-slate-900 shadow-sm ring-1 ring-slate-200 print:min-h-0 print:p-0 print:shadow-none print:ring-0"
    >
      {/* Header */}
      <header className="border-b border-slate-900 pb-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          {profile.full_name.trim() || "Your Name"}
        </h1>
        {profile.headline.trim() && (
          <p className="mt-0.5 text-sm font-medium text-slate-700">
            {profile.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-slate-700">
            {contactItems.map((item, index) => (
              <span key={`${item}-${index}`}>
                {index > 0 && (
                  <span aria-hidden="true" className="mr-2 text-slate-400">
                    |
                  </span>
                )}
                {item}
              </span>
            ))}
          </p>
        )}
      </header>

      {!hasContent && (
        <p className="mt-8 text-center text-sm text-slate-500">
          Start filling in your profile details to preview your CV.
        </p>
      )}

      {/* Summary */}
      {profile.summary.trim() && (
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
            Summary
          </h2>
          <p className="mt-2 whitespace-pre-line text-slate-800">
            {profile.summary}
          </p>
        </section>
      )}

      {/* Skills */}
      {profile.skills.length > 0 && (
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
            Skills
          </h2>
          <p className="mt-2 text-slate-800">{profile.skills.join(", ")}</p>
        </section>
      )}

      {/* Experience */}
      {profile.experience.length > 0 && (
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
            Experience
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {profile.experience.map((exp) => {
              const dateRange = formatDateRange(
                exp.start_date,
                exp.end_date,
                exp.current
              );
              return (
                <div key={exp.id} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-semibold text-slate-950">
                      {exp.role || "Role"}
                      {exp.company ? (
                        <span className="font-normal text-slate-700">
                          {" — "}
                          <span>{exp.company}</span>
                        </span>
                      ) : null}
                    </h3>
                    {dateRange && (
                      <span className="text-xs text-slate-600">{dateRange}</span>
                    )}
                  </div>
                  {exp.location && (
                    <p className="text-xs text-slate-600">{exp.location}</p>
                  )}
                  {exp.description.trim() && (
                    <p className="mt-1 whitespace-pre-line text-slate-800">
                      {exp.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Projects */}
      {profile.projects.length > 0 && (
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
            Projects
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {profile.projects.map((project) => (
              <div key={project.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-semibold text-slate-950">
                    {project.title || "Untitled Project"}
                    {project.role ? (
                      <span className="font-normal text-slate-700">
                        {" "}
                        ({project.role})
                      </span>
                    ) : null}
                  </h3>
                  {project.tech_stack.length > 0 && (
                    <span className="text-xs text-slate-600">
                      {project.tech_stack.join(" · ")}
                    </span>
                  )}
                </div>
                {project.description.trim() && (
                  <p className="mt-1 whitespace-pre-line text-slate-800">
                    {project.description}
                  </p>
                )}
                {(project.github_url || project.demo_url) && (
                  <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-slate-600">
                    {project.github_url && <span>GitHub: {project.github_url}</span>}
                    {project.demo_url && <span>Demo: {project.demo_url}</span>}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {profile.education.length > 0 && (
        <section className="mt-5">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
            Education
          </h2>
          <div className="mt-2.5 space-y-3">
            {profile.education.map((edu) => {
              const dateRange = formatDateRange(edu.start_date, edu.end_date);
              return (
                <div key={edu.id} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-semibold text-slate-950">
                      {edu.school || "Institution"}
                    </h3>
                    {dateRange && (
                      <span className="text-xs text-slate-600">{dateRange}</span>
                    )}
                  </div>
                  <p className="text-slate-800">
                    {edu.degree}
                    {edu.field ? `, ${edu.field}` : ""}
                    {edu.gpa ? ` — GPA: ${edu.gpa}` : ""}
                  </p>
                  {edu.description?.trim() && (
                    <p className="mt-1 whitespace-pre-line text-slate-700">
                      {edu.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
