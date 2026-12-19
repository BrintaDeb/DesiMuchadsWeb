"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { SutraProgressMeter } from "@/components/common/SutraProgressMeter";
import { Preloader } from "@/components/preloader/Preloader";
import { shouldBypassPreloader } from "@/components/preloader/preloaderTimeline";
import { Navbar } from "@/components/navigation/Navbar";
import { HeroSection } from "@/components/hero/HeroSection";
import { ClientsTrustStrip } from "@/components/clients/ClientsTrustStrip";
import { Footer } from "@/components/footer/Footer";
import { ProposalFloatingBar } from "@/components/proposal/ProposalFloatingBar";
import { SectionDivider } from "@/components/common/SectionDivider";
import { BreydaqsButton } from "@/components/common/BreydaqsButton";
import { WorkAutoCarousel } from "@/components/work/WorkAutoCarousel";
import { ServicesSlideCarousel } from "@/components/services/ServicesSlideCarousel";
import { AGENCY_PROJECTS, ProjectItem } from "@/data/projectsData";
import { AGENCY_SERVICES } from "@/data/servicesData";
import type { ProjectModalTab } from "@/lib/projectModalNav";
import { sound } from "@/lib/sound";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

const BrandKundliModal = dynamic(
  () => import("@/components/kundli/BrandKundliModal").then((m) => m.BrandKundliModal),
  { ssr: false }
);
const ProjectModalShell = dynamic(
  () => import("@/components/casestudies/ProjectModalShell").then((m) => m.ProjectModalShell),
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
  const [activeModalTab, setActiveModalTab] = useState<ProjectModalTab>("preview");

  useBodyScrollLock(Boolean(activeProject));

  const markPreloaderDone = useCallback(() => {
    setPreloaderDone(true);
    try {
      sessionStorage.setItem("dm_intro_seen", "1");
    } catch {
      // Ignore storage restrictions in private browsing
    }
  }, []);

  const handleOpenProject = useCallback((proj: ProjectItem) => {
    sound.playChime();
    setActiveProject(proj);
    setActiveModalTab("preview");
  }, []);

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
            onSelectProject={handleOpenProject}
            heroReady={preloaderDone}
          />

          {/* Section 2: Services Showcase */}
          <section id="services" className="relative w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-22 scroll-mt-24 overflow-hidden">
            {/* Subtle Ambient Rose-Blush & Gold Velvet Stage Glow (desktop only) */}
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[min(90vw,700px)] h-64 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(241,197,201,0.09)_0%,rgba(212,175,55,0.05)_48%,transparent_72%)] blur-3xl"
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
                onOpenPreview={handleOpenProject}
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

      {/* Global Interactive Project Preview & Strategic Dossier Modal */}
      <ProjectModalShell
        projects={AGENCY_PROJECTS}
        activeProject={activeProject}
        activeTab={activeModalTab}
        onChangeTab={setActiveModalTab}
        onSelectProject={(proj) => setActiveProject(proj)}
        onClose={() => setActiveProject(null)}
        ariaLabelledBy="home-preview-title"
      />

      {/* Free Brand Growth Audit 3-Step Wizard Modal */}
      <BrandKundliModal
        isOpen={isKundliOpen}
        onClose={() => setIsKundliOpen(false)}
      />
    </SmoothScrollProvider>
  );
}
