"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { upsertMyProfile } from "@/backend/profile/repository";
import { profileSchema, validateUsername } from "@/shared/validation/profile";
import {
  TEMPLATE_IDS,
  type EducationItem,
  type ExperienceItem,
  type Profile,
  type TemplateId,
} from "@/shared/types/profile";
import { ImageUploader } from "@/frontend/components/media/ImageUploader";
import { ProjectSection } from "./ProjectSection";

type ProfileFormProps = {
  initialProfile: Profile;
  onProfileChange?: (profile: Profile) => void;
  externalTemplateId?: TemplateId;
};

function createEmptyEducation(): EducationItem {
  return {
    id: crypto.randomUUID(),
    school: "",
    degree: "",
    field: "",
    start_date: "",
    end_date: "",
    gpa: "",
    description: "",
  };
}

function createEmptyExperience(): ExperienceItem {
  return {
    id: crypto.randomUUID(),
    company: "",
    role: "",
    location: "",
    start_date: "",
    end_date: "",
    current: false,
    description: "",
  };
}

function updateItemById<T extends { id: string }>(
  items: T[],
  id: string,
  patch: Partial<T>
): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

/**
 * Single-source-of-truth profile editor for CV details, projects, username slug, and public visibility.
 */
export function ProfileForm({
  initialProfile,
  onProfileChange,
  externalTemplateId,
}: ProfileFormProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [skillsInput, setSkillsInput] = useState<string>(
    initialProfile.skills.join(", ")
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const lastExternalTemplateIdRef = useRef<TemplateId | undefined>(
    externalTemplateId
  );

  useEffect(() => {
    if (
      externalTemplateId &&
      externalTemplateId !== lastExternalTemplateIdRef.current
    ) {
      lastExternalTemplateIdRef.current = externalTemplateId;
      setProfile((prev) =>
        prev.template_id === externalTemplateId
          ? prev
          : { ...prev, template_id: externalTemplateId }
      );
    }
  }, [externalTemplateId]);

  useEffect(() => {
    onProfileChange?.(profile);
  }, [profile, onProfileChange]);

  const rawUsername = profile.username ?? "";
  const usernameCheck =
    rawUsername.length > 0 ? validateUsername(rawUsername) : null;

  function updateField<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  function handleSkillsChange(value: string) {
    setSkillsInput(value);
    const parsedSkills = value
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    updateField("skills", parsedSkills);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const normalizedProfile: Profile = {
      ...profile,
      username:
        profile.username && profile.username.trim() !== ""
          ? profile.username.trim().toLowerCase()
          : null,
    };

    const parsed = profileSchema.safeParse(normalizedProfile);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your inputs.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await upsertMyProfile(normalizedProfile);
      if (result.error) {
        setError(result.error);
        return;
      }
      setProfile(normalizedProfile);
      setSuccessMessage("Profile saved successfully.");
      router.refresh();
    } catch {
      setError("Unable to save your profile right now. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {successMessage}
        </div>
      )}

      {/* Publishing & Portfolio Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-lg font-semibold text-slate-900">
          Portfolio &amp; Publishing
        </h2>
        <p className="mb-4 text-sm text-slate-600">
          Choose your public URL slug, CV/portfolio template, and visibility.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="username"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Username Slug
            </label>
            <div className="flex items-center rounded-lg border border-slate-300 bg-white focus-within:border-slate-900">
              <span className="border-r border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                /u/
              </span>
              <input
                id="username"
                type="text"
                value={rawUsername}
                onChange={(e) =>
                  updateField("username", e.target.value.toLowerCase())
                }
                placeholder="minh-nguyen-dev"
                className="w-full rounded-r-lg px-3 py-2 text-sm text-slate-900 focus:outline-none"
              />
            </div>
            {usernameCheck && !usernameCheck.valid && (
              <p className="mt-1 text-xs text-rose-600">
                {usernameCheck.error}
              </p>
            )}
            {usernameCheck?.valid && (
              <p className="mt-1 text-xs text-emerald-600">
                Valid slug: /u/{rawUsername}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="template_id"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Template
            </label>
            <select
              id="template_id"
              value={profile.template_id}
              onChange={(e) =>
                updateField("template_id", e.target.value as TemplateId)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              {TEMPLATE_IDS.map((id) => (
                <option key={id} value={id}>
                  {id === "clean-ats" ? "Clean ATS" : "Modern Tech"}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={profile.is_public}
                onChange={(e) => updateField("is_public", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <span className="text-sm font-medium text-slate-800">
                Make my portfolio public at{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                  /u/{rawUsername || "your-slug"}
                </code>
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* Personal Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-lg font-semibold text-slate-900">
          Personal Information
        </h2>
        <p className="mb-4 text-sm text-slate-600">
          This information powers both your ATS CV and your public portfolio.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <ImageUploader
              userId={profile.id}
              folder="avatar"
              label="Profile Avatar"
              value={profile.avatar_url}
              onUpload={(url) => updateField("avatar_url", url)}
              onRemove={() => updateField("avatar_url", null)}
            />
          </div>

          <div>
            <label
              htmlFor="full_name"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="full_name"
              type="text"
              value={profile.full_name}
              onChange={(e) => updateField("full_name", e.target.value)}
              placeholder="Minh Nguyen"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="headline"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Headline
            </label>
            <input
              id="headline"
              type="text"
              value={profile.headline}
              onChange={(e) => updateField("headline", e.target.value)}
              placeholder="Software Engineering Intern | TypeScript & Next.js"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Contact Email
            </label>
            <input
              id="email"
              type="email"
              value={profile.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="minh@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              value={profile.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="+84 901 234 567"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Location
            </label>
            <input
              id="location"
              type="text"
              value={profile.location}
              onChange={(e) => updateField("location", e.target.value)}
              placeholder="Ho Chi Minh City, Vietnam"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="github_url"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              GitHub URL
            </label>
            <input
              id="github_url"
              type="url"
              value={profile.github_url}
              onChange={(e) => updateField("github_url", e.target.value)}
              placeholder="https://github.com/minh-nguyen"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="linkedin_url"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              LinkedIn URL
            </label>
            <input
              id="linkedin_url"
              type="url"
              value={profile.linkedin_url}
              onChange={(e) => updateField("linkedin_url", e.target.value)}
              placeholder="https://linkedin.com/in/minh-nguyen"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="summary"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Professional Summary
            </label>
            <textarea
              id="summary"
              rows={3}
              value={profile.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              placeholder="Brief overview of your engineering background, interests, and goals..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Skills */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-lg font-semibold text-slate-900">Skills</h2>
        <p className="mb-4 text-sm text-slate-600">
          Enter your technical skills separated by commas.
        </p>
        <input
          id="skills"
          type="text"
          aria-label="Skills (comma-separated)"
          value={skillsInput}
          onChange={(e) => handleSkillsChange(e.target.value)}
          placeholder="TypeScript, React, Next.js, PostgreSQL, Docker"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </section>

      {/* Education */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Education</h2>
            <p className="text-sm text-slate-600">
              Add your university, degree, dates, and optional GPA.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateField("education", [
                ...profile.education,
                createEmptyEducation(),
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            Add Education
          </button>
        </div>

        {profile.education.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            No education entries yet.
          </p>
        ) : (
          <div className="space-y-4">
            {profile.education.map((edu, index) => (
              <div
                key={edu.id}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    Education #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        "education",
                        profile.education.filter((item) => item.id !== edu.id)
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      School *
                    </label>
                    <input
                      type="text"
                      required
                      value={edu.school}
                      onChange={(e) =>
                        updateField(
                          "education",
                          updateItemById(profile.education, edu.id, {
                            school: e.target.value,
                          })
                        )
                      }
                      placeholder="University of Science"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Degree *
                    </label>
                    <input
                      type="text"
                      required
                      value={edu.degree}
                      onChange={(e) =>
                        updateField(
                          "education",
                          updateItemById(profile.education, edu.id, {
                            degree: e.target.value,
                          })
                        )
                      }
                      placeholder="B.S. in Computer Science"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Start Date *
                    </label>
                    <input
                      type="text"
                      required
                      value={edu.start_date}
                      onChange={(e) =>
                        updateField(
                          "education",
                          updateItemById(profile.education, edu.id, {
                            start_date: e.target.value,
                          })
                        )
                      }
                      placeholder="Sep 2022"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      End Date
                    </label>
                    <input
                      type="text"
                      value={edu.end_date ?? ""}
                      onChange={(e) =>
                        updateField(
                          "education",
                          updateItemById(profile.education, edu.id, {
                            end_date: e.target.value,
                          })
                        )
                      }
                      placeholder="Expected Jun 2026"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      GPA
                    </label>
                    <input
                      type="text"
                      value={edu.gpa ?? ""}
                      onChange={(e) =>
                        updateField(
                          "education",
                          updateItemById(profile.education, edu.id, {
                            gpa: e.target.value,
                          })
                        )
                      }
                      placeholder="3.8 / 4.0"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Experience */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Experience</h2>
            <p className="text-sm text-slate-600">
              Add internships, part-time roles, or teaching assistantships.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateField("experience", [
                ...profile.experience,
                createEmptyExperience(),
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            Add Experience
          </button>
        </div>

        {profile.experience.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            No experience entries yet.
          </p>
        ) : (
          <div className="space-y-4">
            {profile.experience.map((exp, index) => (
              <div
                key={exp.id}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    Experience #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        "experience",
                        profile.experience.filter((item) => item.id !== exp.id)
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Company *
                    </label>
                    <input
                      type="text"
                      required
                      value={exp.company}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          updateItemById(profile.experience, exp.id, {
                            company: e.target.value,
                          })
                        )
                      }
                      placeholder="Acme Tech"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Role *
                    </label>
                    <input
                      type="text"
                      required
                      value={exp.role}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          updateItemById(profile.experience, exp.id, {
                            role: e.target.value,
                          })
                        )
                      }
                      placeholder="Software Engineer Intern"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Start Date *
                    </label>
                    <input
                      type="text"
                      required
                      value={exp.start_date}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          updateItemById(profile.experience, exp.id, {
                            start_date: e.target.value,
                          })
                        )
                      }
                      placeholder="Jun 2025"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      End Date
                    </label>
                    <input
                      type="text"
                      value={exp.end_date ?? ""}
                      disabled={Boolean(exp.current)}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          updateItemById(profile.experience, exp.id, {
                            end_date: e.target.value,
                          })
                        )
                      }
                      placeholder={exp.current ? "Present" : "Sep 2025"}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none disabled:bg-slate-100"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(exp.current)}
                        onChange={(e) =>
                          updateField(
                            "experience",
                            updateItemById(profile.experience, exp.id, {
                              current: e.target.checked,
                            })
                          )
                        }
                        className="h-4 w-4 rounded border-slate-300 text-slate-900"
                      />
                      Currently working here
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={exp.description}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          updateItemById(profile.experience, exp.id, {
                            description: e.target.value,
                          })
                        )
                      }
                      placeholder="Built REST APIs, improved query latency by 30%..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Projects */}
      <ProjectSection
        userId={profile.id}
        projects={profile.projects}
        onChange={(projects) => updateField("projects", projects)}
      />

      {/* Sticky / Bottom Save Bar */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}
