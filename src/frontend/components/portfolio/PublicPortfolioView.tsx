import { Code2, ExternalLink, Globe, Mail, MapPin } from "lucide-react";
import type { Profile } from "@/shared/types/profile";

type PublicPortfolioViewProps = {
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

function getSafeHttpUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Mobile-first public developer portfolio view rendered at /u/[username].
 */
export function PublicPortfolioView({ profile }: PublicPortfolioViewProps) {
  const displayName =
    profile.full_name.trim() || profile.username || "Developer Portfolio";
  const githubProfileUrl = getSafeHttpUrl(profile.github_url);
  const linkedinUrl = getSafeHttpUrl(profile.linkedin_url);
  const avatarUrl = getSafeHttpUrl(profile.avatar_url);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900">
      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Hero Header */}
        <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`${displayName} avatar`}
                className="h-20 w-20 shrink-0 rounded-full border border-slate-200 object-cover sm:h-24 sm:w-24"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 text-xl font-bold text-indigo-700 sm:h-24 sm:w-24 sm:text-2xl"
              >
                {getInitials(displayName)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h1 className="break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {displayName}
              </h1>
              {profile.headline.trim() && (
                <p className="mt-1.5 break-words text-base font-medium text-indigo-700 sm:text-lg">
                  {profile.headline}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                {profile.location.trim() && (
                  <span className="inline-flex items-center gap-1.5 break-words">
                    <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>{profile.location}</span>
                  </span>
                )}
                {profile.email.trim() && (
                  <a
                    href={`mailto:${profile.email.trim()}`}
                    className="inline-flex items-center gap-1.5 break-all text-slate-700 underline-offset-4 hover:text-indigo-700 hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>{profile.email}</span>
                  </a>
                )}
                {githubProfileUrl && (
                  <a
                    href={githubProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-700 underline-offset-4 hover:text-indigo-700 hover:underline"
                  >
                    <Code2 className="h-4 w-4 shrink-0" />
                    <span>GitHub</span>
                  </a>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-700 underline-offset-4 hover:text-indigo-700 hover:underline"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="mt-6 space-y-6">
          {/* About */}
          {profile.summary.trim() && (
            <section
              aria-labelledby="heading-about"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            >
              <h2
                id="heading-about"
                className="text-lg font-semibold tracking-tight text-slate-950"
              >
                About
              </h2>
              <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700 sm:text-base">
                {profile.summary}
              </p>
            </section>
          )}

          {/* Skills */}
          {profile.skills.length > 0 && (
            <section
              aria-labelledby="heading-skills"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            >
              <h2
                id="heading-skills"
                className="text-lg font-semibold tracking-tight text-slate-950"
              >
                Skills
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800 sm:text-sm"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Experience */}
          {profile.experience.length > 0 && (
            <section
              aria-labelledby="heading-experience"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            >
              <h2
                id="heading-experience"
                className="text-lg font-semibold tracking-tight text-slate-950"
              >
                Experience
              </h2>
              <div className="mt-4 space-y-5">
                {profile.experience.map((item) => {
                  const dateRange = formatDateRange(
                    item.start_date,
                    item.end_date,
                    item.current
                  );
                  return (
                    <article
                      key={item.id}
                      className="border-l-2 border-indigo-200 pl-4"
                    >
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="break-words text-base font-semibold text-slate-950">
                            {item.role}
                          </h3>
                          <p className="break-words text-sm font-medium text-slate-700">
                            {item.company}
                            {item.location?.trim() ? ` · ${item.location}` : ""}
                          </p>
                        </div>
                        {dateRange && (
                          <span className="shrink-0 text-xs font-medium text-slate-500 sm:text-sm">
                            {dateRange}
                          </span>
                        )}
                      </div>
                      {item.description.trim() && (
                        <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">
                          {item.description}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Projects */}
          {profile.projects.length > 0 && (
            <section
              aria-labelledby="heading-projects"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            >
              <h2
                id="heading-projects"
                className="text-lg font-semibold tracking-tight text-slate-950"
              >
                Projects
              </h2>
              <div className="mt-4 space-y-6">
                {profile.projects.map((project) => {
                  const projectGithub = getSafeHttpUrl(project.github_url);
                  const projectDemo = getSafeHttpUrl(project.demo_url);
                  const screenshots = (project.screenshots ?? [])
                    .map((src) => getSafeHttpUrl(src))
                    .filter((src): src is string => src !== null);

                  return (
                    <article
                      key={project.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="break-words text-base font-semibold text-slate-950">
                            {project.title}
                          </h3>
                          {project.role?.trim() && (
                            <p className="break-words text-xs font-medium text-indigo-700 sm:text-sm">
                              {project.role}
                            </p>
                          )}
                        </div>

                        {(projectGithub || projectDemo) && (
                          <div className="flex flex-wrap gap-2">
                            {projectGithub && (
                              <a
                                href={projectGithub}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-100"
                              >
                                <Code2 className="h-3.5 w-3.5 shrink-0" />
                                <span>GitHub Repo</span>
                              </a>
                            )}
                            {projectDemo && (
                              <a
                                href={projectDemo}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700"
                              >
                                <Globe className="h-3.5 w-3.5 shrink-0" />
                                <span>Live Demo</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {project.description.trim() && (
                        <p className="mt-2.5 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">
                          {project.description}
                        </p>
                      )}

                      {project.tech_stack.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-1.5">
                          {project.tech_stack.map((tech) => (
                            <li
                              key={tech}
                              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700"
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      )}

                      {screenshots.length > 0 && (
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {screenshots.map((src, index) => (
                            <a
                              key={`${project.id}-shot-${index}`}
                              href={src}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block overflow-hidden rounded-lg border border-slate-200 bg-white"
                            >
                              <img
                                src={src}
                                alt={`${project.title || "Project"} screenshot ${index + 1}`}
                                className="aspect-video w-full object-cover"
                              />
                            </a>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Education */}
          {profile.education.length > 0 && (
            <section
              aria-labelledby="heading-education"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            >
              <h2
                id="heading-education"
                className="text-lg font-semibold tracking-tight text-slate-950"
              >
                Education
              </h2>
              <div className="mt-4 space-y-4">
                {profile.education.map((edu) => {
                  const dateRange = formatDateRange(edu.start_date, edu.end_date);
                  const degreeLine = [edu.degree, edu.field]
                    .map((part) => part?.trim())
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <article
                      key={edu.id}
                      className="flex flex-col gap-1 border-l-2 border-slate-200 pl-4 sm:flex-row sm:items-baseline sm:justify-between"
                    >
                      <div className="min-w-0">
                        <h3 className="break-words text-base font-semibold text-slate-950">
                          {edu.school}
                        </h3>
                        {degreeLine && (
                          <p className="break-words text-sm text-slate-700">
                            {degreeLine}
                            {edu.gpa?.trim() ? ` · GPA: ${edu.gpa}` : ""}
                          </p>
                        )}
                        {edu.description?.trim() && (
                          <p className="mt-1 whitespace-pre-line break-words text-sm text-slate-600">
                            {edu.description}
                          </p>
                        )}
                      </div>
                      {dateRange && (
                        <span className="shrink-0 text-xs font-medium text-slate-500 sm:text-sm">
                          {dateRange}
                        </span>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
