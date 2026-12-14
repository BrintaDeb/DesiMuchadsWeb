"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { CustomCursor } from "@/components/common/CustomCursor";
import { SutraProgressMeter } from "@/components/common/SutraProgressMeter";
import { Preloader } from "@/components/preloader/Preloader";
import { shouldBypassPreloader } from "@/components/preloader/preloaderTimeline";
import { Navbar } from "@/components/navigation/Navbar";
import { HeroSection } from "@/components/hero/HeroSection";
import { ClientsTrustStrip } from "@/components/clients/ClientsTrustStrip";
import { Footer } from "@/components/footer/Footer";
import { ProposalFloatingBar } from "@/components/proposal/ProposalFloatingBar";
import { SectionDivider } from "@/components/common/SectionDivider";
import { StardustCursorTrail } from "@/components/common/StardustCursorTrail";
import { BreydaqsButton } from "@/components/common/BreydaqsButton";
import { WorkAutoCarousel } from "@/components/work/WorkAutoCarousel";
import { ServicesSlideCarousel } from "@/components/services/ServicesSlideCarousel";
import { AGENCY_PROJECTS, ProjectItem } from "@/data/projectsData";
import { AGENCY_SERVICES } from "@/data/servicesData";
import { sound } from "@/lib/sound";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

const BrandKundliModal = dynamic(
  () => import("@/components/kundli/BrandKundliModal").then((m) => m.BrandKundliModal),
  { ssr: false }
);
const ProjectPreviewShowcase = dynamic(
  () => import("@/components/casestudies/ProjectPreviewShowcase").then((m) => m.ProjectPreviewShowcase),
  { ssr: false }
);
const Two26ServicesRibbonSection = dynamic(
  () => import("@/components/services/Two26ServicesRibbonSection").then((m) => m.Two26ServicesRibbonSection),
  { ssr: false }
);
const DevStackGuruSection = dynamic(
  () => import("@/components/services/DevStackGuruSection").then((m) => m.DevStackGuruSection),
  { ssr: false }
);

