"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { SectionReveal } from "@/components/section-reveal";
import { PROJECTS, getProjectBySlug } from "@/data/projects";
import { smoothScrollTo } from "@/lib/utils";
import type { AgentUiAction, ExecutedToolTrace } from "@/lib/agent-tools";

// Built from the project data so the listing never goes stale
const PROJECT_LINES = PROJECTS.map((p) => ({
  text: `drwxr  ${(p.slug + "/").padEnd(27)}→ ${p.category}`,
  type: "info" as const,
}));

type LineType = "cmd" | "success" | "info" | "muted" | "accent";

interface TerminalLine {
  text: string;
  type: LineType;
}

type TabId = "who am i" | "skills" | "projects" | "contact";

const TABS: { id: TabId; label: string }[] = [
  { id: "who am i", label: "who am i" },
  { id: "skills", label: "skills" },
  { id: "projects", label: "projects" },
  { id: "contact", label: "contact" },
];

const TAB_CONTENT: Record<TabId, { lines: TerminalLine[] }> = {
  "who am i": {
    lines: [
      { text: "$ who am i", type: "cmd" },
      { text: "", type: "muted" },
      { text: "sohaib younas", type: "accent" },
      { text: "role       → Frontend Developer", type: "info" },
      { text: "location   → Pakistan", type: "info" },
      { text: "experience → 3+ yrs production frontend", type: "info" },
      {
        text: "stack      → React · Next.js · TypeScript · Tailwind",
        type: "info",
      },
      { text: "status     → Available for opportunities", type: "success" },
      { text: "", type: "muted" },
      { text: "✓ open to full-time · freelance · remote", type: "success" },
    ],
  },
  skills: {
    lines: [
      { text: "$ skills --list", type: "cmd" },
      { text: "", type: "muted" },
      { text: "core/", type: "accent" },
      { text: "  ├── react.js           ████████████ expert", type: "info" },
      { text: "  ├── next.js            ████████████ expert", type: "info" },
      { text: "  ├── typescript         ████████████ expert", type: "info" },
      { text: "  ├── javascript-es6     ████████████ expert", type: "info" },
      { text: "  └── html5-css3         ████████████ expert", type: "info" },
      { text: "", type: "muted" },
      { text: "styling & motion/", type: "accent" },
      { text: "  ├── tailwind-css       ████████████ expert", type: "info" },
      { text: "  ├── framer-motion      ████████████ expert", type: "info" },
      { text: "  ├── material-ui        ██████████░░ advanced", type: "info" },
      { text: "  └── gsap               ██████████░░ advanced", type: "info" },
      { text: "", type: "muted" },
      { text: "state & apis/", type: "accent" },
      { text: "  ├── react-query        ████████████ expert", type: "info" },
      { text: "  ├── redux-toolkit      ████████████ expert", type: "info" },
      { text: "  ├── rest-apis / axios  ████████████ expert", type: "info" },
      { text: "  └── react-hook-form    ████████████ expert", type: "info" },
      { text: "", type: "muted" },
      { text: "✓ all skills verified from production work", type: "success" },
    ],
  },
  projects: {
    lines: [
      { text: "$ ls ./projects", type: "cmd" },
      { text: "", type: "muted" },
      { text: `total ${PROJECTS.length} projects`, type: "info" },
      { text: "", type: "muted" },
      ...PROJECT_LINES,
      { text: "", type: "muted" },
      { text: "$ cat next-merce/README.md", type: "cmd" },
      {
        text: "Production web apps · responsive UI · REST API integration · live deployments",
        type: "info",
      },
      { text: "", type: "muted" },
      {
        text: `✓ ${PROJECTS.length} projects · all production-deployed`,
        type: "success",
      },
    ],
  },
  contact: {
    lines: [
      { text: "$ contact --reach-out", type: "cmd" },
      { text: "", type: "muted" },
      { text: "initiating connection...", type: "info" },
      { text: "", type: "muted" },
      { text: "email     → sohaibyounas24@gmail.com", type: "info" },
      { text: "linkedin  → linkedin.com/in/sohaibyounas", type: "info" },
      { text: "github    → github.com/sohaibyounas", type: "info" },
      { text: "", type: "muted" },
      { text: "response_time → < 24 hours", type: "accent" },
      { text: "availability  → open to work", type: "success" },
      { text: "", type: "muted" },
      {
        text: "✓ best way: scroll down and use the contact form",
        type: "success",
      },
    ],
  },
};

const TYPE_COLORS: Record<string, string> = {
  cmd: "text-accent font-semibold",
  success: "text-emerald-700 dark:text-palette-mint",
  info: "text-foreground/80",
  muted: "text-muted-foreground",
  accent: "text-accent",
};

