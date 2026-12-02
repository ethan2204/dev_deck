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
 * Two-column modern tech English CV template with sidebar for contact, skills, and education.
 */
export function CvModernTech({ profile }: CvTemplateProps) {
  const contactEntries = [
    { label: "Email", value: profile.email },
    { label: "Phone", value: profile.phone },
    { label: "Location", value: profile.location },
    { label: "GitHub", value: profile.github_url },
    { label: "LinkedIn", value: profile.linkedin_url },
  ].filter((entry) => entry.value.trim().length > 0);

  return (
    <article
      aria-label="Modern Tech CV"
      className="cv-print-container mx-auto grid min-h-[297mm] w-full max-w-[210mm] grid-cols-[34%_1fr] bg-white font-sans text-[13px] leading-relaxed text-slate-900 shadow-sm ring-1 ring-slate-200 print:min-h-0 print:shadow-none print:ring-0"
    >
      {/* Left Sidebar */}
      <aside className="border-r border-slate-200 bg-slate-50 p-6">
        <header className="border-b border-slate-200 pb-4">
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            {profile.full_name.trim() || "Your Name"}
          </h1>
          {profile.headline.trim() && (
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
              {profile.headline}
            </p>
          )}
        </header>

        {/* Contact */}
        {contactEntries.length > 0 && (
          <section className="mt-5">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Contact
            </h2>
            <dl className="mt-2 space-y-1.5 text-xs">
              {contactEntries.map((entry) => (
                <div key={entry.label} className="break-words">
                  <dt className="font-medium text-slate-500">{entry.label}</dt>
                  <dd className="text-slate-800">{entry.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Skills */}
        {profile.skills.length > 0 && (
          <section className="mt-6">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Skills
            </h2>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {profile.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-800"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Education */}
        {profile.education.length > 0 && (
          <section className="mt-6">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Education
            </h2>
            <div className="mt-2 space-y-3">
              {profile.education.map((edu) => {
                const dateRange = formatDateRange(edu.start_date, edu.end_date);
                return (
                  <div key={edu.id} className="break-inside-avoid text-xs">
                    <h3 className="font-semibold text-slate-950">
                      {edu.school || "Institution"}
                    </h3>
                    <p className="text-slate-700">
                      {edu.degree}
                      {edu.field ? `, ${edu.field}` : ""}
                    </p>
                    {(dateRange || edu.gpa) && (
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {dateRange}
                        {dateRange && edu.gpa ? " · " : ""}
                        {edu.gpa ? `GPA ${edu.gpa}` : ""}
                      </p>
                    )}
                    {edu.description?.trim() && (
                      <p className="mt-1 whitespace-pre-line text-slate-600">
                        {edu.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </aside>

      {/* Main Column */}
      <div className="p-7">
        {/* Summary */}
        {profile.summary.trim() && (
          <section>
            <h2 className="border-b-2 border-indigo-600 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
              Summary
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-slate-800">
              {profile.summary}
            </p>
          </section>
        )}

        {/* Experience */}
        {profile.experience.length > 0 && (
          <section className={profile.summary.trim() ? "mt-6" : ""}>
            <h2 className="border-b-2 border-indigo-600 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
              Experience
            </h2>
            <div className="mt-3 space-y-4">
              {profile.experience.map((exp) => {
                const dateRange = formatDateRange(
                  exp.start_date,
                  exp.end_date,
                  exp.current
                );
                return (
                  <div key={exp.id} className="break-inside-avoid">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3 className="font-semibold text-slate-950">
                        {exp.role || "Role"}
                      </h3>
                      {dateRange && (
                        <span className="text-xs font-medium text-slate-500">
                          {dateRange}
                        </span>
                      )}
                    </div>
                    {(exp.company || exp.location) && (
                      <p className="text-xs font-medium text-indigo-700">
                        {exp.company}
                        {exp.company && exp.location ? " · " : ""}
                        {exp.location}
                      </p>
                    )}
                    {exp.description.trim() && (
                      <p className="mt-1.5 whitespace-pre-line text-slate-800">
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
          <section
            className={
              profile.summary.trim() || profile.experience.length > 0
                ? "mt-6"
                : ""
            }
          >
            <h2 className="border-b-2 border-indigo-600 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
              Projects
            </h2>
            <div className="mt-3 space-y-4">
              {profile.projects.map((project) => (
                <div key={project.id} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-semibold text-slate-950">
                      {project.title || "Untitled Project"}
                    </h3>
                    {project.role && (
                      <span className="text-xs text-slate-500">
                        {project.role}
                      </span>
                    )}
                  </div>
                  {project.tech_stack.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {project.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  {project.description.trim() && (
                    <p className="mt-1.5 whitespace-pre-line text-slate-800">
                      {project.description}
                    </p>
                  )}
                  {(project.github_url || project.demo_url) && (
                    <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-slate-600">
                      {project.github_url && (
                        <span>GitHub: {project.github_url}</span>
                      )}
                      {project.demo_url && <span>Demo: {project.demo_url}</span>}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
