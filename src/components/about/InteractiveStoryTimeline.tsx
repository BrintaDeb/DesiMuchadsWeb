"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { computeCardTilt, resolveActiveTimelineChapter } from "@/lib/aboutMotion";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";

export interface StoryMilestone {
  chapter: string;
  shortTab: string;
  era: string;
  title: string;
  statValue: string;
  statLabel: string;
  summary: string;
}

export const STORY_MILESTONES: StoryMilestone[] = [
  {
    chapter: "01",
    shortTab: "01 · 2024",
    era: "Year 01 · H1 2024",
    title: "Bengaluru Roots & Zero-Template Thesis",
    statValue: "3 Founders",
    statLabel: "Direct Senior Execution",
    summary:
      "Founded Desi Muchads Digital LLP in Bengaluru with a simple rule: senior founders build every campaign and every storefront directly—no junior handoffs, no bloated templates, and full contribution-margin accountability from day one.",
  },
  {
    chapter: "02",
    shortTab: "02 · 2024",
    era: "Year 01 · H2 2024",
    title: "Performance Marketing & CRO Breakthrough",
    statValue: "5.8X ROAS",
    statLabel: "Blended Paid Media Lift",
    summary:
      "Crossed a 5.8X average blended ROAS across Meta Advantage+, Google Search, and Quick Commerce channels while migrating partner brands off sluggish legacy themes onto sub-second Next.js storefronts.",
  },
  {
    chapter: "03",
    shortTab: "03 · 2025",
    era: "Year 02 · 2025",
    title: "Category Flagships Across D2C & Heritage Brands",
    statValue: "24+ Live",
    statLabel: "D2C & Heritage Launches",
    summary:
      "Delivered landmark launches across high-ticket categories—from Bengaluru's 1930 institution Lakeview Milk Bar (+280% direct orders) and Darbar Fine Watches (99/100 mobile PageSpeed) to destination studio YOU & ME Photography (+65% inquiry lift).",
  },
  {
    chapter: "04",
    shortTab: "04 · 2026",
    era: "Year 02 · 2026",
    title: "Pan-India Expansion & Hospitality Tech Scale",
    statValue: "33+ Works",
    statLabel: "Pan-India Studio Footprint",
    summary:
      "Expanded partner operations across Bengaluru, New Delhi, Mumbai, and the Northeast—shipping complex live hospitality and booking flagships including Agartala's NORTH 6 Cafe, Dining & Banquet estate alongside ongoing enterprise retainers.",
  },
];

