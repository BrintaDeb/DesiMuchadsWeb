"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/footer/Footer";
import { BrandKundliModal } from "@/components/kundli/BrandKundliModal";
import { FounderSlideCarousel } from "@/components/about/FounderSlideCarousel";
import {
  AboutHeroMedallion,
  AboutMetricStrip,
} from "@/components/about/AboutHeroInteractive";
import { InteractiveStoryTimeline } from "@/components/about/InteractiveStoryTimeline";
import { HonorSealInteractive } from "@/components/about/HonorSealInteractive";
import { sound } from "@/lib/sound";

interface TeamMember {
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

const TEAM_ROSTER: TeamMember[] = [
  {
    id: 1,
    name: "Rahul Datta",
    role: "CEO",
    tagline: "Agency Vision, Client Scaling Strategy & Executive Leadership",
    bio: "Directs overarching agency strategy, high-growth client partnerships, and market expansion. Leads enterprise acquisitions and scaling roadmaps.",
    avatar: "/team/rahul-datta.png",
    tileBgClass: "bg-black",
    badge: "CHIEF EXECUTIVE OFFICER",
    disciplines: ["Executive Leadership", "Growth Strategy", "Client Partnerships", "Brand Scaling"],
    socials: {
      linkedin: "https://www.linkedin.com/company/desi-muchads",
      email: "mailto:rahuldesimuchads@gmail.com",
    },
  },
  {
    id: 2,
    name: "Brinta Deb",
    role: "CTO",
    tagline: "Fullstack Engineering, Conversion Architecture & Systems",
    bio: "Architects high-performance Next.js web applications, sub-second conversion engines, and server-side ad tracking systems. Leads fullstack engineering and digital infrastructure.",
    avatar: "/team/brinta-deb.webp",
    tileBgClass: "bg-black",
    badge: "CHIEF TECHNOLOGY OFFICER",
    disciplines: ["Next.js App Router", "Fullstack Engineering", "Conversion Architecture", "Performance Systems"],
    socials: {
      linkedin: "https://www.linkedin.com/company/desi-muchads",
      email: "mailto:brintadesimuchads@gmail.com",
      portfolio: "https://brinta-deb-portfolio.onrender.com",
    },
  },
  {
    id: 3,
    name: "Omkar Dutta",
    role: "CFO",
    tagline: "Capital Allocation, Unit Economics & Financial Governance",
    bio: "Oversees financial strategy, client ROI auditing, and unit economics. Ensures every marketing rupee spent yields measurable contribution margins and compounding returns.",
    avatar: "/team/omkar-dutta.webp",
    badge: "CHIEF FINANCIAL OFFICER",
    disciplines: ["Financial Strategy", "Unit Economics", "Profitability Audits", "Capital Allocation"],
    socials: {
      linkedin: "https://www.linkedin.com/in/reodomkar",
      email: "mailto:thedesimuchads@gmail.com?subject=CFO%20Financial%20Audit%20-%20Omkar%20Dutta",
    },
  },
];

export default function AboutPage() {
  const [isKundliOpen, setIsKundliOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-transparent text-white font-sans selection:bg-white selection:text-black relative overflow-x-hidden">
      {/* 1. Header Navigation */}
      <Navbar onOpenKundli={() => setIsKundliOpen(true)} />

      <main>
      {/* 2. Monumental Interactive Hero Section */}
      <section className="relative pt-28 sm:pt-36 pb-14 sm:pb-24 border-b border-white/10 overflow-hidden dm-page-hero-aura">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 mb-6 sm:mb-8 uppercase tracking-wider">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
            <span className="text-white font-bold">About Us &amp; Leadership</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-10 items-center">
            <div className="max-w-3xl text-left">
              <h1 className="font-display font-bold text-4xl sm:text-6xl md:text-7xl tracking-tight text-white uppercase leading-[0.96] text-balance">
                <span className="block overflow-hidden">
                  <motion.span
                    className="inline-block dm-display-heading"
                    initial={prefersReducedMotion ? false : { y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  >
                    Personal Scale.
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    className="inline-block text-zinc-500"
                    initial={prefersReducedMotion ? false : { y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  >
                    Serious Craft.
                  </motion.span>
                </span>
              </h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 sm:mt-5 text-sm sm:text-lg text-zinc-300/90 font-light leading-relaxed font-sans max-w-xl"
              >
                An independent growth and engineering collective built on senior execution, bespoke code, and measurable ROI.
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { scaleX: 0, originX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="dm-gilded-rule max-w-md mt-6 sm:mt-7"
                aria-hidden="true"
              />
            </div>

            {/* Interactive 3D-Tilting Studio Brass Medallion */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            >
              <AboutHeroMedallion />
            </motion.div>
          </div>

          {/* 4 Interactive Spotlight & Animated Impact Metrics */}
          <AboutMetricStrip />
        </div>
      </section>

      {/* 3. Two-Year Success Story (2024 – 2026) Scroll-Linked Interactive Timeline */}
      <InteractiveStoryTimeline />

      {/* 4. Executive Leadership */}
      <section id="team" className="py-12 sm:py-22 max-w-7xl mx-auto px-4 sm:px-6 border-b border-white/[0.08] text-left">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-14 gap-4"
        >
          <div className="max-w-xl">
            <h2 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight text-white leading-tight">
              Leadership
            </h2>
            <p className="mt-2 text-sm text-zinc-400 font-light font-sans">
              Direct founder accountability on every partner account.
            </p>
          </div>
        </motion.div>

        <FounderSlideCarousel founders={TEAM_ROSTER} />
      </section>

      {/* 5. Philosophy & Interactive Brass Seal Of Honor */}
      <section className="py-12 sm:py-22 max-w-7xl mx-auto px-4 sm:px-6 border-b border-white/[0.08] text-left">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="p-6 sm:p-10 rounded-3xl dm-surface-panel relative overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center relative z-10">
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display font-bold text-2xl sm:text-4xl uppercase tracking-tight text-white leading-tight text-balance">
                The Moustache As A Seal Of Honor.
              </h2>
              <p className="text-zinc-400 font-sans font-light text-sm sm:text-base leading-relaxed">
                In Indian tradition, the <em className="not-italic text-zinc-200">Muchh</em> represents kept word and pride in one&apos;s craft. We operate with that same personal accountability across every campaign and line of code.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sound.playChime();
                    setIsKundliOpen(true);
                  }}
                  className="px-6 py-3 min-h-[44px] rounded-xl bg-white hover:bg-[#F3E5AB] text-black font-display text-xs font-bold tracking-wider uppercase transition-[background-color,transform] duration-200 active:scale-[0.98] cursor-pointer touch-manipulation"
                >
                  Request Audit
                </button>
                <Link
                  href="/work"
                  className="px-6 py-3 min-h-[44px] rounded-xl bg-transparent hover:bg-white/[0.06] text-zinc-200 hover:text-white font-mono text-xs uppercase tracking-wider transition-[background-color,color,transform] duration-200 active:scale-[0.98] border border-white/15 flex items-center gap-1.5 touch-manipulation"
                >
                  <span>View Work</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <HonorSealInteractive />
          </div>
        </motion.div>
      </section>
      </main>

      {/* 6. Footer */}
      <Footer onOpenKundli={() => setIsKundliOpen(true)} />

      {/* 7. Brand Kundli Audit Modal */}
      <BrandKundliModal isOpen={isKundliOpen} onClose={() => setIsKundliOpen(false)} />
    </div>
  );
}