function TypewriterLines({ lines }: { lines: TerminalLine[] }) {
  const [prevLines, setPrevLines] = React.useState(lines);
  const [visibleCount, setVisibleCount] = React.useState(0);

  if (prevLines !== lines) {
    setPrevLines(lines);
    setVisibleCount(0);
  }

  React.useEffect(() => {
    let i = 0;

    const timer = setInterval(() => {
      i++;
      setVisibleCount(i);

      if (i >= lines.length) clearInterval(timer);
    }, 60);
    return () => clearInterval(timer);
  }, [lines]);

  return (
    <div className="space-y-0.5">
      {lines.slice(0, visibleCount).map((line, i) => (
        <motion.div
          key={`${i}-${line.text}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
          className={`font-mono text-[11px] leading-5 sm:text-xs sm:leading-6 md:text-sm md:leading-5 whitespace-pre-wrap wrap-break-word ${TYPE_COLORS[line.type] ?? "text-foreground"}`}
        >
          {line.text || "\u00A0"}
        </motion.div>
      ))}
      {visibleCount < lines.length && (
        <span className="inline-block h-3.5 w-1.5 sm:h-4 sm:w-2 bg-accent terminal-cursor" />
      )}
    </div>
  );
}

export function Terminal() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = React.useState<TabId>("who am i");
  const [customLines, setCustomLines] = React.useState<TerminalLine[] | null>(
    null,
  );
  const [commandInput, setCommandInput] = React.useState("");
  const [agentBusy, setAgentBusy] = React.useState(false);

  const switchTab = (id: TabId) => {
    setCustomLines(null);
    setActiveTab(id);
  };

  const executeUiActions = (actions?: AgentUiAction[]) => {
    if (!Array.isArray(actions)) return;
    for (const action of actions) {
      if (action.type === "navigate") {
        router.push(action.path);
      } else if (action.type === "scroll_to_section") {
        smoothScrollTo(`#${action.sectionId}`);
      } else if (action.type === "set_theme") {
        if (action.theme === "toggle") {
          setTheme(resolvedTheme === "dark" ? "light" : "dark");
        } else {
          setTheme(action.theme);
        }
      } else if (action.type === "open_external") {
        window.open(action.url, "_blank", "noopener,noreferrer");
      }
    }
  };

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = commandInput.trim();
    if (!raw || agentBusy) return;
    setCommandInput("");

    const lower = raw.toLowerCase();

    if (lower === "clear" || lower === "cls") {
      setCustomLines(null);
      return;
    }

    if (lower === "help" || lower === "--help") {
      setCustomLines([
        { text: `$ ${raw}`, type: "cmd" },
        { text: "", type: "muted" },
        { text: "Built-in CLI & AI Agent commands:", type: "accent" },
        {
          text: "  whoami | skills | projects | contact  → Show profile sections",
          type: "info",
        },
        {
          text: "  cat <slug>                            → Inspect project case study",
          type: "info",
        },
        {
          text: "  open <slug> | resume                  → Open case study or resume page",
          type: "info",
        },
        {
          text: "  theme dark | light | toggle           → Switch portfolio theme",
          type: "info",
        },
        {
          text: "  <any natural language prompt>         → Ask Sohaib's Autonomous AI Agent",
          type: "success",
        },
      ]);
      return;
    }

    if (lower === "whoami" || lower === "who am i") {
      switchTab("who am i");
      return;
    }
    if (lower === "skills" || lower === "skills --list") {
      switchTab("skills");
      return;
    }
    if (lower === "projects" || lower === "ls" || lower === "ls ./projects") {
      switchTab("projects");
      return;
    }
    if (lower === "contact") {
      switchTab("contact");
      return;
    }
    if (lower === "resume") {
      setCustomLines([
        { text: `$ ${raw}`, type: "cmd" },
        { text: "✓ Opening /resume ...", type: "success" },
      ]);
      router.push("/resume");
      return;
    }
    if (lower.startsWith("theme ")) {
      const arg = lower.replace("theme ", "").trim();
      const next =
        arg === "dark" || arg === "light"
          ? arg
          : resolvedTheme === "dark"
            ? "light"
            : "dark";
      setTheme(next);
      setCustomLines([
        { text: `$ ${raw}`, type: "cmd" },
        { text: `✓ Switched portfolio theme to ${next}`, type: "success" },
      ]);
      return;
    }
    if (lower.startsWith("cat ")) {
      const slug = lower
        .replace("cat ", "")
        .replace(/\/readme\.md$/i, "")
        .replace(/\/$/, "")
        .trim();
      const proj = getProjectBySlug(slug);
      if (proj) {
        setCustomLines([
          { text: `$ ${raw}`, type: "cmd" },
          { text: "", type: "muted" },
          { text: `${proj.name} (${proj.category})`, type: "accent" },
          { text: `stack    → ${proj.tech.join(" · ")}`, type: "info" },
          { text: `live     → ${proj.live}`, type: "info" },
          { text: "", type: "muted" },
          { text: `problem  → ${proj.problem}`, type: "info" },
          { text: `solution → ${proj.solution}`, type: "info" },
          { text: "", type: "muted" },
          {
            text: `✓ Run "open ${proj.slug}" to view full case study`,
            type: "success",
          },
        ]);
        return;
      }
    }
    if (lower.startsWith("open ")) {
      const slug = lower.replace("open ", "").replace(/\/$/, "").trim();
      const proj = getProjectBySlug(slug);
      if (proj) {
        setCustomLines([
          { text: `$ ${raw}`, type: "cmd" },
          {
            text: `✓ Navigating to /projects/${proj.slug} ...`,
            type: "success",
          },
        ]);
        router.push(`/projects/${proj.slug}`);
        return;
      }
    }

    // Route any other input to the Autonomous AI Agent
    setAgentBusy(true);
    setCustomLines([
      { text: `$ ${raw}`, type: "cmd" },
      { text: "⚡ AI Agent reasoning & executing tools...", type: "accent" },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: raw }],
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setCustomLines([
          { text: `$ ${raw}`, type: "cmd" },
          {
            text: `✗ ${data.error || "Agent unavailable right now."}`,
            type: "muted",
          },
        ]);
        return;
      }

      const traceLines: TerminalLine[] = Array.isArray(data.toolTraces)
        ? (data.toolTraces as ExecutedToolTrace[]).map((t) => ({
            text: `✓ [tool:${t.name}] ${t.summary}`,
            type: "success" as const,
          }))
        : [];

      const replyLines: TerminalLine[] = String(data.reply || "")
        .split("\n")
        .map((line) => ({
          text: line.replace(/\*\*/g, ""),
          type: line.trim().startsWith("#")
            ? ("accent" as const)
            : ("info" as const),
        }));

      setCustomLines([
        { text: `$ ${raw}`, type: "cmd" },
        ...traceLines,
        { text: "", type: "muted" },
        ...replyLines,
      ]);

      executeUiActions(data.actions);
    } catch {
      setCustomLines([
        { text: `$ ${raw}`, type: "cmd" },
        {
          text: "✗ Could not reach AI Agent. Try again in a moment.",
          type: "muted",
        },
      ]);
    } finally {
      setAgentBusy(false);
    }
  };

  const displayedLines = customLines ?? TAB_CONTENT[activeTab].lines;

  return (
    <section
      id="terminal"
      className="border-b border-border bg-background py-16 sm:py-24 lg:py-32 scroll-mt-20 sm:scroll-mt-24"
      aria-label="Interactive terminal"
    >
      <div className="container mx-auto">
        <SectionReveal>
          <p className="mb-4 font-mono text-xs tracking-[0.2em] text-foreground uppercase">
            Terminal · AI Agent CLI
          </p>
          <h2 className="mb-8 sm:mb-12 font-display text-display-md font-bold text-foreground">
            Get to know me <br className="hidden sm:inline" />
            <span className="text-muted-foreground">in developer mode.</span>
          </h2>
        </SectionReveal>

        <SectionReveal delay={0.15}>
          <div className="overflow-hidden rounded-xl border border-border bg-card dark:bg-[#0d0d0d]">
            {/* Terminal titlebar */}
            <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5 sm:px-4 sm:py-3">
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-red-500/70" />
                <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-yellow-500/70" />
                <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-accent/70" />
              </div>
              <span className="font-mono text-[11px] sm:text-xs text-accent">
                sohaib@portfolio — agent-shell
              </span>
              <div className="w-8 sm:w-16" />
            </div>

            {/* Tab buttons */}
            <div className="flex overflow-x-auto border-b border-border custom-scrollbar pb-0.5">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => switchTab(tab.id)}
                  className={`relative shrink-0 px-3.5 sm:px-4 py-2 sm:py-2.5 font-mono text-[11px] sm:text-xs transition-colors ${
                    customLines === null && activeTab === tab.id
                      ? "text-accent"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {customLines === null && activeTab === tab.id && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute inset-0 bg-foreground/5"
                      transition={{
                        type: "spring",
                        damping: 25,
                        stiffness: 350,
                      }}
                    />
                  )}
                  <span className="relative">$ {tab.label}</span>
                </button>
              ))}
            </div>

            {/* Terminal output */}
            <div className="min-h-[250px] sm:min-h-[280px] p-3.5 sm:p-6 overflow-x-auto custom-scrollbar">
              <AnimatePresence mode="wait">
                <motion.div
                  key={customLines ? "custom-cmd" : activeTab}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <TypewriterLines lines={displayedLines} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive CLI / AI Agent command bar */}
            <form
              onSubmit={handleCommandSubmit}
              className="flex items-center gap-2 border-t border-border bg-muted/20 px-3.5 py-2.5 sm:px-6 sm:py-3"
            >
              <span className="font-mono text-xs sm:text-sm font-semibold text-accent shrink-0">
                sohaib@agent:~$
              </span>
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                disabled={agentBusy}
                placeholder='Type "help", "cat qr-studio", "open resume", or ask the AI Agent...'
                aria-label="Terminal command or AI Agent prompt"
                className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-hidden"
              />
              <button
                type="submit"
                disabled={!commandInput.trim() || agentBusy}
                className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-accent hover:border-accent/50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                {agentBusy ? "running..." : "run ↵"}
              </button>
            </form>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
