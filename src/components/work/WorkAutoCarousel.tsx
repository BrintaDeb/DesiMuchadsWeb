"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  ArrowRight,
  CheckCircle2,
  RotateCw,
  Film,
  Play,
  Pause,
} from "lucide-react";
import { ProjectItem } from "@/data/projectsData";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";
import {
  HOMEPAGE_WORK_FILTERS,
  HomepageWorkFilterId,
  filterHomepageProjects,
  formatShortClientLabel,
} from "@/lib/homepageShowcase";
import { computeCardTilt } from "@/lib/aboutMotion";
import {
  WeichieCurvedCarousel3D,
  WeichieCurvedCarouselHandle,
  CurvedSlideItem,
} from "@/components/common/WeichieCurvedCarousel3D";
import {
  shouldHandleGlobalArrowKey,
  isElementInPrimaryViewport,
  hasActiveDialogInDom,
} from "@/lib/devicePerformance";

interface WorkAutoCarouselProps {
  projects: ProjectItem[];
  onOpenPreview: (project: ProjectItem) => void;
  className?: string;
  /** When true (e.g. on /work page), slides through the externally filtered `projects` list directly */
  useExternalProjects?: boolean;
}

export function WorkAutoCarousel({
  projects,
  onOpenPreview,
  className = "",
  useExternalProjects = false,
}: WorkAutoCarouselProps) {
  const [activeFilter, setActiveFilter] = useState<HomepageWorkFilterId>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSpecs, setShowSpecs] = useState(false);
  const [isAutoOrbit, setIsAutoOrbit] = useState(true);
  const carouselRef = useRef<WeichieCurvedCarouselHandle>(null);

  const visibleProjects = useMemo(
    () =>
      useExternalProjects
        ? projects
        : filterHomepageProjects(projects, activeFilter, 10),
    [projects, activeFilter, useExternalProjects]
  );

  const safeActiveIndex =
    visibleProjects.length > 0 ? Math.min(activeIndex, visibleProjects.length - 1) : 0;

  const slideItems: CurvedSlideItem[] = useMemo(
    () =>
      visibleProjects.map((p) => ({
        id: p.id,
        title: p.client,
        badge: p.year || "2026",
        image: p.thumbnail,
        accentHex: "#F3E5AB",
      })),
    [visibleProjects]
  );

  const navigateTo = useCallback(
    (index: number) => {
      if (visibleProjects.length === 0) return;
      const next = (index + visibleProjects.length) % visibleProjects.length;
      setActiveIndex(next);
      setShowSpecs(false);
      carouselRef.current?.scrollToItem(next);
      sound.playPluck(180);
      haptics.selection();
    },
    [visibleProjects.length]
  );

  const handleSelectFilter = useCallback((filterId: HomepageWorkFilterId) => {
    setActiveFilter(filterId);
    setActiveIndex(0);
    setShowSpecs(false);
    sound.playPluck(195);
    haptics.selection();
  }, []);

  const handlePrev = useCallback(() => {
    navigateTo(safeActiveIndex - 1);
  }, [safeActiveIndex, navigateTo]);

  const handleNext = useCallback(() => {
    navigateTo(safeActiveIndex + 1);
  }, [safeActiveIndex, navigateTo]);

  const rootRef = useRef<HTMLDivElement>(null);

  // Keyboard arrow navigation (scoped to active viewport section & suppressed inside dialogs/inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const target = e.target as HTMLElement | null;
      if (
        !shouldHandleGlobalArrowKey({
          targetTagName: target?.tagName,
          isContentEditable: target?.isContentEditable,
          hasOpenDialog: hasActiveDialogInDom(),
          sectionInView: isElementInPrimaryViewport(rootRef.current),
        })
      ) {
        return;
      }
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrev, handleNext]);

  if (visibleProjects.length === 0) {
    return null;
  }

  const activeProject = visibleProjects[safeActiveIndex] || visibleProjects[0];
  const carouselKey = useExternalProjects
    ? `ext-${visibleProjects.length}-${visibleProjects[0]?.id ?? 0}`
    : activeFilter;

  return (
    <div
      ref={rootRef}
      className={`w-full max-w-full relative flex flex-col items-center overflow-x-clip select-none ${className}`}
    >
      {/* 0. Functional Discipline Filter Tabs (Homepage mode) */}
      {!useExternalProjects && (
        <div
          data-testid="work-category-filters"
          className="w-full max-w-4xl overflow-x-auto scrollbar-none pb-2 mb-1 px-1"
        >
          <div className="flex items-center justify-start sm:justify-center gap-1.5 w-max mx-auto">
            {HOMEPAGE_WORK_FILTERS.map((opt) => {
              const isSelected = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`work-filter-${opt.id}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectFilter(opt.id)}
                  className={`px-4 py-2 min-h-[44px] rounded-xl border font-mono text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-all active:scale-[0.98] cursor-pointer touch-manipulation ${
                    isSelected
                      ? "bg-[#C8E61C] text-[#240711] border-[#C8E61C] font-bold shadow-[0_8px_26px_rgba(200,230,28,0.28)]"
                      : "bg-[#2c0915]/78 text-[#F1C5C9]/80 hover:text-white border-[#F1C5C9]/[0.18] hover:border-[#D4AF37]/60 backdrop-blur-md"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 1. Sculptural 3D Curved Panorama WebGL Stage */}
      <WeichieCurvedCarousel3D
        key={carouselKey}
        ref={carouselRef}
        items={slideItems}
        activeIndex={safeActiveIndex}
        onActiveChange={(idx) => {
          setActiveIndex(idx);
          setShowSpecs(false);
        }}
        onCardClick={(idx) => {
          const target = visibleProjects[idx];
          if (target) {
            sound.playChime();
            haptics.selection();
            onOpenPreview(target);
          }
        }}
        planeWidth={1.64}
        planeHeight={1.64}
        borderRadius={0.08}
        bendAmount={0.18}
        carouselRadius={4.3}
        carouselTiltDeg={-14}
        autoRotateSpeed={-0.13}
        autoRotatePaused={!isAutoOrbit}
        heightClassName="h-[265px] xs:h-[300px] sm:h-[410px] md:h-[515px]"
        ariaLabel="3D Curved Showcase of Desi Muchads Client Work"
      />

      {/* 2. Arrow, 3D Orbit Toggle & Counter Scrubber */}
      <div className="w-full max-w-5xl px-4 mt-1 mb-5 flex flex-col items-center gap-4">
        <div className="flex items-center justify-between w-full max-w-md">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Project Slide"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#2e0a16]/85 hover:bg-[#5E1A2E] border border-[#F1C5C9]/22 hover:border-[#C8E61C]/70 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-lg backdrop-blur-md"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>

          <div className="flex items-center gap-2.5 font-mono text-[11px] text-[#F1C5C9]/85 tracking-widest uppercase">
            <span className="text-[#C8E61C] font-bold tabular-nums">
              {String(safeActiveIndex + 1).padStart(2, "0")}
            </span>
            <span className="text-[#F1C5C9]/45">/</span>
            <span className="tabular-nums text-white">{String(visibleProjects.length).padStart(2, "0")}</span>
            <span className="hidden sm:inline text-[#F1C5C9]/65">&middot; Drag 3D</span>
            <button
              type="button"
              onClick={() => {
                sound.playTick();
                haptics.light();
                setIsAutoOrbit((v) => !v);
              }}
              aria-pressed={isAutoOrbit}
              aria-label={isAutoOrbit ? "Pause 3D auto-rotation" : "Resume 3D auto-rotation"}
              className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[30px] rounded-full border text-[10px] font-mono tracking-wider uppercase transition-colors cursor-pointer touch-manipulation ${
                isAutoOrbit
                  ? "bg-[#C8E61C]/18 text-[#C8E61C] border-[#C8E61C]/50 hover:bg-[#C8E61C]/28"
                  : "bg-[#2c0915]/80 text-[#F1C5C9]/75 border-[#F1C5C9]/20 hover:text-white"
              }`}
            >
              {isAutoOrbit ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
              <span>{isAutoOrbit ? "3D Auto" : "Paused"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Project Slide"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#2e0a16]/85 hover:bg-[#5E1A2E] border border-[#F1C5C9]/22 hover:border-[#C8E61C]/70 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-lg backdrop-blur-md"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Direct Featured Project Quick-Jump Strip */}
        <div className="w-full max-w-3xl overflow-x-auto scrollbar-none pb-1 pr-6 [mask-image:linear-gradient(to_right,black_90%,transparent)]">
          <div className="flex items-center justify-start sm:justify-center gap-1.5 w-max mx-auto px-1">
            {visibleProjects.map((proj, idx) => {
              const isCurrent = idx === safeActiveIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => navigateTo(idx)}
                  className={`px-3 py-2 min-h-[38px] rounded-lg text-[10.5px] font-mono uppercase tracking-wider whitespace-nowrap transition-all active:scale-[0.98] cursor-pointer touch-manipulation border ${
                    isCurrent
                      ? "bg-[#F1C5C9] text-[#240711] border-[#F1C5C9] font-bold shadow-[0_6px_18px_rgba(241,197,201,0.28)]"
                      : "bg-[#2a0814]/65 text-[#F1C5C9]/75 hover:text-white border-[#F1C5C9]/16 hover:border-[#D4AF37]/50 backdrop-blur-sm"
                  }`}
                >
                  <span className="opacity-65 mr-1.5 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{formatShortClientLabel(proj.client)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Open Airy Hairline Summary Bar with Pointer Brass Spotlight */}
      <div className="w-full max-w-2xl px-4 sm:px-0">
        <div
          data-testid="active-work-summary"
          data-project-slug={activeProject.slug}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const tilt = computeCardTilt(e.clientX, e.clientY, rect, 4);
            e.currentTarget.style.setProperty("--panel-x", `${tilt.spotX.toFixed(1)}%`);
            e.currentTarget.style.setProperty("--panel-y", `${tilt.spotY.toFixed(1)}%`);
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.setProperty("--panel-x", "50%");
            e.currentTarget.style.setProperty("--panel-y", "50%");
          }}
          className="group/workpanel relative overflow-hidden dm-surface-panel rounded-2xl p-4 sm:p-5 border border-white/[0.11] hover:border-[#D4AF37]/38 transition-colors"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 group-hover/workpanel:opacity-100 transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(280px circle at var(--panel-x, 50%) var(--panel-y, 50%), rgba(243,229,171,0.12), transparent 70%)",
            }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeFilter}-${activeProject.slug}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-[10.5px] font-mono uppercase tracking-widest text-[#F3E5AB] tabular-nums">
                    {String(safeActiveIndex + 1).padStart(2, "0")} &middot; {activeProject.category}
                  </span>
                  {activeProject.heroVideo && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400">
                      <Film className="w-3 h-3 text-[#F3E5AB]/75" />
                      <span>Motion Reel</span>
                    </span>
                  )}
                  <button
                    type="button"
                    data-testid="work-specs-toggle"
                    aria-pressed={showSpecs}
                    onClick={() => {
                      sound.playTick();
                      haptics.light();
                      setShowSpecs((s) => !s);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[30px] rounded-lg bg-white/[0.04] hover:bg-[#F3E5AB] hover:text-[#09090b] border border-white/15 hover:border-[#F3E5AB] text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-300 transition-colors cursor-pointer touch-manipulation"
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

                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 pt-0.5 truncate">
                      {activeProject.techStack.slice(0, 4).join(" / ")}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => onOpenPreview(activeProject)}
                  className="flex-1 sm:flex-initial py-2.5 px-4 rounded-full bg-gradient-to-b from-[#FFF6F7] to-[#F1C5C9] hover:from-[#D7F338] hover:to-[#C8E61C] text-[#240711] text-[11px] font-display font-bold tracking-wider uppercase whitespace-nowrap text-center transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] shadow-[0_8px_24px_rgba(241,197,201,0.22)] touch-manipulation"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>

                <Link
                  href={`/work/${activeProject.slug}`}
                  className="flex-1 sm:flex-initial py-2.5 px-4 rounded-full bg-[#360d1c]/70 hover:bg-[#5E1A2E] border border-[#F1C5C9]/24 hover:border-[#C8E61C]/65 text-[#FFF5F6] hover:text-white text-[11px] font-mono uppercase tracking-wider whitespace-nowrap transition-all active:scale-[0.98] text-center flex items-center justify-center gap-1.5 min-h-[44px] touch-manipulation"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

