import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CvCleanAts } from "@/frontend/components/cv/CvCleanAts";
import { CvModernTech } from "@/frontend/components/cv/CvModernTech";
import { CvPreviewPanel } from "@/frontend/components/cv/CvPreviewPanel";
import { createEmptyProfile } from "@/shared/types/profile";

describe("CV templates", () => {
  const sample = {
    ...createEmptyProfile("u1"),
    full_name: "An Tran",
    headline: "Junior Software Engineer",
    summary: "Computer Science graduate focused on TypeScript and full-stack web apps.",
    email: "an.tran@example.com",
    phone: "+84 901 234 567",
    location: "Ho Chi Minh City, Vietnam",
    github_url: "https://github.com/antran",
    linkedin_url: "https://linkedin.com/in/antran",
    skills: ["TypeScript", "React"],
    education: [
      {
        id: "ed1",
        school: "HCMUS",
        degree: "B.S. Computer Science",
        start_date: "Sep 2021",
        end_date: "Jun 2025",
        gpa: "3.7/4.0",
      },
    ],
    experience: [
      {
        id: "ex1",
        company: "TechCorp",
        role: "SWE Intern",
        start_date: "Jun 2024",
        end_date: "Sep 2024",
        current: false,
        description: "Built REST endpoints in Node.js.",
      },
    ],
    projects: [
      {
        id: "p1",
        title: "Dev_Deck",
        tech_stack: ["Next.js"],
        description: "Built CV builder.",
        screenshots: [],
      },
    ],
  };

  it("renders English section headings and user data in both templates", () => {
    const { unmount } = render(<CvCleanAts profile={sample} />);
    expect(screen.getByText("An Tran")).toBeInTheDocument();
    expect(screen.getByText(/Summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Skills/i)).toBeInTheDocument();
    expect(screen.getByText(/Experience/i)).toBeInTheDocument();
    expect(screen.getByText(/Projects/i)).toBeInTheDocument();
    expect(screen.getByText(/Education/i)).toBeInTheDocument();
    expect(screen.getByText("HCMUS")).toBeInTheDocument();
    expect(screen.getByText("TechCorp")).toBeInTheDocument();
    unmount();

    render(<CvModernTech profile={sample} />);
    expect(screen.getByText("An Tran")).toBeInTheDocument();
    expect(screen.getByText("Dev_Deck")).toBeInTheDocument();
    expect(screen.getByText(/Summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Skills/i)).toBeInTheDocument();
    expect(screen.getByText(/Experience/i)).toBeInTheDocument();
    expect(screen.getByText(/Projects/i)).toBeInTheDocument();
    expect(screen.getByText(/Education/i)).toBeInTheDocument();
  });

  it("switches templates and triggers window.print() from CvPreviewPanel", () => {
    const onTemplateChange = vi.fn();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    render(
      <CvPreviewPanel profile={sample} onTemplateChange={onTemplateChange} />
    );

    expect(screen.getByText("An Tran")).toBeInTheDocument();

    const modernButton = screen.getByRole("button", { name: /Modern Tech/i });
    fireEvent.click(modernButton);
    expect(onTemplateChange).toHaveBeenCalledWith("modern-tech");

    const exportButton = screen.getByRole("button", { name: /Export PDF/i });
    fireEvent.click(exportButton);
    expect(printSpy).toHaveBeenCalledTimes(1);

    printSpy.mockRestore();
  });
});
