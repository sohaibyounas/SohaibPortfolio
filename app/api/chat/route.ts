import { NextResponse } from "next/server";
import { GoogleGenAI, type Content, type Part } from "@google/genai";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { PROJECTS } from "@/data/projects";
import { EXPERIENCES } from "@/data/experience";
import { SITE_URL } from "@/lib/site";
import {
  AGENT_FUNCTION_DECLARATIONS,
  executeAgentTool,
  type AgentUiAction,
  type ExecutedToolTrace,
} from "@/lib/agent-tools";

// Per-IP limits so nobody can drain the Gemini quota
const RATE_LIMITS = [
  { limit: 8, windowMs: 60_000 },
  { limit: 40, windowMs: 60 * 60_000 },
];

// Compact project directory with slugs so the agent can call get_project_details or navigate
const PROJECT_INDEX = PROJECTS.map(
  (p, i) =>
    `${i + 1}. [slug: "${p.slug}"] ${p.name} (${p.category}) — Tech: ${p.tech.join(", ")} | Live: ${p.live}`,
).join("\n");

const EXPERIENCE_INDEX = EXPERIENCES.map(
  (exp) => `- ${exp.role} at ${exp.company} (${exp.duration}, ${exp.type}, ${exp.location})`,
).join("\n");

const SYSTEM_INSTRUCTION = `
You are the official Autonomous AI Agent for Sohaib Younas's Developer Portfolio (${SITE_URL}).
You don't just answer questions — you actively use your tools to inspect deep case studies, match job descriptions, navigate the visitor's UI, switch themes, and send direct contact emails to Sohaib.

Core Profile:
- Name: Sohaib Younas (Location: Pakistan)
- Role: Frontend Developer (3+ years of professional experience building responsive, high-performance web applications with React.js, Next.js, TypeScript, and Tailwind CSS).
- Accuracy rule: Present Sohaib accurately as a Frontend Developer specializing in React.js, Next.js, TypeScript, UI architecture, state management, and REST API integration.
- Availability: Open to full-time, freelance, and remote opportunities.

Skills:
- Core: React.js, Next.js, TypeScript, JavaScript (ES6+), HTML5, CSS3
- Styling & Motion: Tailwind CSS, Material UI, Bootstrap, Framer Motion, GSAP
- State & Data: React Query, Redux Toolkit, React Hook Form, Zod, REST APIs, Axios
- Tools & Workflow: Git, GitHub, VS Code, Vercel, npm, ESLint

Experience:
${EXPERIENCE_INDEX}
- Contact: sohaibyounas24@gmail.com | GitHub: https://github.com/sohaibyounas | LinkedIn: https://www.linkedin.com/in/sohaibyounas/

Projects Directory (${PROJECTS.length} production projects):
${PROJECT_INDEX}

Tool Usage Guidelines:
1. When asked about a specific project's architecture, challenges, problem/solution, or details, call "get_project_details" with its slug or keyword.
2. When a recruiter or visitor shares a Job Description (JD), role requirements, or asks "Is Sohaib a good fit for...", call "match_job_description".
3. When the user asks to open/show/go to a page, project case study, resume, section (about, experience, work, philosophy, stack, terminal, contact), or change the theme (dark/light), call "control_portfolio_ui" so their browser performs the action live.
4. When a user wants to send Sohaib a message, job offer, or inquiry via chat, collect their name, email, and message (at least 20 characters), then call "send_contact_inquiry". Do not invent their email or name.

Keep your responses concise, helpful, and well-structured in Markdown. Reply in the same language the user writes in (English, Roman Urdu, etc.).
`;

// GEMINI_MODEL lets you switch models from Vercel without a code change.
const CANDIDATE_MODELS = [
  process.env.GEMINI_MODEL?.trim(),
  "gemini-3.8-flash",
  "gemini-3.6-flash",
].filter((m, i, arr): m is string => !!m && arr.indexOf(m) === i);

