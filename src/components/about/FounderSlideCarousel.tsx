"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Globe,
} from "lucide-react";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";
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

export interface Founder {
  id: number;
  name: string;
  role: string;
  tagline: string;
  bio: string;
  avatar: string;
  tileBgClass?: string;
  badge: string;
  disciplines: string[];
  socials: {
    linkedin?: string;
    twitter?: string;
    email?: string;
    portfolio?: string;
  };
}

interface FounderSlideCarouselProps {
  founders: Founder[];
}

export function FounderSlideCarousel({ founders }: FounderSlideCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [dossierSpot, setDossierSpot] = useState({ x: 50, y: 50, active: false });
  const rootRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<WeichieCurvedCarouselHandle>(null);
  const dossierRef = useRef<HTMLDivElement>(null);

  const total = founders.length;
  const safeActiveIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;

  const slideItems: CurvedSlideItem[] = useMemo(
    () =>
      founders.map((f) => ({
        id: f.id,
        title: f.name,
        subtitle: f.role,
        badge: f.badge,
        image: f.avatar,
        accentHex: "#F3E5AB",
        alignTop: true,
      })),
    [founders]
  );

  const navigateTo = useCallback(
    (index: number) => {
      if (total === 0) return;
      const nextIndex = (index + total) % total;
      setActiveIndex(nextIndex);
      carouselRef.current?.scrollToItem(nextIndex);
      sound.playPluck(180);
      haptics.selection();
    },
    [total]
  );

  const handlePrev = useCallback(() => {
    navigateTo(safeActiveIndex - 1);
  }, [safeActiveIndex, navigateTo]);

  const handleNext = useCallback(() => {
    navigateTo(safeActiveIndex + 1);
  }, [safeActiveIndex, navigateTo]);

  // Keyboard navigation (scoped to active viewport section & suppressed inside dialogs/inputs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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
      else if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePrev, handleNext]);

  const handleDossierPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !dossierRef.current) return;
    const rect = dossierRef.current.getBoundingClientRect();
    const tilt = computeCardTilt(e.clientX, e.clientY, rect, 4);
    setDossierSpot({ x: tilt.spotX, y: tilt.spotY, active: true });
  };

  if (total === 0) return null;
  const activeFounder = founders[safeActiveIndex] || founders[0];

  return (
    <div ref={rootRef} className="w-full relative flex flex-col items-center overflow-x-clip">
      {/* 1. Exact Weichie.com 3D Curved Panorama WebGL Stage for Executive Founders */}
      <WeichieCurvedCarousel3D
        ref={carouselRef}
        items={slideItems}
        activeIndex={safeActiveIndex}
        onActiveChange={(idx) => setActiveIndex(idx)}
        planeWidth={1.38}
        planeHeight={1.78}
        borderRadius={0.08}
        bendAmount={0.12}
        carouselRadius={4.3}
        carouselTiltDeg={-13}
        autoRotateSpeed={-0.04}
        heightClassName="h-[285px] sm:h-[400px] md:h-[490px]"
        ariaLabel="3D Curved Carousel of Desi Muchads Executive Founders"
      />

      {/* 2. Synchronized Executive Roster Selector + Prev/Next */}
      <div className="flex items-center justify-start sm:justify-center flex-nowrap sm:flex-wrap overflow-x-auto sm:overflow-visible scrollbar-none gap-2 sm:gap-x-3 sm:gap-y-2 w-full px-4 mt-1 mb-4 pb-1 sm:pb-0">
        {founders.map((founder, fIdx) => {
          const isActive = fIdx === safeActiveIndex;
          return (
            <button
              key={founder.id}
              type="button"
              onClick={() => navigateTo(fIdx)}
              aria-pressed={isActive}
              className={`relative inline-flex items-center gap-2 font-mono text-[11px] sm:text-xs uppercase tracking-wider transition-[background-color,color,border-color,transform] duration-200 cursor-pointer py-2 px-3.5 min-h-[44px] rounded-xl whitespace-nowrap shrink-0 active:scale-[0.98] touch-manipulation ${
                isActive
                  ? "bg-[#F3E5AB] text-[#09090b] font-bold border border-[#F3E5AB] shadow-[0_0_20px_rgba(243,229,171,0.22)]"
                  : "text-zinc-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/10"
              }`}
            >
              <span className="relative z-10">
                {founder.name} &middot; {founder.role}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between w-full max-w-sm mt-1 mb-6 px-4">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous Founder"
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white/5 hover:bg-white/15 border border-white/15 hover:border-[#F3E5AB]/50 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-md"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>

        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2">
            {founders.map((f, dotIdx) => (
              <button
                key={f.id}
                type="button"
                onClick={() => navigateTo(dotIdx)}
                aria-label={`Go to slide ${dotIdx + 1}: ${f.name}`}
                className="transition-all duration-300 rounded-full cursor-pointer min-h-[24px] px-1 flex items-center"
              >
                <span
                  aria-hidden="true"
                  className={`block h-1.5 rounded-full transition-all duration-300 ${dotIdx === safeActiveIndex
                    ? "w-7 bg-[#F3E5AB] shadow-[0_0_8px_rgba(243,229,171,0.65)]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                    }`}
                />
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono text-zinc-300 uppercase tracking-widest tabular-nums">
            0{safeActiveIndex + 1} / 0{total} &middot; Drag to spin
          </span>
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next Founder"
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white/5 hover:bg-white/15 border border-white/15 hover:border-[#F3E5AB]/50 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-md"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* 3. Synchronized Detailed Founder Profile Dossier */}
      <div className="w-full max-w-2xl px-4">
        <AnimatePresence mode="wait">
          <motion.div
            ref={dossierRef}
            key={activeFounder.id}
            onPointerMove={handleDossierPointerMove}
            onPointerLeave={() => setDossierSpot((prev) => ({ ...prev, active: false }))}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            data-testid="founder-dossier-card"
            data-founder-name={activeFounder.name}
            className="relative p-6 sm:p-8 rounded-2xl dm-card-luxe backdrop-blur-md shadow-2xl text-left space-y-4 overflow-hidden"
          >
            {/* Pointer-tracked champagne light sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-250"
              style={{
                opacity: dossierSpot.active ? 1 : 0,
                background: `radial-gradient(circle 220px at ${dossierSpot.x}% ${dossierSpot.y}%, rgba(243, 229, 171, 0.11), transparent 72%)`,
              }}
            />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <h3 className="font-display font-black text-2xl sm:text-3xl text-white uppercase tracking-tight">
                    {activeFounder.name}
                  </h3>
                  <span aria-hidden="true" className="text-zinc-600 font-mono text-xs">&middot;</span>
                  <span className="text-xs font-mono text-[#F3E5AB] font-bold uppercase tracking-[0.16em]">
                    {activeFounder.role}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-mono text-zinc-400 mt-1">
                  {activeFounder.tagline}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {activeFounder.socials.linkedin && (
                  <a
                    href={activeFounder.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${activeFounder.name} LinkedIn Profile`}
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-lg bg-white/[0.06] hover:bg-[#F3E5AB]/15 border border-white/15 hover:border-[#F3E5AB]/45 flex items-center justify-center text-white hover:text-[#F3E5AB] transition-colors active:scale-95"
                    title="LinkedIn Profile"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24Z" />
                    </svg>
                  </a>
                )}
                {activeFounder.socials.email && (
                  <a
                    href={activeFounder.socials.email}
                    aria-label={`Email ${activeFounder.name}`}
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-lg bg-white/[0.06] hover:bg-[#F3E5AB]/15 border border-white/15 hover:border-[#F3E5AB]/45 flex items-center justify-center text-white hover:text-[#F3E5AB] transition-colors active:scale-95"
                    title="Direct Email"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                )}
                {activeFounder.socials.portfolio && (
                  <a
                    href={activeFounder.socials.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${activeFounder.name} Engineering Portfolio`}
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-lg bg-white/[0.06] hover:bg-[#F3E5AB]/15 border border-white/15 hover:border-[#F3E5AB]/45 flex items-center justify-center text-white hover:text-[#F3E5AB] transition-colors active:scale-95"
                    title="Engineering Portfolio"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            <p className="relative z-10 text-sm text-zinc-300 font-sans leading-relaxed">
              {activeFounder.bio}
            </p>

            <div className="relative z-10 pt-2">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-[0.16em] block mb-2.5 font-bold">
                CORE TECHNICAL &amp; STRATEGIC DISCIPLINES
              </span>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono text-zinc-300">
                {activeFounder.disciplines.map((d, dIdx) => (
                  <motion.span
                    key={d}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: dIdx * 0.045, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center gap-3"
                  >
                    <span>{d}</span>
                    {dIdx < activeFounder.disciplines.length - 1 && (
                      <span aria-hidden="true" className="text-[#D4AF37]/60">/</span>
                    )}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
