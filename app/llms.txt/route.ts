import { PROJECTS } from "@/data/projects";
import { SITE_URL } from "@/lib/site";
import { VERIFIED_SKILLS } from "@/lib/agent-tools";

export const dynamic = "force-static";

export async function GET() {
  const projectEntries = PROJECTS.map(
    (p, idx) =>
      `### ${idx + 1}. ${p.name} (${p.category})
- **Slug**: \`${p.slug}\`
- **Case Study**: ${SITE_URL}/projects/${p.slug}
- **Live Demo**: ${p.live}${p.github ? `\n- **GitHub**: ${p.github}` : ""}
- **Tech Stack**: ${p.tech.join(", ")}
- **Summary**: ${p.description}
- **Problem**: ${p.problem}
- **Solution**: ${p.solution}`,
  ).join("\n\n");

  const markdown = `# Sohaib Younas — Full Stack Developer Portfolio

> Full Stack Developer with 3+ years of professional frontend experience (React.js, Next.js, TypeScript, Tailwind CSS) and hands-on backend experience with Node.js, Express.js, and MongoDB. Based in Pakistan. Available for full-time, freelance, and remote opportunities.

## Quick Links
- Website: ${SITE_URL}
- Projects Archive: ${SITE_URL}/projects
- Resume: ${SITE_URL}/resume
- Agent JSON Profile: ${SITE_URL}/api/agent/profile
- Interactive AI Agent Endpoint: POST ${SITE_URL}/api/chat
- Contact Email: sohaibyounas24@gmail.com
- GitHub: https://github.com/sohaibyounas
- LinkedIn: https://www.linkedin.com/in/sohaibyounas/

## Verified Skills
- **Frontend**: ${VERIFIED_SKILLS.frontend.join(", ")}
- **Backend**: ${VERIFIED_SKILLS.backend.join(", ")}
- **Database**: ${VERIFIED_SKILLS.database.join(", ")}
- **Tools & Deployment**: ${VERIFIED_SKILLS.tools.join(", ")}

## Professional Experience
1. **React Developer — Drudots Technologies** (2025 — Present, Full-time)
   - Building and maintaining production-ready React applications, collaborating with design and backend teams to deliver scalable frontend solutions.
2. **Frontend Developer — Freelance** (2022 — 2024, Full-time)
   - Delivered bespoke web applications and landing pages for clients across various industries, focusing on performance and user experience.

## Production Projects (${PROJECTS.length})

${projectEntries}
`;

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

