"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Send, X, Loader2, Sparkles, Wrench } from "lucide-react";
import { smoothScrollTo } from "@/lib/utils";
import type { AgentUiAction, ExecutedToolTrace } from "@/lib/agent-tools";

interface Message {
  role: "user" | "assistant";
  content: string;
  toolTraces?: ExecutedToolTrace[];
}

const QUICK_AGENT_PROMPTS = [
  {
    label: "Match my Job Description",
    prompt:
      "We are hiring a Frontend React & Next.js Developer with TypeScript, Tailwind CSS, and REST API integration experience. Check how well Sohaib matches this role.",
  },
  {
    label: "Deep-dive a Case Study",
    prompt:
      "Inspect the Arkansas Weather Watchers case study and tell me the technical challenges and architecture.",
  },
  {
    label: "Open Resume",
    prompt: "Navigate to Sohaib's resume page.",
  },
  {
    label: "Toggle Theme",
    prompt: "Toggle the portfolio theme for me.",
  },
];

function renderMarkdown(text: string): React.ReactNode[] {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let key = 0;

  const parseInline = (line: string): React.ReactNode[] => {
    const parts = line.split(
      /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g,
    );
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-foreground">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={i}
            className="rounded bg-background border border-border px-1 py-0.5 font-mono text-[10px] text-accent"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        return (
          <a
            key={i}
            href={m[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent font-medium underline underline-offset-2 hover:opacity-80"
          >
            {m[1]}
          </a>
        );
      }
      return part;
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "") {
      elements.push(<div key={key++} className="h-1.5" />);
      continue;
    }
    if (/^#{1,6}\s+/.test(line)) {
      elements.push(
        <p key={key++} className="mt-1 font-semibold text-foreground">
          {parseInline(line.replace(/^#{1,6}\s+/, ""))}
        </p>,
      );
      continue;
    }
    if (/^[\*\-]\s+/.test(line)) {
      elements.push(
        <div key={key++} className="flex items-start gap-1.5 my-0.5">
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
          <span>{parseInline(line.replace(/^[\*\-]\s+/, ""))}</span>
        </div>,
      );
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const num = line.match(/^(\d+)\./)?.[1];
      elements.push(
        <div key={key++} className="flex items-start gap-1.5 my-0.5">
          <span className="shrink-0 font-mono text-[10px] text-accent font-semibold">
            {num}.
          </span>
          <span>{parseInline(line.replace(/^\d+\.\s+/, ""))}</span>
        </div>,
      );
      continue;
    }
    elements.push(
      <p key={key++} className="leading-relaxed">
        {parseInline(line)}
      </p>,
    );
  }
  return elements;
}

export default function PortfolioChatbot() {
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm Sohaib's **Autonomous Portfolio Agent**. I can inspect deep project case studies, match your Job Description, navigate pages/sections for you, toggle themes, or send an inquiry email directly to Sohaib.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const runUiActions = React.useCallback(
    (actions?: AgentUiAction[]) => {
      if (!Array.isArray(actions) || actions.length === 0) return;

      for (const action of actions) {
        if (action.type === "navigate") {
          router.push(action.path);
        } else if (action.type === "scroll_to_section") {
          if (pathname === "/") {
            smoothScrollTo(`#${action.sectionId}`);
          } else {
            router.push(`/#${action.sectionId}`);
          }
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
    },
    [pathname, resolvedTheme, router, setTheme],
  );

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendPrompt = React.useCallback(
    async (promptText: string) => {
      const text = promptText.trim();
      if (!text || loading) return;

      const newMsgs: Message[] = [...messages, { role: "user", content: text }];
      setMessages(newMsgs);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: newMsgs.map(({ role, content }) => ({ role, content })),
          }),
        });
        const data = await res.json();
        if (res.status === 429) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: data.error },
          ]);
          return;
        }
        if (!res.ok) throw new Error(data.error || "Server error");

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply || "No response generated.",
            toolTraces: Array.isArray(data.toolTraces)
              ? data.toolTraces
              : undefined,
          },
        ]);

        if (Array.isArray(data.actions) && data.actions.length > 0) {
          runUiActions(data.actions);
        }
      } catch (err: any) {
        console.error("Chatbot request failed:", err);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            // Show the real server error while developing; keep it friendly in production.
            content:
              process.env.NODE_ENV === "development"
                ? `Error: ${err?.message || err}`
                : "Sorry, unable to answer right now. Please try again!",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, messages, runUiActions],
  );

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await sendPrompt(input);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs sm:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      <div className="fixed z-50 font-sans bottom-0 right-0 left-0 sm:bottom-5 sm:right-5 sm:left-auto">
        {!isOpen && (
          <div className="pointer-events-none flex justify-end p-4 pb-10 sm:p-0 sm:pb-8">
            {/* extra bottom padding leaves room for the button's reflection */}
            <button
              onClick={() => setIsOpen(true)}
              className="chat-launcher pointer-events-auto"
              aria-label="Open AI Agent"
            >
              <span
                aria-hidden
                className="chat-launcher__wave chat-launcher__wave--back"
              />
              <span aria-hidden className="chat-launcher__wave" />
              <Image
                src="/icon.svg"
                alt=""
                width={20}
                height={20}
                className="shrink-0 rounded-md"
              />
              <span className="chat-launcher__label">
                <span>Sohaib.dev</span>
                <span aria-hidden>AI Agent</span>
              </span>
            </button>
          </div>
        )}
        {isOpen && (
          <div className="flex flex-col overflow-hidden border border-border bg-card text-card-foreground shadow-2xl w-full rounded-t-2xl h-[85svh] sm:w-[400px] sm:rounded-2xl sm:h-[540px]">
            <div className="flex items-center justify-between border-b border-border bg-muted/60 backdrop-blur-md px-4 py-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-foreground tracking-wide">
                    Sohaib Portfolio Agent
                  </span>
                  <span className="rounded-full border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[9px] text-accent">
                    TOOLS ON
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                aria-label="Close AI Agent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={
                    "flex gap-2 " +
                    (m.role === "user" ? "justify-end" : "justify-start")
                  }
                >
                  {m.role === "assistant" && (
                    <Image
                      src="/icon.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="h-6 w-6 shrink-0 rounded-md mt-0.5"
                    />
                  )}
                  <div className="max-w-[84%] space-y-1.5">
                    {m.role === "assistant" &&
                      m.toolTraces &&
                      m.toolTraces.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {m.toolTraces.map((trace, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 rounded-md border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[10px] text-accent"
                            >
                              <Wrench className="h-2.5 w-2.5 shrink-0" />
                              {trace.summary}
                            </span>
                          ))}
                        </div>
                      )}
                    <div
                      className={
                        "rounded-xl px-3 py-2 text-xs leading-relaxed " +
                        (m.role === "user"
                          ? "bg-accent text-accent-foreground font-medium"
                          : "bg-muted text-foreground border border-border")
                      }
                    >
                      {m.role === "assistant" ? (
                        <div className="space-y-0.5">
                          {renderMarkdown(m.content)}
                        </div>
                      ) : (
                        <p>{m.content}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {messages.length === 1 && !loading && (
                <div className="pt-1 space-y-1.5">
                  <p className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground px-1">
                    <Sparkles className="h-3 w-3 text-accent" />
                    Try an agent action:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_AGENT_PROMPTS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => sendPrompt(item.prompt)}
                        className="rounded-lg border border-border bg-background/80 px-2.5 py-1.5 text-left text-[11px] text-foreground hover:border-accent/50 hover:text-accent transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                  <span>Agent reasoning &amp; running tools...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <form
              onSubmit={handleSend}
              className="border-t border-border bg-muted/30 backdrop-blur-xs p-3 flex gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything, paste a JD, or command the UI..."
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-accent"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="rounded-lg bg-accent px-3 py-2 text-accent-foreground hover:bg-accent/90 disabled:opacity-40 transition-colors font-medium cursor-pointer"
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
