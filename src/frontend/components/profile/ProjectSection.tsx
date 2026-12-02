"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ProjectAiRewriter } from "@/frontend/components/ai/ProjectAiRewriter";
import { ImageUploader } from "@/frontend/components/media/ImageUploader";
import type { ProjectItem } from "@/shared/types/profile";

type ProjectSectionProps = {
  userId: string;
  projects: ProjectItem[];
  onChange: (projects: ProjectItem[]) => void;
};

const MAX_SCREENSHOTS = 3;

function createEmptyProject(): ProjectItem {
  return {
    id: crypto.randomUUID(),
    title: "",
    role: "",
    tech_stack: [],
    description: "",
    github_url: "",
    demo_url: "",
    screenshots: [],
  };
}

type ProjectCardProps = {
  userId: string;
  project: ProjectItem;
  index: number;
  onUpdate: (patch: Partial<ProjectItem>) => void;
  onRemove: () => void;
};

function ProjectCard({
  userId,
  project,
  index,
  onUpdate,
  onRemove,
}: ProjectCardProps) {
  const [techInput, setTechInput] = useState(() =>
    project.tech_stack.join(", ")
  );
  const screenshots = project.screenshots ?? [];

  function handleTechStackChange(value: string) {
    setTechInput(value);
    onUpdate({
      tech_stack: value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    });
  }

  function handleAddScreenshot() {
    if (screenshots.length >= MAX_SCREENSHOTS) return;
    onUpdate({ screenshots: [...screenshots, ""] });
  }

  function handleUploadedScreenshot(url: string) {
    if (screenshots.length >= MAX_SCREENSHOTS) return;
    onUpdate({ screenshots: [...screenshots, url] });
  }

  function handleScreenshotChange(shotIdx: number, value: string) {
    const next = [...screenshots];
    next[shotIdx] = value;
    onUpdate({ screenshots: next });
  }

  function handleRemoveScreenshot(shotIdx: number) {
    onUpdate({
      screenshots: screenshots.filter((_, idx) => idx !== shotIdx),
    });
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Project #{index + 1}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove project ${index + 1}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Remove
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`project-title-${project.id}`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Project Title *
          </label>
          <input
            id={`project-title-${project.id}`}
            type="text"
            required
            value={project.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="DevDeck Portfolio Builder"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`project-role-${project.id}`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Role
          </label>
          <input
            id={`project-role-${project.id}`}
            type="text"
            value={project.role ?? ""}
            onChange={(e) => onUpdate({ role: e.target.value })}
            placeholder="Full-Stack Developer"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`project-tech-${project.id}`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Tech Stack (comma-separated)
          </label>
          <input
            id={`project-tech-${project.id}`}
            type="text"
            value={techInput}
            onChange={(e) => handleTechStackChange(e.target.value)}
            placeholder="Next.js, TypeScript, Supabase, Tailwind CSS"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`project-github-${project.id}`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            GitHub URL
          </label>
          <input
            id={`project-github-${project.id}`}
            type="url"
            value={project.github_url ?? ""}
            onChange={(e) => onUpdate({ github_url: e.target.value })}
            placeholder="https://github.com/username/repo"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`project-demo-${project.id}`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Live Demo URL
          </label>
          <input
            id={`project-demo-${project.id}`}
            type="url"
            value={project.demo_url ?? ""}
            onChange={(e) => onUpdate({ demo_url: e.target.value })}
            placeholder="https://my-project.vercel.app"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`project-desc-${project.id}`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id={`project-desc-${project.id}`}
            rows={3}
            value={project.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
            placeholder="Describe key features, architecture, and measurable impact..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <ProjectAiRewriter
            title={project.title}
            role={project.role}
            techStack={project.tech_stack}
            description={project.description}
            onApply={(nextDescription) =>
              onUpdate({ description: nextDescription })
            }
          />
        </div>

        <div className="sm:col-span-2">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Screenshots ({screenshots.length}/{MAX_SCREENSHOTS})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <ImageUploader
                userId={userId}
                folder="projects"
                buttonLabel="Upload Screenshot"
                helperText=""
                disabled={screenshots.length >= MAX_SCREENSHOTS}
                onUpload={handleUploadedScreenshot}
              />
              <button
                type="button"
                disabled={screenshots.length >= MAX_SCREENSHOTS}
                onClick={handleAddScreenshot}
                className="text-xs font-medium text-slate-700 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                + Add Screenshot URL
              </button>
            </div>
          </div>

          {screenshots.length > 0 && (
            <div className="space-y-2">
              {screenshots.map((url, shotIdx) => (
                <div key={shotIdx} className="flex items-center gap-2">
                  {url && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={url}
                      alt={`Project ${index + 1} screenshot ${shotIdx + 1}`}
                      className="h-9 w-12 shrink-0 rounded border border-slate-200 object-cover"
                    />
                  )}
                  <input
                    type="url"
                    value={url}
                    onChange={(e) =>
                      handleScreenshotChange(shotIdx, e.target.value)
                    }
                    placeholder="https://example.com/screenshot.png"
                    aria-label={`Screenshot URL ${shotIdx + 1}`}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveScreenshot(shotIdx)}
                    aria-label={`Remove screenshot ${shotIdx + 1}`}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Editable list of portfolio/CV projects with GitHub/demo links and up to 3 screenshot URLs.
 */
export function ProjectSection({
  userId,
  projects,
  onChange,
}: ProjectSectionProps) {
  function handleAddProject() {
    onChange([...projects, createEmptyProject()]);
  }

  function handleRemoveProject(id: string) {
    onChange(projects.filter((project) => project.id !== id));
  }

  function updateProject(id: string, patch: Partial<ProjectItem>) {
    onChange(
      projects.map((project) =>
        project.id === id ? { ...project, ...patch } : project
      )
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Projects</h2>
          <p className="text-sm text-slate-600">
            Showcase software engineering projects, tech stack, repository
            links, and up to 3 screenshot URLs.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddProject}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No projects added yet. Click &ldquo;Add Project&rdquo; to highlight
          your work.
        </p>
      ) : (
        <div className="space-y-6">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              userId={userId}
              project={project}
              index={index}
              onUpdate={(patch) => updateProject(project.id, patch)}
              onRemove={() => handleRemoveProject(project.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
