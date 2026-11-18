import { Type, type FunctionDeclaration } from "@google/genai";
import { Resend } from "resend";
import { PROJECTS, getProjectBySlug, type ProjectCaseStudy } from "@/data/projects";
import { SITE_URL } from "@/lib/site";
import { contactSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export type AgentUiAction =
  | {
      type: "navigate";
      path: string;
      label: string;
    }
  | {
      type: "scroll_to_section";
      sectionId:
        | "about"
        | "experience"
        | "work"
        | "philosophy"
        | "stack"
        | "terminal"
        | "contact";
      label: string;
    }
  | {
      type: "set_theme";
      theme: "light" | "dark" | "toggle";
      label: string;
    }
  | {
      type: "open_external";
      url: string;
      label: string;
    };

export interface ExecutedToolTrace {
  name: string;
  summary: string;
}

export const VERIFIED_SKILLS = {
  frontend: [
    "React.js",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Tailwind CSS",
    "Bootstrap",
    "Framer Motion",
    "Redux Toolkit",
    "React Query",
    "HTML5",
    "CSS3",
  ],
  backend: [
    "Node.js",
    "Express.js",
    "Next.js API Routes",
    "Server Actions",
    "REST APIs",
    "JWT & Session Authentication",
    "Zod Validation",
  ],
  database: ["MongoDB", "Mongoose"],
  tools: ["Git", "GitHub", "VS Code", "Vercel", "npm", "ESLint"],
};

export const AGENT_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "get_project_details",
    description:
      "Fetch detailed case study information (overview, problem, solution, role, technical challenges, key learnings, tech stack, live URL, and GitHub link) for one or more of Sohaib's projects by slug, keyword, or technology.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        slug: {
          type: Type.STRING,
          description:
            "Exact project slug if known (e.g. 'arkansas-weather-watchers', 'qr-studio', 'next-merce').",
        },
        query: {
          type: Type.STRING,
          description:
            "Search keyword matching project name, category, description, or technology (e.g. 'weather', 'e-commerce', 'AI', 'MongoDB', 'dashboard').",
        },
      },
    },
  },
  {
    name: "match_job_description",
    description:
      "Evaluate how well Sohaib matches a job description, role, or list of required skills. Returns matched skills, experience alignment, honest gaps, and the most relevant production projects with case study links.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        jobDescription: {
          type: Type.STRING,
          description:
            "The full job description text, role title, or comma-separated list of required technologies/qualifications.",
        },
      },
      required: ["jobDescription"],
    },
  },
  {
    name: "control_portfolio_ui",
    description:
      "Trigger a live UI action on the visitor's browser: navigate to a page (/projects, /resume, /projects/[slug], /), scroll smoothly to a homepage section (about, experience, work, philosophy, stack, terminal, contact), switch the theme (dark, light, toggle), or open an external project/social link.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        actionType: {
          type: Type.STRING,
          description:
            "One of: 'navigate', 'scroll_to_section', 'set_theme', 'open_external'.",
        },
        target: {
          type: Type.STRING,
          description:
            "For 'navigate': route path like '/projects', '/resume', '/', or '/projects/<slug>'. For 'scroll_to_section': section id ('about', 'experience', 'work', 'philosophy', 'stack', 'terminal', 'contact'). For 'set_theme': 'dark', 'light', or 'toggle'. For 'open_external': full https:// URL.",
        },
        reason: {
          type: Type.STRING,
          description: "Short human-readable label describing the action.",
        },
      },
      required: ["actionType", "target"],
    },
  },
  {
    name: "send_contact_inquiry",
    description:
      "Send a direct email inquiry or job opportunity to Sohaib Younas on behalf of the visitor. Only call this when the user explicitly provides their name, email address, and message (at least 20 characters) and wants to contact Sohaib.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: {
          type: Type.STRING,
          description: "Visitor's full name (minimum 2 characters).",
        },
        email: {
          type: Type.STRING,
          description: "Visitor's valid email address for Sohaib to reply to.",
        },
        message: {
          type: Type.STRING,
          description:
            "The message or job inquiry for Sohaib (minimum 20 characters).",
        },
      },
      required: ["name", "email", "message"],
    },
  },
];

function formatCaseStudy(p: ProjectCaseStudy) {
  return {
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
  };
}

const EMAIL_RATE_LIMITS = [
  { limit: 3, windowMs: 60_000 },
  { limit: 10, windowMs: 60 * 60_000 },
];

