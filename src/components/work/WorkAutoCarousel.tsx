"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  ArrowRight,
  CheckCircle2,
  RotateCw,
  Film,
} from "lucide-react";
import { ProjectItem } from "@/data/projectsData";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";
import {
  WeichieCurvedCarousel3D,
  WeichieCurvedCarouselHandle,
  CurvedSlideItem,
} from "@/components/common/WeichieCurvedCarousel3D";

interface WorkAutoCarouselProps {
  projects: ProjectItem[];
  onOpenPreview: (project: ProjectItem) => void;
  className?: string;
}

export function WorkAutoCarousel({
  projects,
  onOpenPreview,
  className = "",
}: WorkAutoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSpecs, setShowSpecs] = useState(false);
  const carouselRef = useRef<WeichieCurvedCarouselHandle>(null);

  const safeActiveIndex =
    projects.length > 0 ? Math.min(activeIndex, projects.length - 1) : 0;

  const slideItems: CurvedSlideItem[] = useMemo(
    () =>
      projects.map((p) => ({
        id: p.id,
        title: p.client,
        badge: p.year || "2026",
        image: p.thumbnail,
        accentHex: "#F3E5AB",
      })),
    [projects]
  );

  const navigateTo = useCallback(
    (index: number) => {
      if (projects.length === 0) return;
      const next = (index + projects.length) % projects.length;
      setActiveIndex(next);
      setShowSpecs(false);
      carouselRef.current?.scrollToItem(next);
      sound.playPluck(180);
      haptics.selection();
    },
    [projects.length]
  );

  const handlePrev = useCallback(() => {
    navigateTo(safeActiveIndex - 1);
  }, [safeActiveIndex, navigateTo]);

  const handleNext = useCallback(() => {
    navigateTo(safeActiveIndex + 1);
  }, [safeActiveIndex, navigateTo]);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrev, handleNext]);

  if (projects.length === 0) {
    return null;
  }

  const activeProject = projects[safeActiveIndex] || projects[0];

  return (
    <div
      className={`w-full max-w-full relative flex flex-col items-center overflow-x-clip select-none ${className}`}
    >
      {/* 1. Exact Weichie.com 3D Curved Panorama WebGL Stage */}
      <WeichieCurvedCarousel3D
        ref={carouselRef}
        items={slideItems}
        activeIndex={safeActiveIndex}
        onActiveChange={(idx) => {
          setActiveIndex(idx);
          setShowSpecs(false);
        }}
        onCardClick={(idx) => {
          const target = projects[idx];
          if (target) {
            sound.playChime();
            haptics.selection();
            onOpenPreview(target);
          }
        }}
        planeWidth={1.6}
        planeHeight={1.6}
        borderRadius={0.08}
        bendAmount={0.12}
        carouselRadius={4.3}
        carouselTiltDeg={-13}
        autoRotateSpeed={-0.04}
        heightClassName="h-[255px] xs:h-[290px] sm:h-[400px] md:h-[505px]"
        ariaLabel="3D Curved Showcase of Desi Muchads Client Work"
      />

      {/* 2. Arrow & Counter Scrubber */}
      <div className="w-full max-w-5xl px-4 mt-1 mb-5 flex flex-col items-center gap-4">
        <div className="flex items-center justify-between w-full max-w-sm">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Project Slide"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#0d0d10]/80 hover:bg-white/[0.1] border border-white/15 hover:border-[#D4AF37]/55 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-lg backdrop-blur-md"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>

          <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-300 tracking-widest uppercase">
            <span className="text-[#F3E5AB] font-bold tabular-nums">
              {String(safeActiveIndex + 1).padStart(2, "0")}
            </span>
            <span className="text-zinc-500">/</span>
            <span className="tabular-nums">{String(projects.length).padStart(2, "0")}</span>
            <span className="hidden sm:inline text-zinc-400">· Drag to spin</span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Project Slide"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#0d0d10]/80 hover:bg-white/[0.1] border border-white/15 hover:border-[#D4AF37]/55 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-lg backdrop-blur-md"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Direct Featured Project Quick-Jump Strip */}
        <div className="w-full max-w-3xl overflow-x-auto scrollbar-none pb-1 pr-6 [mask-image:linear-gradient(to_right,black_90%,transparent)]">
          <div className="flex items-center justify-start sm:justify-center gap-1.5 w-max mx-auto px-1">
            {projects.slice(0, 10).map((proj, idx) => {
              const isCurrent = idx === safeActiveIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => navigateTo(idx)}
                  className={`px-3 py-1.5 rounded-lg text-[10.5px] font-mono uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer touch-manipulation border ${
                    isCurrent
                      ? "bg-[#F3E5AB] text-black border-[#F3E5AB] font-bold shadow-sm"
                      : "bg-white/[0.03] text-zinc-400 hover:text-white border-white/10 hover:border-white/25"
                  }`}
                >
                  <span className="opacity-65 mr-1.5 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{proj.client.split(" ")[0] === "NORTH" ? "NORTH 6" : proj.client.split(" ").slice(0, 2).join(" ")}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Open Airy Hairline Summary Bar */}
      <div className="w-full max-w-2xl px-4 sm:px-0">
        <div className="dm-surface-panel rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10.5px] font-mono uppercase tracking-widest text-[#F3E5AB] tabular-nums">
                  {String(safeActiveIndex + 1).padStart(2, "0")} · {activeProject.category}
                </span>
                {activeProject.heroVideo && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[9.5px] font-mono uppercase text-emerald-300">
                    <Film className="w-2.5 h-2.5" />
                    <span>Reel</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sound.playTick();
                    setShowSpecs((s) => !s);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.03] hover:bg-[#F3E5AB] hover:text-black border border-white/15 hover:border-[#F3E5AB] text-[10px] font-mono uppercase text-zinc-300 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-2.5 h-2.5" />
                  <span>{showSpecs ? "Summary" : "Specs"}</span>
                </button>
              </div>

              <h3 className="font-display font-bold text-lg text-white uppercase tracking-tight [word-spacing:0.06em] truncate">
                {activeProject.client}
              </h3>

              {!showSpecs ? (
                <p className="font-sans text-xs text-zinc-300/85 font-light leading-relaxed max-w-xl line-clamp-1">
                  {activeProject.desc}
                </p>
              ) : (
                <div className="space-y-2 pt-1">
                  <ul className="space-y-1 text-xs text-zinc-200 font-light">
                    {activeProject.deliverables.slice(0, 2).map((d, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#F3E5AB]/85 shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {activeProject.techStack.slice(0, 4).map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.09] text-[9.5px] font-mono text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onOpenPreview(activeProject)}
                className="flex-1 sm:flex-initial py-2.5 px-4 rounded-full bg-[#f5f3ec] hover:bg-[#F3E5AB] text-black text-[11px] font-display font-bold tracking-wider uppercase whitespace-nowrap text-center transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] shadow-sm touch-manipulation"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>

              <Link
                href={`/work/${activeProject.slug}`}
                className="flex-1 sm:flex-initial py-2.5 px-4 rounded-full bg-white/[0.03] hover:bg-white/[0.08] border border-white/15 hover:border-[#D4AF37]/50 text-zinc-200 hover:text-white text-[11px] font-mono uppercase tracking-wider whitespace-nowrap transition-all text-center flex items-center justify-center gap-1.5 min-h-[44px] touch-manipulation"
              >
                <span>Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
