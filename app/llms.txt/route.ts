import { PROJECTS } from "@/data/projects";
import { EXPERIENCES } from "@/data/experience";
import { SITE_URL } from "@/lib/site";
import { VERIFIED_SKILLS } from "@/lib/agent-tools";

export const dynamic = "force-static";

export async function GET() {
  const experienceEntries = EXPERIENCES.map(
    (exp, idx) =>
      `${idx + 1}. **${exp.role} — ${exp.company}** (${exp.duration}, ${exp.type}, ${exp.location})
   - ${exp.description}`,
  ).join("\n");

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

  const markdown = `# Sohaib Younas — Frontend Developer Portfolio

> Frontend Developer with 3+ years of professional experience building fast, accessible web applications with React.js, Next.js, TypeScript, and Tailwind CSS. Based in Pakistan. Available for full-time, freelance, and remote opportunities.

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
- **Core**: ${VERIFIED_SKILLS.core.join(", ")}
- **Styling & Motion**: ${VERIFIED_SKILLS.stylingAndMotion.join(", ")}
- **State & Data**: ${VERIFIED_SKILLS.stateAndData.join(", ")}
- **Tools & Workflow**: ${VERIFIED_SKILLS.tools.join(", ")}

## Professional Experience
${experienceEntries}

## Production Projects (${PROJECTS.length})

${projectEntries}
`;

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