export default function Home() {
  const prefersReduced = useReducedMotion();
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [isKundliOpen, setIsKundliOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  useBodyScrollLock(Boolean(activeProject));

  const markPreloaderDone = useCallback(() => {
    setPreloaderDone(true);
    try {
      sessionStorage.setItem("dm_intro_seen", "1");
    } catch {
      // Ignore storage restrictions in private browsing
    }
  }, []);

  useEffect(() => {
    if (!activeProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveProject(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeProject]);

  // Ensure direct section hash links (#work), ?autostart=1, or repeat same-session visits land immediately
  useEffect(() => {
    let seenBefore = false;
    try {
      seenBefore = sessionStorage.getItem("dm_intro_seen") === "1";
    } catch {
      seenBefore = false;
    }
    const shouldBypass =
      seenBefore || shouldBypassPreloader(window.location.search, window.location.hash);
    if (!shouldBypass) return;
    const hash = window.location.hash?.replace("#", "");
    const raf = requestAnimationFrame(() => {
      if (!preloaderDone) {
        setPreloaderDone(true);
      }
    });
    const timer = hash
      ? setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 180)
      : null;
    return () => {
      cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
    };
  }, [preloaderDone]);

  const sectionHeaderMotion = prefersReduced
    ? { initial: { opacity: 1, y: 0 }, whileInView: { opacity: 1, y: 0 } }
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.4 } as const,
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <SmoothScrollProvider>
      {/* Custom dual cursor with 'INSPECT • EXPLORE' stamp */}
      <CustomCursor />

      {/* Fixed right-edge scroll-linked progress meter */}
      <SutraProgressMeter />

      {/* Theatrical Preloader */}
      {!preloaderDone && (
        <Preloader onComplete={markPreloaderDone} />
      )}

      {/* Main Experience Container (no scale transform on fixed-nav ancestor) */}
      <div
        className={`relative w-full max-w-full overflow-x-clip transition-opacity duration-700 ease-out bg-transparent text-[#e8e8e3] ${preloaderDone ? "opacity-100" : "opacity-90"
          }`}
      >
        {/* Architectural Navigation Bar */}
        <Navbar onOpenKundli={() => setIsKundliOpen(true)} />

        <main className="relative flex flex-col w-full">
          {/* Section 1: Bitwip-Inspired Kinetic Lockup + Moustache Drop Centerpiece */}
          <HeroSection
            onOpenKundli={() => setIsKundliOpen(true)}
            onSelectProject={(proj) => {
              sound.playChime();
              setActiveProject(proj);
            }}
            heroReady={preloaderDone}
          />

          {/* Section 2: Services Showcase */}
          <section id="services" className="relative w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-22 scroll-mt-24 overflow-hidden">
            {/* Subtle Ambient Rose-Blush & Gold Velvet Stage Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[min(90vw,700px)] h-64 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(241,197,201,0.09)_0%,rgba(212,175,55,0.05)_48%,transparent_72%)] blur-3xl"
            />

            <motion.div
              {...sectionHeaderMotion}
              className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 border-b border-[#F1C5C9]/[0.16] pb-6"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#C8E61C]/90 mb-2 tabular-nums">
                  01 &middot; Capabilities
                </p>
                <h2 className="dm-display-heading font-display font-bold text-3xl sm:text-5xl uppercase tracking-[-0.02em]">
                  What We Do
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-[0.2em] text-[#F1C5C9]/80 tabular-nums">
                  {AGENCY_SERVICES.length} Core Disciplines
                </span>
                <BreydaqsButton href="/services" variant="white">
                  ALL SERVICES
                </BreydaqsButton>
              </div>
            </motion.div>

            <div className="relative z-10">
              <ServicesSlideCarousel
                services={AGENCY_SERVICES}
                onOpenKundli={() => setIsKundliOpen(true)}
              />
            </div>
          </section>

          <SectionDivider />

          {/* Section 3: Flagship Works & Projects Preview */}
          <section id="work" className="relative w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-24 scroll-mt-24 dm-scroll-reveal">
            <motion.div
              {...sectionHeaderMotion}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-10 border-b border-[#F1C5C9]/[0.16] pb-5 sm:pb-6"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#C8E61C]/90 mb-2 tabular-nums">
                  02 &middot; Selected Work
                </p>
                <h2 className="dm-display-heading font-display font-bold text-3xl sm:text-5xl uppercase tracking-[-0.02em]">
                  Selected Work
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-[0.2em] text-[#F1C5C9]/80 tabular-nums">
                  {AGENCY_PROJECTS.length} Flagships Shipped
                </span>
                <BreydaqsButton href="/work" variant="white">
                  VIEW ALL WORK
                </BreydaqsButton>
              </div>
            </motion.div>

            {/* Interactive 3D Auto-Slide Carousel for Featured Works */}
            <div className="w-full py-4">
              <WorkAutoCarousel
                projects={AGENCY_PROJECTS}
                onOpenPreview={(proj) => {
                  sound.playChime();
                  setActiveProject(proj);
                }}
              />
            </div>
          </section>

          <SectionDivider />

          {/* Section 4: Scroll-Drawn White Services Ribbon Showcase */}
          <Two26ServicesRibbonSection />

          <SectionDivider />

          {/* Section 5: Engineering & Growth Tech Stack In Orbit */}
          <section className="relative w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-10 sm:py-16 lg:py-20">
            <DevStackGuruSection />
          </section>

          <SectionDivider />

          {/* Section 7: Category Leaders & Trusted Partners (Below Character Art) */}
          <ClientsTrustStrip />
        </main>

        {/* Section 8: Wordmark & Architecture Footer */}
        <Footer onOpenKundli={() => setIsKundliOpen(true)} />

        {/* Persistent Floating Bottom Proposal Drawer */}
        <ProposalFloatingBar />
      </div>

      {/* Global Interactive Project Preview Modal Shell */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-preview-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              sound.playPluck(120);
              setActiveProject(null);
            }
          }}
          className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-xl flex items-center justify-center p-0 sm:p-4 md:p-6 animate-in fade-in duration-200 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-7xl h-[100dvh] sm:h-[90vh] flex flex-col rounded-none sm:rounded-2xl ios-glass-panel text-white overflow-hidden shadow-[0_35px_100px_rgba(0,0,0,0.98)] border-0 sm:border sm:border-white/20 cursor-default"
          >
            <div className="px-4 sm:px-6 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-3 border-b border-white/15 bg-white/[0.04] backdrop-blur-md flex items-center justify-between gap-4 font-mono shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span id="home-preview-title" className="font-display font-bold text-xs sm:text-sm uppercase tracking-[0.14em] text-white truncate">
                  {activeProject.client}
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-white/25">
                  &middot;
                </span>
                <span className="hidden sm:inline-block text-[11px] uppercase tracking-[0.18em] text-[#F3E5AB]/80 shrink-0">
                  {activeProject.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="px-3.5 min-h-[44px] min-w-[44px] rounded-lg bg-white/10 hover:bg-[#F3E5AB] hover:text-[#09090b] active:scale-[0.98] transition-all text-xs font-mono tracking-[0.12em] cursor-pointer shrink-0 touch-manipulation"
              >
                CLOSE ✕
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <ProjectPreviewShowcase
                project={activeProject}
                onClose={() => setActiveProject(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Free Brand Growth Audit 3-Step Wizard Modal */}
      <BrandKundliModal
        isOpen={isKundliOpen}
        onClose={() => setIsKundliOpen(false)}
      />

      {/* Liquid Platinum Stardust Particle Cursor Trail */}
      <StardustCursorTrail />
    </SmoothScrollProvider>
  );
}
