import { NextResponse } from "next/server";
import { PROJECTS } from "@/data/projects";
import { SITE_URL } from "@/lib/site";
import { VERIFIED_SKILLS } from "@/lib/agent-tools";

export const dynamic = "force-static";

export async function GET() {
  return NextResponse.json({
    schemaVersion: "1.0",
    candidate: {
      name: "Sohaib Younas",
      role: "Frontend Developer",
      location: "Pakistan",
      availability: "Open to full-time, freelance, and remote opportunities",
      experienceSummary:
        "3+ years of professional frontend experience building responsive, production-grade web applications with React.js, Next.js, TypeScript, and Tailwind CSS.",
      contact: {
        email: "sohaibyounas24@gmail.com",
        github: "https://github.com/sohaibyounas",
        linkedin: "https://www.linkedin.com/in/sohaibyounas/",
        portfolio: SITE_URL,
        resume: `${SITE_URL}/resume`,
      },
    },
    skills: VERIFIED_SKILLS,
    experience: [
      {
        role: "React Developer",
        company: "Drudots Technologies",
        duration: "2025 — Present",
        type: "Full-time",
        current: true,
      },
      {
        role: "Frontend Developer",
        company: "Freelance",
        duration: "2022 — 2024",
        type: "Full-time",
        current: false,
      },
    ],
    agentEndpoints: {
      chat: `${SITE_URL}/api/chat`,
      llmsTxt: `${SITE_URL}/llms.txt`,
      profileJson: `${SITE_URL}/api/agent/profile`,
    },
    projects: PROJECTS.map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      featured: Boolean(p.featured),
      description: p.description,
      tech: p.tech,
      liveUrl: p.live,
      githubUrl: p.github ?? null,
      caseStudyUrl: `${SITE_URL}/projects/${p.slug}`,
      overview: p.overview,
      problem: p.problem,
      solution: p.solution,
      role: p.role,
      challenges: p.challenges,
      learnings: p.learnings,
    })),
  });
}