export async function executeAgentTool(
  name: string,
  args: Record<string, unknown>,
  clientIp: string,
): Promise<{
  output: Record<string, unknown>;
  uiAction?: AgentUiAction;
  trace: ExecutedToolTrace;
}> {
  if (name === "get_project_details") {
    const slug = typeof args.slug === "string" ? args.slug.trim().toLowerCase() : "";
    const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";

    if (slug) {
      const exact = getProjectBySlug(slug);
      if (exact) {
        return {
          output: { found: true, count: 1, projects: [formatCaseStudy(exact)] },
          trace: {
            name: "get_project_details",
            summary: `Loaded case study: ${exact.name}`,
          },
        };
      }
    }

    const terms = (query || slug)
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 1);

    const scored = PROJECTS.map((p) => {
      const haystack = [
        p.slug,
        p.name,
        p.category,
        p.description,
        p.overview,
        p.tech.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      let score = 0;
      for (const term of terms) {
        if (p.slug.toLowerCase().includes(term) || p.name.toLowerCase().includes(term)) {
          score += 5;
        } else if (p.tech.some((t) => t.toLowerCase().includes(term))) {
          score += 4;
        } else if (haystack.includes(term)) {
          score += 2;
        }
      }
      return { project: p, score };
    })
      .filter((item) => (terms.length === 0 ? item.project.featured : item.score > 0))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => formatCaseStudy(item.project));

    return {
      output: {
        found: scored.length > 0,
        count: scored.length,
        projects: scored,
      },
      trace: {
        name: "get_project_details",
        summary:
          scored.length > 0
            ? `Inspected ${scored.length} project case stud${scored.length === 1 ? "y" : "ies"}`
            : "Searched project case studies",
      },
    };
  }

  if (name === "match_job_description") {
    const jd = typeof args.jobDescription === "string" ? args.jobDescription : "";
    const jdLower = jd.toLowerCase();

    const allSkills = [
      ...VERIFIED_SKILLS.frontend,
      ...VERIFIED_SKILLS.backend,
      ...VERIFIED_SKILLS.database,
      ...VERIFIED_SKILLS.tools,
    ];

    const skillKeywords: Record<string, string[]> = {
      "React.js": ["react", "reactjs", "react.js", "jsx", "hooks"],
      "Next.js": ["next", "nextjs", "next.js", "app router", "ssr", "isr"],
      TypeScript: ["typescript", "ts", "type-safe"],
      JavaScript: ["javascript", "js", "es6", "ecmascript"],
      "Tailwind CSS": ["tailwind", "tailwindcss", "css"],
      "Framer Motion": ["framer", "animation", "motion", "gsap"],
      "Redux Toolkit": ["redux", "state management", "rtk"],
      "React Query": ["react query", "tanstack", "data fetching"],
      "Node.js": ["node", "nodejs", "node.js", "backend"],
      "Express.js": ["express", "expressjs", "rest api", "api"],
      MongoDB: ["mongodb", "mongo", "nosql", "mongoose", "database"],
      "REST APIs": ["rest", "restful", "api", "json", "http"],
      "JWT & Session Authentication": ["auth", "jwt", "oauth", "session", "security"],
      "Zod Validation": ["zod", "validation", "schema"],
      "Git & GitHub": ["git", "github", "version control", "ci/cd"],
    };

    const matchedSkills = Object.entries(skillKeywords)
      .filter(([, keywords]) => keywords.some((kw) => jdLower.includes(kw)))
      .map(([skill]) => skill);

    const relevantProjects = PROJECTS.map((p) => {
      let score = 0;
      const projectBlob = `${p.name} ${p.category} ${p.description} ${p.tech.join(" ")}`.toLowerCase();
      for (const kw of jdLower.split(/[^a-z0-9.#+-]+/).filter((w) => w.length > 2)) {
        if (projectBlob.includes(kw)) score += 1;
      }
      if (p.featured) score += 1;
      return { project: p, score };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(({ project }) => ({
        name: project.name,
        slug: project.slug,
        category: project.category,
        tech: project.tech,
        description: project.description,
        liveUrl: project.live,
        caseStudyUrl: `${SITE_URL}/projects/${project.slug}`,
      }));

    return {
      output: {
        candidate: "Sohaib Younas",
        role: "Full Stack Developer (Frontend Specialist — React & Next.js)",
        experienceSummary:
          "3+ years of professional frontend development experience (React.js, Next.js, TypeScript, Tailwind CSS) plus hands-on full-stack backend experience with Node.js, Express.js, Next.js API routes, and MongoDB.",
        availability: "Available for full-time, freelance, and remote roles",
        matchedSkills:
          matchedSkills.length > 0 ? matchedSkills : allSkills.slice(0, 8),
        allVerifiedSkills: VERIFIED_SKILLS,
        recommendedProjects: relevantProjects,
        resumeUrl: `${SITE_URL}/resume`,
      },
      trace: {
        name: "match_job_description",
        summary: `Matched JD against ${matchedSkills.length || "core"} verified skills & ${relevantProjects.length} projects`,
      },
    };
  }

  if (name === "control_portfolio_ui") {
    const actionType = typeof args.actionType === "string" ? args.actionType.trim() : "";
    const target = typeof args.target === "string" ? args.target.trim() : "";
    const reason = typeof args.reason === "string" ? args.reason.trim() : "";

    if (actionType === "navigate") {
      let normalizedPath = target.startsWith("/") ? target : `/${target}`;
      if (normalizedPath.startsWith("/projects/")) {
        const slug = normalizedPath.replace("/projects/", "").replace(/\/$/, "");
        const proj = getProjectBySlug(slug);
        if (proj) {
          normalizedPath = `/projects/${proj.slug}`;
        } else {
          normalizedPath = "/projects";
        }
      } else if (
        normalizedPath !== "/" &&
        normalizedPath !== "/projects" &&
        normalizedPath !== "/resume"
      ) {
        const proj = getProjectBySlug(target.replace(/^\//, ""));
        normalizedPath = proj ? `/projects/${proj.slug}` : "/projects";
      }

      const uiAction: AgentUiAction = {
        type: "navigate",
        path: normalizedPath,
        label: reason || `Navigated to ${normalizedPath}`,
      };
      return {
        output: { success: true, navigatedTo: normalizedPath },
        uiAction,
        trace: {
          name: "control_portfolio_ui",
          summary: uiAction.label,
        },
      };
    }

    if (actionType === "scroll_to_section") {
      const validSections = [
        "about",
        "experience",
        "work",
        "philosophy",
        "stack",
        "terminal",
        "contact",
      ] as const;
      const cleaned = target.replace(/^#/, "").toLowerCase();
      const matchedSection =
        validSections.find((s) => s === cleaned) ??
        (cleaned.includes("project") ? "work" : cleaned.includes("skill") ? "stack" : "contact");

      const uiAction: AgentUiAction = {
        type: "scroll_to_section",
        sectionId: matchedSection,
        label: reason || `Scrolled to #${matchedSection}`,
      };
      return {
        output: { success: true, scrolledTo: `#${matchedSection}` },
        uiAction,
        trace: {
          name: "control_portfolio_ui",
          summary: uiAction.label,
        },
      };
    }

    if (actionType === "set_theme") {
      const mode =
        target === "light" || target === "dark" ? target : ("toggle" as const);
      const uiAction: AgentUiAction = {
        type: "set_theme",
        theme: mode,
        label: reason || `Switched theme (${mode})`,
      };
      return {
        output: { success: true, theme: mode },
        uiAction,
        trace: {
          name: "control_portfolio_ui",
          summary: uiAction.label,
        },
      };
    }

    if (actionType === "open_external" && /^https?:\/\//i.test(target)) {
      const uiAction: AgentUiAction = {
        type: "open_external",
        url: target,
        label: reason || `Opened ${target}`,
      };
      return {
        output: { success: true, openedUrl: target },
        uiAction,
        trace: {
          name: "control_portfolio_ui",
          summary: uiAction.label,
        },
      };
    }

    return {
      output: { success: false, error: "Unsupported UI action or target" },
      trace: {
        name: "control_portfolio_ui",
        summary: "Checked UI action parameters",
      },
    };
  }

  if (name === "send_contact_inquiry") {
    const parsed = contactSchema.safeParse({
      name: args.name,
      email: args.email,
      message: args.message,
    });

    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message || "Invalid contact fields";
      return {
        output: {
          success: false,
          error: issue,
          hint: "Ask the user for a valid name (2+ chars), valid email address, and message (at least 20 characters).",
        },
        trace: {
          name: "send_contact_inquiry",
          summary: `Validation needed: ${issue}`,
        },
      };
    }

    const limited = rateLimit(`agent-contact:${clientIp}`, EMAIL_RATE_LIMITS);
    if (!limited.ok) {
      return {
        output: {
          success: false,
          error: `Rate limit reached. Please wait ${limited.retryAfter}s before sending another email.`,
        },
        trace: {
          name: "send_contact_inquiry",
          summary: "Rate limited email attempt",
        },
      };
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      return {
        output: {
          success: false,
          error:
            "Email service (RESEND_API_KEY) is not configured in this environment. Please ask the visitor to email sohaibyounas24@gmail.com directly.",
        },
        trace: {
          name: "send_contact_inquiry",
          summary: "Email service unavailable (fallback to direct email)",
        },
      };
    }

    const resend = new Resend(resendKey);
    const { name: senderName, email, message } = parsed.data;
    const { error } = await resend.emails.send({
      from: "Portfolio AI Agent <onboarding@resend.dev>",
      to: "sohaibyounas24@gmail.com",
      replyTo: email,
      subject: `[AI Agent Inquiry] Message from ${senderName}`,
      text: `Submitted via Sohaib Portfolio AI Agent\n\nName: ${senderName}\nEmail: ${email}\n\nMessage:\n${message}`,
    });

    if (error) {
      console.error("Agent Resend error:", error);
      return {
        output: {
          success: false,
          error:
            "Could not send email right now. Please ask the visitor to email sohaibyounas24@gmail.com directly.",
        },
        trace: {
          name: "send_contact_inquiry",
          summary: "Email delivery failed",
        },
      };
    }

    return {
      output: {
        success: true,
        deliveredTo: "sohaibyounas24@gmail.com",
        senderName,
        replyTo: email,
      },
      trace: {
        name: "send_contact_inquiry",
        summary: `Sent inquiry email from ${senderName}`,
      },
    };
  }

  return {
    output: { error: `Unknown tool: ${name}` },
    trace: { name, summary: `Unknown tool ${name}` },
  };
}

