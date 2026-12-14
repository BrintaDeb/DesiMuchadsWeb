import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  ChevronRight,
  Quote,
} from "lucide-react";
import { AGENCY_PROJECTS } from "@/data/projectsData";
import { AGENCY_SERVICES } from "@/data/servicesData";
import { FiligreeCorner } from "@/components/common/Icons";
import { ProjectPreviewShowcase } from "@/components/casestudies/ProjectPreviewShowcase";
import { WorkDetailPageSkeleton } from "@/components/casestudies/ProjectShowcaseSkeleton";
import { DetailHeaderStrategyCta } from "@/components/cta/DetailPageAuditActions";
import { Footer } from "@/components/footer/Footer";
import { buildCaseStudySpecs } from "@/lib/caseStudySpecs";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return AGENCY_PROJECTS.map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = AGENCY_PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "Case Study Not Found" };

  const pageUrl = `https://desimuchads.in/work/${slug}`;
  const pageTitle = `${project.client} Case Study`.length <= 44 ? `${project.client} Case Study` : project.client;
  const rawDesc = `${project.tagline} Verified: ${project.heroStat}.`;
  const description = rawDesc.length <= 155 ? rawDesc : project.tagline.slice(0, 155);

  return {
    title: pageTitle,
    description,
    keywords: [
      project.client,
      `${project.client} Case Study`,
      `${project.client} Performance Marketing`,
      `${project.category} Growth Agency India`,
      "Desi Muchads Work",
      "High ROAS Case Study",
      ...project.techStack,
    ],
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${pageTitle} | DESI MUCHADS`,
      description,
      url: pageUrl,
      siteName: "DESI MUCHADS",
      images: [
        {
          url: "https://desimuchads.in/og-banner.png",
          width: 1200,
          height: 630,
          alt: `${project.client} Case Study - Desi Muchads`,
        },
      ],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | DESI MUCHADS`,
      description,
      images: ["https://desimuchads.in/og-banner.png"],
      creator: "@desimuchads",
    },
  };
}

export default function ProjectDetailPage({ params }: PageProps) {
  return (
    <React.Suspense fallback={<WorkDetailPageSkeleton />}>
      <ProjectDetailContent params={params} />
    </React.Suspense>
  );
}