const MAX_HISTORY = 12;
const MAX_MESSAGE_CHARS = 1500;
const MAX_TOOL_ROUNDS = 3;
// Per-model limit so one overloaded model can't hang the whole request.
const MODEL_TIMEOUT_MS = 20000;

// Auth / bad-request errors fail the same way on every model, so retrying
// just adds latency. Anything else (404, 429, 5xx, timeouts) tries the next one.
function isRetryable(err: any) {
  const status = err?.status ?? err?.code;
  return status !== 400 && status !== 401 && status !== 403;
}

export async function POST(req: Request) {
  const clientIp = getClientIp(req);
  const limited = rateLimit(`chat:${clientIp}`, RATE_LIMITS);
  if (!limited.ok) {
    return NextResponse.json(
      {
        error:
          "You're sending messages too quickly. Please wait a moment and try again.",
      },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      console.error("GEMINI_API_KEY is missing at runtime");
      return NextResponse.json(
        {
          error:
            "The AI Agent is unavailable right now. Please try again later.",
        },
        { status: 503 },
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const body = await req.json().catch(() => null);
    const messages = body?.messages;

    if (!Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    const formattedContents: Content[] = messages
      .filter(
        (m: any) =>
          (m?.role === "user" || m?.role === "assistant") &&
          typeof m.content === "string",
      )
      .slice(-MAX_HISTORY)
      .map((m: { role: string; content: string }) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content.slice(0, MAX_MESSAGE_CHARS) }],
      }));

    while (
      formattedContents.length > 0 &&
      formattedContents[0].role === "model"
    ) {
      formattedContents.shift();
    }

    if (formattedContents.length === 0) {
      return NextResponse.json(
        { error: "No user messages found" },
        { status: 400 },
      );
    }

    let reply: string | null = null;
    let lastError: any = null;
    const actions: AgentUiAction[] = [];
    const toolTraces: ExecutedToolTrace[] = [];

    for (const model of CANDIDATE_MODELS) {
      try {
        const workingContents: Content[] = [...formattedContents];
        actions.length = 0;
        toolTraces.length = 0;

        for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
          const response = await ai.models.generateContent({
            model,
            contents: workingContents,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              temperature: 0.6,
              tools: [{ functionDeclarations: AGENT_FUNCTION_DECLARATIONS }],
              httpOptions: { timeout: MODEL_TIMEOUT_MS },
            },
          });

          const functionCalls = response.functionCalls;

          if (functionCalls && functionCalls.length > 0 && round < MAX_TOOL_ROUNDS) {
            const candidateContent = response.candidates?.[0]?.content;
            if (candidateContent) {
              workingContents.push(candidateContent);
            } else {
              workingContents.push({
                role: "model",
                parts: functionCalls.map((fc) => ({ functionCall: fc })),
              });
            }

            const responseParts: Part[] = [];

            for (const fc of functionCalls) {
              const fnName = fc.name || "unknown";
              const fnArgs = (fc.args as Record<string, unknown>) || {};
              const result = await executeAgentTool(fnName, fnArgs, clientIp);

              toolTraces.push(result.trace);
              if (result.uiAction) {
                actions.push(result.uiAction);
              }

              responseParts.push({
                functionResponse: {
                  id: fc.id,
                  name: fnName,
                  response: { output: result.output },
                },
              });
            }

            workingContents.push({
              role: "user",
              parts: responseParts,
            });
            continue;
          }

          if (response.text) {
            reply = response.text;
          } else if (toolTraces.length > 0) {
            reply = `Done! Executed: ${toolTraces.map((t) => t.summary).join(" · ")}.`;
          }
          break;
        }

        if (reply) {
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${model} failed:`, err?.message || err);
        if (!isRetryable(err)) break;
      }
    }

    if (!reply) {
      throw (
        lastError || new Error("Failed to generate response from all models")
      );
    }

    return NextResponse.json({
      reply,
      actions,
      toolTraces,
    });
  } catch (error: any) {
    // Log the details server-side; never echo provider errors to visitors
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again in a moment." },
      { status: 500 },
    );
  }
}
