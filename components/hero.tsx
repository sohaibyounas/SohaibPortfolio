"use client";

import * as React from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import { ArrowDown, ArrowUpRight, FileText } from "lucide-react";
import { smoothScrollTo } from "@/lib/utils";
import { PROJECTS } from "@/data/projects";

// ─── Tech Flow Diagram ───
const nodes = [
  { id: "ui", label: "Design / UI", x: 160, y: 30, color: "#30afff" },
  { id: "react", label: "React.js", x: 160, y: 120, color: "#92eeff" },
  { id: "nextjs", label: "Next.js", x: 160, y: 210, color: "#ffffff" },
  { id: "ts", label: "TypeScript", x: 160, y: 300, color: "#c4f7ca" },
  { id: "motion", label: "Tailwind / Motion", x: 160, y: 390, color: "#d8ffc5" },
];

const connections = [
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  { from: 3, to: 4 },
];

function TechFlowDiagram() {
  return (
    <div className="relative flex items-center justify-center">
      <svg
        width="320"
        height="440"
        viewBox="0 0 320 440"
        className="overflow-visible"
        aria-hidden="true"
      >
        {/* Grid lines */}
        {Array.from({ length: 6 }).map((_, i) => (
          <line
            key={`v${i}`}
            x1={i * 64}
            y1={0}
            x2={i * 64}
            y2={440}
            stroke="hsl(var(--border))"
            strokeWidth="0.5"
            strokeDasharray="4 4"
          />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={i * 64}
            x2={320}
            y2={i * 64}
            stroke="hsl(var(--border))"
            strokeWidth="0.5"
            strokeDasharray="4 4"
          />
        ))}

        {/* Connection lines */}
        {connections.map((conn, i) => {
          const from = nodes[conn.from];
          const to = nodes[conn.to];
          return (
            <motion.line
              key={i}
              x1={from.x}
              y1={from.y + 20}
              x2={to.x}
              y2={to.y - 20}
              stroke="hsl(var(--border))"
              strokeWidth="1"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 + i * 0.15 }}
            />
          );
        })}

        {/* Animated data packets */}
        {connections.map((conn, i) => {
          const from = nodes[conn.from];
          const to = nodes[conn.to];
          return (
            <motion.circle
              key={`packet-${i}`}
              cx={from.x}
              cy={from.y + 20}
              r={3}
              fill={nodes[conn.from].color}
              initial={{ cx: from.x, cy: from.y + 20, opacity: 0 }}
              animate={{
                cx: [from.x, to.x],
                cy: [from.y + 20, to.y - 20],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 1.5,
                delay: 1.5 + i * 0.5,
                repeat: Infinity,
                repeatDelay: 2.5,
                ease: "easeInOut",
              }}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node, i) => (
          <motion.g
            key={node.id}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.12 }}
          >
            {/* Node glow */}
            <circle
              cx={node.x}
              cy={node.y}
              r={32}
              fill={`${node.color}08`}
              stroke={`${node.color}20`}
              strokeWidth="1"
            />

            {/* Node circle */}
            <motion.circle
              cx={node.x}
              cy={node.y}
              r={20}
              fill="#0a0a0a"
              stroke={node.color}
              strokeWidth="1.5"
              initial={{ r: 20 }}
              animate={{ r: [20, 21, 20] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                delay: i * 0.4,
                ease: "easeInOut",
              }}
            />

            {/* Node dot */}
            <circle cx={node.x} cy={node.y} r={4} fill={node.color} />

            {/* Label */}
            <text
              x={node.x + 34}
              y={node.y + 4}
              fill="hsl(var(--foreground))"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="500"
            >
              {node.label}
            </text>

            {/* Left side label index */}
            <text
              x={node.x - 34}
              y={node.y + 4}
              fill="hsl(var(--muted-foreground))"
              fontSize="9"
              fontFamily="var(--font-mono)"
              textAnchor="end"
            >
              0{i + 1}
            </text>
          </motion.g>
        ))}
      </svg>
    </div>
  );
}

// ─── Word stagger animation ───
function StaggerText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.4 + i * 0.06,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          {word}&nbsp;
        </motion.span>
      ))}
    </span>
  );
}

