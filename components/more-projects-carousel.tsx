"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionReveal } from "@/components/section-reveal";
import { PROJECTS } from "@/data/projects";

const OTHERS = PROJECTS.filter((p) => !p.featured);

/** Auto-scroll speed in px per second */
const SPEED = 45;
/** How long auto-scroll waits after a touch / arrow click before resuming */
const RESUME_DELAY = 2500;

const CARD_WIDTH = "w-[75%] xs:w-64 sm:w-72";

function ProjectSlide({
  project,
  clone,
  cloneStart,
}: {
  project: (typeof OTHERS)[0];
  clone?: boolean;
  cloneStart?: boolean;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      data-cursor="view"
      data-clone-start={cloneStart || undefined}
      aria-hidden={clone || undefined}
      tabIndex={clone ? -1 : undefined}
      className={`group ${CARD_WIDTH} shrink-0 overflow-hidden rounded-xl border border-border bg-card transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-[0_12px_40px_-12px_rgba(48,175,255,0.35)]`}
    >
      <div className="relative aspect-16/10 overflow-hidden border-b border-border bg-muted">
        <Image
          src={project.image}
          alt={clone ? "" : project.name}
          fill
          sizes="288px"
          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <p className="font-mono text-[11px] uppercase tracking-wider text-foreground/60">
          {project.category}
        </p>
        <p className="mt-1 flex items-center justify-between gap-2 font-semibold text-foreground transition-colors group-hover:text-accent">
          <span className="truncate">{project.name}</span>
          <ArrowUpRight
            size={14}
            className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </p>
      </div>
    </Link>
  );
}

function ViewAllSlide({ clone }: { clone?: boolean }) {
  return (
    <Link
      href="/projects"
      aria-hidden={clone || undefined}
      tabIndex={clone ? -1 : undefined}
      className={`group flex ${CARD_WIDTH} shrink-0 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/40 p-6 text-center transition-all duration-300 hover:border-accent/60 hover:bg-muted`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground transition-shadow group-hover:shadow-[0_0_30px_rgba(48,175,255,0.4)]">
        <ArrowUpRight
          size={20}
          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </span>
      <span className="font-semibold text-foreground">
        View all {PROJECTS.length} projects
      </span>
      <span className="text-xs text-foreground/60">
        Filter by stack or search
      </span>
    </Link>
  );
}

/**
 * Infinite, auto-scrolling strip of the non-featured projects.
 * The slide set is rendered twice; when the first set has fully scrolled
 * out, scroll position jumps back by one set width — visually seamless.
 * Pauses on hover, keyboard focus, touch, when off-screen, and for users
 * who prefer reduced motion.
 */
export function MoreProjectsCarousel() {
  const trackRef = React.useRef<HTMLDivElement>(null);

  const hoveredRef = React.useRef(false);
  const focusedRef = React.useRef(false);
  const visibleRef = React.useRef(false);
  const reducedMotionRef = React.useRef(false);
  const holdUntilRef = React.useRef(0);
  const posRef = React.useRef(0);
  const [paused, setPaused] = React.useState(false);

  /** Width of one full slide set (distance from first slide to its clone) */
  const loopWidth = () => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    const clone = track?.querySelector<HTMLElement>("[data-clone-start]");
    if (!first || !clone) return 0;
    return clone.offsetLeft - first.offsetLeft;
  };

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onMq = (e: MediaQueryListEvent) =>
      (reducedMotionRef.current = e.matches);
    mq.addEventListener("change", onMq);

    const io = new IntersectionObserver(
      ([entry]) => (visibleRef.current = entry.isIntersecting),
      { threshold: 0.1 },
    );
    io.observe(track);

    let raf = 0;
    let last = performance.now();
    let wasRunning = false;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;

      const running =
        visibleRef.current &&
        !hoveredRef.current &&
        !focusedRef.current &&
        !reducedMotionRef.current &&
        !document.hidden &&
        now > holdUntilRef.current;

      if (running) {
        // Re-sync after any manual scroll while paused
        if (!wasRunning) posRef.current = track.scrollLeft;
        const width = loopWidth();
        posRef.current += SPEED * dt;
        if (width > 0 && posRef.current >= width) posRef.current -= width;
        track.scrollLeft = posRef.current;
      }
      wasRunning = running;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);

  const hold = (ms = RESUME_DELAY) => {
    holdUntilRef.current = performance.now() + ms;
  };

  const scrollByCards = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const width = loopWidth();
    const step = track.clientWidth * 0.8;
    // Keep the loop seamless in both directions
    if (dir === -1 && track.scrollLeft < step && width > 0) {
      track.scrollLeft += width;
    } else if (
      dir === 1 &&
      track.scrollLeft + step >= width * 2 - track.clientWidth &&
      width > 0
    ) {
      track.scrollLeft -= width;
    }
    hold();
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const arrowClass =
    "flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-all duration-300 hover:border-accent/60 hover:text-accent hover:shadow-[0_0_20px_rgba(48,175,255,0.25)] active:scale-95";

  return (
    <SectionReveal>
      <div
        className="mt-10 sm:mt-16"
        onMouseEnter={() => {
          hoveredRef.current = true;
          setPaused(true);
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
          setPaused(false);
        }}
        onFocus={(e) => {
          // Only keyboard focus pauses; a mouse click on an arrow shouldn't
          if (e.target.matches(":focus-visible")) focusedRef.current = true;
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            focusedRef.current = false;
          }
        }}
      >
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-xl font-bold text-foreground sm:text-2xl">
              +{OTHERS.length} more projects
            </p>
            <p className="flex items-center gap-2 text-sm text-foreground/70">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                  paused ? "bg-foreground/30" : "bg-accent animate-pulse"
                }`}
                aria-hidden
              />
              {paused
                ? "Paused — pick one to explore"
                : "Hover to pause · or browse the full archive"}
            </p>
          </div>
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Previous projects"
              className={arrowClass}
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Next projects"
              className={arrowClass}
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          role="region"
          aria-label="More projects"
          onTouchStart={() => hold(60_000)}
          onTouchEnd={() => hold()}
          onTouchCancel={() => hold()}
          onWheel={() => hold()}
          className="-mx-4 flex gap-4 overflow-x-auto px-4 pt-2 pb-4 [scrollbar-width:none] sm:mx-0 sm:gap-5 sm:px-0 sm:mask-[linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] [&::-webkit-scrollbar]:hidden"
        >
          {OTHERS.map((p) => (
            <ProjectSlide key={p.slug} project={p} />
          ))}
          <ViewAllSlide />

          {/* Clone set for the seamless loop */}
          {OTHERS.map((p, i) => (
            <ProjectSlide
              key={`${p.slug}-clone`}
              project={p}
              clone
              cloneStart={i === 0}
            />
          ))}
          <ViewAllSlide clone />
        </div>
      </div>
    </SectionReveal>
  );
}