function ChapterVisualMotif({
  chapter,
  active,
  reducedMotion,
}: {
  chapter: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const strokeMain = active ? "#F3E5AB" : "rgba(255,255,255,0.28)";
  const strokeSoft = active ? "rgba(212,175,55,0.45)" : "rgba(255,255,255,0.12)";

  if (chapter === "01") {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 shrink-0" aria-hidden="true">
        <motion.polygon
          points="32,6 10,36 54,36"
          fill="none"
          stroke={strokeSoft}
          strokeWidth="1.2"
          animate={reducedMotion ? undefined : { opacity: active ? 1 : 0.45 }}
        />
        {[
          { cx: 32, cy: 6 },
          { cx: 10, cy: 36 },
          { cx: 54, cy: 36 },
        ].map((pt, idx) => (
          <motion.circle
            key={idx}
            cx={pt.cx}
            cy={pt.cy}
            r={active ? 3.5 : 2.5}
            fill={strokeMain}
            animate={reducedMotion ? undefined : { scale: active ? [1, 1.18, 1] : 1 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
          />
        ))}
      </svg>
    );
  }

  if (chapter === "02") {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 shrink-0" aria-hidden="true">
        <line x1="6" y1="36" x2="58" y2="36" stroke={strokeSoft} strokeWidth="1" />
        <motion.path
          d="M 8 34 C 22 33, 30 24, 54 8"
          fill="none"
          stroke={strokeMain}
          strokeWidth="1.75"
          strokeLinecap="round"
          initial={false}
          animate={reducedMotion ? undefined : { pathLength: active ? 1 : 0.65 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />
        <circle cx="54" cy="8" r={active ? 3.5 : 2.2} fill={strokeMain} />
      </svg>
    );
  }

  if (chapter === "03") {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 shrink-0" aria-hidden="true">
        <rect
          x="8"
          y="10"
          width="34"
          height="24"
          rx="3"
          fill="none"
          stroke={strokeSoft}
          strokeWidth="1.2"
        />
        <motion.rect
          x="20"
          y="6"
          width="36"
          height="26"
          rx="3"
          fill="rgba(9,9,11,0.85)"
          stroke={strokeMain}
          strokeWidth="1.4"
          animate={reducedMotion ? undefined : { y: active ? 6 : 9 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        />
        <line x1="25" y1="13" x2="51" y2="13" stroke={strokeSoft} strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 44" className="w-14 h-10 shrink-0" aria-hidden="true">
      <motion.path
        d="M 16 28 L 28 10 L 52 18 L 24 36 Z"
        fill="none"
        stroke={strokeSoft}
        strokeWidth="1.15"
        animate={reducedMotion ? undefined : { opacity: active ? 1 : 0.45 }}
      />
      {[
        { cx: 28, cy: 10 },
        { cx: 16, cy: 28 },
        { cx: 24, cy: 36 },
        { cx: 52, cy: 18 },
      ].map((pt, idx) => (
        <circle
          key={idx}
          cx={pt.cx}
          cy={pt.cy}
          r={active ? 3 : 2.2}
          fill={idx === 3 && active ? "#F3E5AB" : strokeMain}
        />
      ))}
    </svg>
  );
}

interface InteractiveMilestoneRowProps {
  milestone: StoryMilestone;
  index: number;
  isActive: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

function InteractiveMilestoneRow({
  milestone,
  index,
  isActive,
  reducedMotion,
  onSelect,
}: InteractiveMilestoneRowProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, hovered: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const tilt = computeCardTilt(e.clientX, e.clientY, rect, 4);
    setSpot({ x: tilt.spotX, y: tilt.spotY, hovered: true });
  };

  return (
    <motion.li
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.48, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="relative grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-3 lg:gap-12 items-start pl-12 lg:pl-0"
      data-testid={`story-chapter-${milestone.chapter}`}
      data-active={isActive ? "true" : "false"}
    >
      {/* Interactive Chapter Marker Node Anchored on Brass Spine */}
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Focus chapter ${milestone.chapter}: ${milestone.title}`}
        aria-pressed={isActive}
        className={`absolute left-0 lg:left-[220px] top-1.5 lg:top-6 z-10 flex items-center justify-center w-9 h-9 rounded-full font-mono text-[11px] font-bold tabular-nums transition-[transform,background-color,border-color,color,box-shadow] duration-250 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] ${
          isActive
            ? "bg-[#F3E5AB] text-[#09090b] border border-[#F3E5AB] scale-110 shadow-[0_0_24px_rgba(243,229,171,0.45)]"
            : "bg-[#09090b] text-[#F3E5AB] border border-[#D4AF37]/50 hover:border-[#F3E5AB] hover:scale-105"
        }`}
      >
        {milestone.chapter}
      </button>

      {/* Left Editorial Rail: Era + Highlight Stat Callout */}
      <div
        className={`lg:pt-5 lg:pr-4 lg:text-right space-y-1 transition-opacity duration-250 ${
          isActive ? "opacity-100" : "opacity-75 hover:opacity-100"
        }`}
      >
        <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#F3E5AB]">
          {milestone.era}
        </div>
        <div className="font-display font-bold text-xl sm:text-2xl text-white tabular-nums tracking-tight">
          {milestone.statValue}
        </div>
        <div className="text-[11px] font-mono text-zinc-500">
          {milestone.statLabel}
        </div>
      </div>

      {/* Right Obsidian-Lacquer Interactive Chapter Card */}
      <button
        ref={cardRef}
        type="button"
        onClick={onSelect}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setSpot((prev) => ({ ...prev, hovered: false }))}
        aria-pressed={isActive}
        className={`group relative w-full text-left dm-card-luxe rounded-2xl p-5 sm:p-7 space-y-2.5 lg:ml-4 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] touch-manipulation transition-[border-color,opacity,transform] duration-250 active:scale-[0.992] ${
          isActive ? "border-[#F3E5AB]/45 opacity-100" : "opacity-85 hover:opacity-100"
        }`}
      >
        {/* Shared sliding champagne-gold active highlight border */}
        {isActive && (
          <motion.span
            layoutId="story-active-chapter-ring"
            aria-hidden="true"
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            className="pointer-events-none absolute inset-0 rounded-2xl border border-[#F3E5AB]/55 shadow-[inset_0_1px_0_rgba(243,229,171,0.35)]"
          />
        )}

        {/* Cursor-reactive subtle brass light reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-250"
          style={{
            opacity: spot.hovered || isActive ? 1 : 0,
            background: `radial-gradient(circle 220px at ${spot.x}% ${spot.y}%, rgba(243, 229, 171, ${
              spot.hovered ? 0.11 : 0.055
            }), transparent 72%)`,
          }}
        />

        <div className="relative z-10 flex items-start justify-between gap-4">
          <h3 className="font-display font-bold text-lg sm:text-2xl text-white uppercase tracking-tight leading-snug text-balance">
            {milestone.title}
          </h3>
          <ChapterVisualMotif
            chapter={milestone.chapter}
            active={isActive}
            reducedMotion={reducedMotion}
          />
        </div>
        <p className="relative z-10 text-sm text-zinc-400 font-sans font-light leading-relaxed max-w-3xl">
          {milestone.summary}
        </p>
      </button>
    </motion.li>
  );
}

export function InteractiveStoryTimeline() {
  const prefersReducedMotion = !!useReducedMotion();
  const timelineListRef = useRef<HTMLDivElement>(null);
  const [manualChapter, setManualChapter] = useState<number | null>(null);
  const [scrollChapter, setScrollChapter] = useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: timelineListRef,
    offset: ["start 75%", "end 68%"],
  });

  const smoothSpineProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const resolved = resolveActiveTimelineChapter(latest, null, STORY_MILESTONES.length);
    setScrollChapter(resolved);
    if (manualChapter !== null && Math.abs(latest - manualChapter / STORY_MILESTONES.length) > 0.32) {
      setManualChapter(null);
    }
  });

  const activeIndex = resolveActiveTimelineChapter(
    scrollChapter / STORY_MILESTONES.length,
    manualChapter,
    STORY_MILESTONES.length
  );

  const selectChapter = (idx: number) => {
    setManualChapter(idx);
    sound.playTick();
    haptics.selection();
  };

  return (
    <section
      id="story"
      data-testid="about-timeline-section"
      data-active-chapter={STORY_MILESTONES[activeIndex]?.chapter ?? "01"}
      className="py-12 sm:py-22 max-w-7xl mx-auto px-4 sm:px-6 border-b border-white/[0.08] text-left"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-12">
        <div className="max-w-2xl space-y-2.5 sm:space-y-3">
          <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#F3E5AB]">
            2024 &ndash; 2026 &middot; Two-Year Success Story
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight text-white leading-[1.02] text-balance">
            Two Years of Compounding Craft.
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 font-light font-sans leading-relaxed">
            In two focused years since founding Desi Muchads Digital LLP in Bengaluru, we grew from a three-founder boutique desk into a multi-city performance and engineering studio trusted by 33+ D2C, luxury, and hospitality brands.
          </p>
        </div>

        <div className="dm-surface-panel rounded-2xl overflow-hidden grid grid-cols-3 divide-x divide-white/[0.08] shrink-0">
          <div className="px-3.5 sm:px-5 py-3.5">
            <div className="font-display font-bold text-lg sm:text-2xl text-[#F3E5AB] tabular-nums">
              2 YRS
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block mt-0.5">
              Profitable Growth
            </span>
          </div>
          <div className="px-3.5 sm:px-5 py-3.5">
            <div className="font-display font-bold text-lg sm:text-2xl text-white tabular-nums">
              33+
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block mt-0.5">
              Flagships Shipped
            </span>
          </div>
          <div className="px-3.5 sm:px-5 py-3.5">
            <div className="font-display font-bold text-lg sm:text-2xl text-white tabular-nums">
              3 Cities
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block mt-0.5">
              BLR &middot; DEL &middot; BOM
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Chapter Scrubber Bar */}
      <div
        role="group"
        aria-label="Timeline chapters"
        className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-2 mb-6 sm:mb-8"
      >
        {STORY_MILESTONES.map((milestone, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={milestone.chapter}
              type="button"
              onClick={() => selectChapter(idx)}
              aria-pressed={isCurrent}
              data-testid={`story-tab-${milestone.chapter}`}
              className={`relative px-3.5 py-2 min-h-[44px] rounded-xl font-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer transition-[background-color,color,border-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] active:scale-[0.98] touch-manipulation ${
                isCurrent
                  ? "bg-[#F3E5AB] text-[#09090b] font-bold border border-[#F3E5AB] shadow-[0_0_20px_rgba(243,229,171,0.22)]"
                  : "text-zinc-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08]"
              }`}
            >
              <span className="relative z-10 tabular-nums">{milestone.shortTab}</span>
            </button>
          );
        })}
      </div>

      {/* Architectural Vertical Brass Timeline with Scroll-Driven Illumination */}
      <div ref={timelineListRef} className="relative">
        {/* Static hairline base track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 bottom-4 left-[17px] lg:left-[238px] w-px bg-white/[0.1]"
        />

        {/* Scroll-linked animated brass progress fill */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReducedMotion
              ? { scaleY: 1, originY: 0 }
              : { scaleY: smoothSpineProgress, originY: 0 }
          }
          className="pointer-events-none absolute top-4 bottom-4 left-[16.5px] lg:left-[237.5px] w-[2px] bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#F3E5AB]/70 shadow-[0_0_12px_rgba(243,229,171,0.55)]"
        />

        <ol className="space-y-5 sm:space-y-6">
          {STORY_MILESTONES.map((milestone, idx) => (
            <InteractiveMilestoneRow
              key={milestone.chapter}
              milestone={milestone}
              index={idx}
              isActive={idx === activeIndex}
              reducedMotion={prefersReducedMotion}
              onSelect={() => selectChapter(idx)}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