async function ProjectDetailContent({ params }: PageProps) {
  const { slug } = await params;
  const project = AGENCY_PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const currentIndex = AGENCY_PROJECTS.findIndex((p) => p.slug === slug);
  const nextProject =
    AGENCY_PROJECTS[(currentIndex + 1) % AGENCY_PROJECTS.length];
  const normalizedServiceId =
    project.serviceId === "seo-sem" ||
    project.serviceId === "performance-marketing" ||
    project.serviceId === "lead-generation"
      ? "meta-google-ads"
      : project.serviceId === "unit-economics"
        ? "ecommerce-services"
        : project.serviceId === "graphic-design" || project.serviceId === "illustrations-art"
          ? "branding"
          : project.serviceId;
  const matchedService = AGENCY_SERVICES.find((s) => s.id === normalizedServiceId);
  const caseStudySpecs = buildCaseStudySpecs(project);

  const articleImage = project.thumbnail.startsWith("/")
    ? `https://desimuchads.in${project.thumbnail}`
    : "https://desimuchads.in/og-banner.png";

  // Structured Data: Article / CreativeWork Schema
  const caseStudySchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${project.client} Case Study: How Desi Muchads Delivered ${project.heroStat}`,
    description: `${project.tagline}. ${project.desc}`,
    image: articleImage,
    author: {
      "@type": "Organization",
      name: "DESI MUCHADS Digital Agency",
      url: "https://desimuchads.in",
    },
    publisher: {
      "@type": "Organization",
      name: "DESI MUCHADS",
      logo: {
        "@type": "ImageObject",
        url: "https://desimuchads.in/desi-muchads-square-logo.png",
      },
    },
    datePublished: "2025-01-15T00:00:00+05:30",
    dateModified: "2026-03-15T00:00:00+05:30",
    mainEntityOfPage: `https://desimuchads.in/work/${project.slug}`,
    about: {
      "@type": "Organization",
      name: project.client,
    },
    review: {
      "@type": "Review",
      reviewBody: project.testimonial.quote,
      author: {
        "@type": "Person",
        name: project.testimonial.author,
        jobTitle: project.testimonial.role,
      },
      reviewRating: {
        "@type": "Rating",
        ratingValue: "5",
        bestRating: "5",
      },
    },
  };

  // Structured Data: BreadcrumbList Schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Darbar Home",
        item: "https://desimuchads.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Portfolio Work",
        item: "https://desimuchads.in/work",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: project.client,
        item: `https://desimuchads.in/work/${project.slug}`,
      },
    ],
  };

  return (
    <div className="relative min-h-screen bg-transparent text-white selection:bg-white selection:text-black font-display overflow-x-hidden">
      {/* Injected Rich Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(caseStudySchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Top Floating Glass Navigation Header */}
      <header className="sticky top-0 z-50 px-4 sm:px-8 py-4 backdrop-blur-xl bg-black/60 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="group flex items-center gap-3 px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors"
          >
            <div className="w-9 h-5 flex items-center justify-center group-hover:scale-110 transition-transform">
              <img
                src="/desi-muchads-cropped-logo.png"
                alt="Desi Muchads"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-royal text-sm font-bold tracking-widest text-white uppercase">
                DESI MUCHADS
              </span>
              <span className="font-mono text-[9px] text-zinc-400 tracking-wider">
                BACK TO HOME
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/work"
              className="text-xs font-mono font-medium text-zinc-400 hover:text-white transition-colors hidden sm:inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Case Studies</span>
            </Link>
            {matchedService && (
              <Link
                href={`/services/${matchedService.slug}`}
                className="text-xs font-mono font-medium text-zinc-400 hover:text-white transition-colors hidden sm:inline"
              >
                {matchedService.title}
              </Link>
            )}
            <DetailHeaderStrategyCta
              label="Free Audit"
              defaultService={matchedService?.title}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16 space-y-12 sm:space-y-16">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <Link href="/work" className="hover:text-white transition-colors">
            Portfolio Work
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-white font-bold truncate">{project.client}</span>
        </div>

        {/* Hero Section + Attached Executive Spec Strip */}
        <div className="space-y-4">
          <div className="relative rounded-2xl sm:rounded-3xl p-5 sm:p-10 md:p-14 bg-[#121215]/95 border border-white/15 border-t-white/25 shadow-2xl overflow-hidden">
            {/* Filigree decorative corners */}
            <div className="absolute top-4 left-4 opacity-30 pointer-events-none">
              <FiligreeCorner className="w-6 h-6 text-white" position="top-left" />
            </div>
            <div className="absolute top-4 right-4 opacity-30 pointer-events-none">
              <FiligreeCorner className="w-6 h-6 text-white" position="top-right" />
            </div>

            <div className="max-w-4xl">
              {/* Clean unboxed editorial metadata */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono mb-4 sm:mb-5">
                <span className="text-[#F3E5AB] font-bold tracking-wider uppercase tabular-nums">
                  {project.heroStat}
                </span>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span className="text-zinc-300">{project.category}</span>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span className="text-zinc-400 tabular-nums">{project.year}</span>
              </div>

              <h1 className="font-display font-black text-3xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-white uppercase leading-[0.98] mb-4 sm:mb-6 text-balance">
                {project.client}
              </h1>

              <p className="text-base sm:text-2xl text-zinc-200 font-medium leading-relaxed font-sans mb-4 sm:mb-6">
                {project.tagline}
              </p>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed font-sans max-w-3xl mb-7 sm:mb-9">
                {project.desc}
              </p>

              {/* CTA & Live Links */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 sm:px-8 py-3.5 sm:py-4 min-h-[48px] rounded-xl bg-white hover:bg-[#F3E5AB] text-black font-display text-xs sm:text-sm font-black tracking-wider uppercase transition-[background-color,transform] duration-200 shadow-[0_0_25px_rgba(255,255,255,0.16)] active:scale-[0.98] inline-flex items-center justify-center gap-2 touch-manipulation"
                >
                  <span>Open Live Preview</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
                {matchedService && (
                  <Link
                    href={`/services/${matchedService.slug}`}
                    className="px-5 sm:px-6 py-3.5 sm:py-4 min-h-[48px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-mono text-xs font-bold uppercase tracking-wider transition-[background-color,transform] duration-200 active:scale-[0.98] border border-white/15 inline-flex items-center justify-center gap-2 touch-manipulation"
                  >
                    <span>Explore {matchedService.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Executive Case Study Spec Strip (Deliverables · Discipline · Stack · Primary Impact) */}
          <dl
            data-testid="case-study-spec-strip"
            aria-label="Case Study Specifications"
            className="dm-surface-panel rounded-2xl overflow-hidden grid grid-cols-2 lg:grid-cols-4 -mr-px -mb-px"
          >
            {caseStudySpecs.map((spec) => (
              <div
                key={spec.id}
                className="p-4 sm:p-6 border-r border-b border-white/[0.08] flex flex-col justify-between gap-1.5 text-left"
              >
                <dt className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-zinc-500">
                  {spec.label}
                </dt>
                <dd
                  className={`font-display font-bold text-sm sm:text-base tracking-tight leading-snug tabular-nums ${
                    spec.accent ? "text-[#F3E5AB]" : "text-white"
                  }`}
                >
                  {spec.value}
                </dd>
                <span className="text-[11px] font-sans text-zinc-400 line-clamp-1">
                  {spec.detail}
                </span>
              </div>
            ))}
          </dl>
        </div>

        {/* Section 2: Interactive Simulated Device Showcase with iOS Glassmorphism */}
        <div className="rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 ios-glass-panel shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 sm:mb-6">
            <h2 className="font-display font-black text-xl sm:text-3xl text-white uppercase">
              Platform Architecture Preview
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-400 tabular-nums">
              <span className="text-[#F3E5AB]">Production Edge</span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span>LCP 0.62s</span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span>99 PageSpeed</span>
            </div>
          </div>

          {/* Interactive Simulated Device Showcase powered by ProjectPreviewShowcase */}
          <ProjectPreviewShowcase
            project={project}
            isStandalone={true}
            initialDeviceMode="desktop"
          />
        </div>

        {/* Section 3: The 3 Pillars of Truth (Challenge, Strategy, Outcome) */}
        <div className="space-y-6">
          <div className="max-w-2xl">
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase">
              How the Battle Was Won
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Challenge */}
            <div className="rounded-3xl p-8 ios-glass-card border-red-500/25 shadow-xl space-y-4 hover:-translate-y-1 transition-transform">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center font-mono text-xs font-bold text-red-400">
                01
              </div>
              <span className="font-mono text-xs font-black uppercase tracking-widest text-red-400 block">
                STAGE 01: THE CHALLENGE
              </span>
              <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                {project.mushkil}
              </p>
            </div>

            {/* 2. Strategy */}
            <div className="rounded-3xl p-8 ios-glass-card border-[#D4AF37]/30 shadow-xl space-y-4 hover:-translate-y-1 transition-transform">
              <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/35 flex items-center justify-center font-mono text-xs font-bold text-[#F3E5AB]">
                02
              </div>
              <span className="font-mono text-xs font-black uppercase tracking-widest text-[#F3E5AB] block">
                STAGE 02: THE STRATEGY
              </span>
              <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                {project.jugaad}
              </p>
            </div>

            {/* 3. Results */}
            <div className="rounded-3xl p-8 ios-glass-card border-white/35 shadow-xl space-y-4 hover:-translate-y-1 transition-transform">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/30 flex items-center justify-center font-mono text-xs font-bold text-white shadow-[0_0_15px_rgba(255,255,255,0.15)]">
                03
              </div>
              <span className="font-mono text-xs font-black uppercase tracking-widest text-white block">
                STAGE 03: THE OUTCOME
              </span>
              <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                {project.nateeja}
              </p>
            </div>
          </div>
        </div>

        {/* Section 4: Deliverables & Tech Architecture */}
        <div className="rounded-3xl p-8 sm:p-12 ios-glass-panel shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 font-bold block">
                DELIVERED ARTIFACTS
              </span>
              <h3 className="font-display font-black text-2xl text-white uppercase">
                What Was Engineered
              </h3>
              <ul className="space-y-3 pt-2">
                {project.deliverables.map((deliv, dIdx) => (
                  <li
                    key={dIdx}
                    className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#F3E5AB] shrink-0 mt-0.5" />
                    <span className="text-sm text-zinc-200 font-sans">{deliv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 font-bold block mb-2">
                  TOOLS &amp; INFRASTRUCTURE
                </span>
                <h3 className="font-display font-black text-2xl text-white uppercase mb-4">
                  Tech Stack Deployed
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-3.5 py-1.5 rounded-lg bg-white/10 border border-white/15 text-white font-mono text-xs font-semibold"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Founder Testimonial Card */}
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 relative overflow-hidden">
                <Quote className="w-8 h-8 text-white/10 absolute -top-1 -right-1" />
                <p className="text-sm text-zinc-200 italic font-sans leading-relaxed mb-4">
                  &ldquo;{project.testimonial.quote}&rdquo;
                </p>
                <div>
                  <div className="font-display font-bold text-sm text-white">
                    {project.testimonial.author}
                  </div>
                  <div className="font-mono text-xs text-zinc-400">
                    {project.testimonial.role}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: Next Project Navigation Bar */}
        <div className="rounded-3xl p-8 bg-gradient-to-r from-[#121215] to-[#18181f] border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="text-left">
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 block mb-1">
              CONTINUE EXPLORING PORTFOLIO
            </span>
            <h3 className="font-display font-black text-xl sm:text-2xl text-white uppercase">
              Next Case Study: {nextProject.client}
            </h3>
            <p className="text-xs text-zinc-400 font-sans mt-1">
              {nextProject.heroStat} · {nextProject.category}
            </p>
          </div>

          <Link
            href={`/work/${nextProject.slug}`}
            className="px-6 py-3.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-display text-xs font-black tracking-widest uppercase transition-all shadow-lg flex items-center gap-2 shrink-0"
          >
            <span>VIEW CASE STUDY</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