export function Hero() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glowX = useSpring(mouseX, { damping: 40, stiffness: 200 });
  const glowY = useSpring(mouseY, { damping: 40, stiffness: 200 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const scrollTo = (id: string) => {
    smoothScrollTo("#" + id);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-background pt-24 pb-8 sm:pt-28 lg:pt-20 lg:pb-12"
      onMouseMove={handleMouseMove}
      aria-label="Hero section"
    >
      {/* Cursor glow */}
      <motion.div
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[100px]"
        style={{
          left: glowX,
          top: glowY,
          width: 350,
          height: 350,
          background:
            "radial-gradient(circle, rgba(48, 175, 255, 0.35), transparent 70%)",
        }}
      />

      {/* Dot grid background */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40" />

      {/* Ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[450px] w-[450px] sm:h-[600px] sm:w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/5 blur-[140px]" />

      <div className="container relative mx-auto flex flex-1 items-center">
        <div className="grid w-full gap-12 lg:grid-cols-2 lg:items-center lg:gap-12">
          {/* ── Left Column ── */}
          <div className="flex flex-col">
            {/* Status badge */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mb-6 sm:mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1 sm:px-3.5 sm:py-1.5"
            >
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              <span className="font-mono text-[11px] sm:text-xs text-accent">
                Available for opportunities
              </span>
            </motion.div>

            {/* Main heading */}
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground xs:text-4xl sm:text-6xl md:text-7xl lg:text-[4.75rem] xl:text-[5.5rem] leading-[1.08] sm:leading-[1.04] md:leading-none">
              <StaggerText text="Frontend products" />
              <br className="hidden sm:inline" />{" "}
              <StaggerText text="that matter." className="text-accent" />
            </h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="mt-6 sm:mt-8 max-w-xl text-base sm:text-lg text-foreground leading-relaxed"
            >
              Frontend developer with 3+ years of experience crafting fast,
              accessible and responsive web applications with React, Next.js,
              TypeScript and Tailwind CSS.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.0 }}
              className="mt-8 sm:mt-10 flex flex-col xs:flex-row xs:flex-wrap items-stretch xs:items-center gap-3 sm:gap-4"
            >
              <button
                onClick={() => scrollTo("work")}
                className="group flex justify-center items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-all hover:bg-accent/90 hover:shadow-[0_0_30px_rgba(48,175,255,0.4)] w-full xs:w-auto"
              >
                View My Work
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>

              <button
                onClick={() => scrollTo("contact")}
                className="group flex justify-center items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground transition-all hover:border-accent/60 hover:bg-muted hover:shadow-[0_0_30px_rgba(48,175,255,0.25)] w-full xs:w-auto"
              >
                Let&apos;s Connect
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>

              <a
                href="/resume"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex justify-center items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground transition-all hover:border-accent/60 hover:bg-muted hover:shadow-[0_0_30px_rgba(48,175,255,0.25)] w-full xs:w-auto"
              >
                <FileText
                  size={14}
                  className="transition-transform group-hover:-translate-y-0.5"
                />
                Resume
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </motion.div>

            {/* Meta row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.4 }}
              className="mt-8 sm:mt-10 grid grid-cols-3 gap-2 sm:gap-6 border-t border-border pt-6 sm:pt-8"
            >
              {[
                { value: "3+", label: "Years Experience" },
                { value: `${PROJECTS.length}+`, label: "Projects" },
                { value: "React / Next", label: "Primary Stack" },
              ].map((stat) => (
                <div key={stat.label} className="text-left">
                  <p className="font-display text-lg sm:text-xl font-bold text-foreground">
                    {stat.value}
                  </p>
                  <p className="font-mono text-[10px] sm:text-xs text-foreground truncate">
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right Column: Tech Flow ── */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="hidden justify-center lg:flex"
          >
            <div className="relative">
              {/* Frame border */}
              <div className="absolute inset-0 rounded-2xl border border-border/60" />
              <div className="relative rounded-2xl bg-card/30 p-8 backdrop-blur-xs">
                {/* Header bar */}
                <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
                    <span className="h-2.5 w-2.5 rounded-full bg-accent/60" />
                  </div>
                  <span className="font-mono text-xs text-foreground">
                    Architecture
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                </div>

                <TechFlowDiagram />

                {/* Footer bar */}
                <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                  <span className="font-mono text-xs text-foreground">
                    Frontend ready
                  </span>
                  <span className="h-1 w-1 rounded-full bg-border" />
                  <span className="font-mono text-xs text-accent">● Live</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="relative z-10 flex justify-center pt-5"
      >
        <motion.button
          onClick={() => scrollTo("marquee")}
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex flex-col items-center gap-2 text-foreground transition-colors hover:text-foreground"
          aria-label="Scroll down"
        >
          <span className="font-mono text-xs">scroll</span>
          <ArrowDown size={14} />
        </motion.button>
      </motion.div>
    </section>
  );
}
