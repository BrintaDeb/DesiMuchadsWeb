"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, Sparkles } from "lucide-react";
import type { ProjectItem } from "@/data/projectsData";
import { buildDossierHighlights } from "@/lib/projectModalNav";
import { sound } from "@/lib/sound";

interface ProjectDossierPanelProps {
  project: ProjectItem;
  onNavigateDetail?: () => void;
}

/**
 * Shared royal-burgundy velvet Strategic Dossier panel used inside both
 * the homepage and /work case study modals.
 */
export function ProjectDossierPanel({
  project,
  onNavigateDetail,
}: ProjectDossierPanelProps) {
  const highlights = buildDossierHighlights(project);

  return (
    <div
      data-testid="project-dossier-panel"
      className="h-full overflow-y-auto overscroll-contain p-5 sm:p-8 lg:p-10 space-y-7 text-left bg-gradient-to-b from-[#1f060f] via-[#19050c] to-[#120308] font-sans"
    >
      {/* Header & Executive Action Bar */}
      <div className="border-b border-[#F1C5C9]/18 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em]">
            <span className="text-[#C8E61C] font-bold">{project.category}</span>
            <span className="text-[#F1C5C9]/35">&middot;</span>
            <span className="text-[#F1C5C9]/75">{project.year || "2026"}</span>
          </div>
          <h2 className="font-display font-black text-2xl sm:text-4xl uppercase text-[#FFF6F7] tracking-tight">
            {project.client}
          </h2>
          <p className="text-xs sm:text-sm text-[#F1C5C9]/82 font-sans leading-relaxed">
            {project.desc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sound.playChime()}
              className="px-4 py-2.5 min-h-[42px] rounded-xl bg-gradient-to-b from-[#FFF6F7] to-[#F1C5C9] hover:from-[#D7F338] hover:to-[#C8E61C] text-[#240711] font-display font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-[0_8px_24px_rgba(241,197,201,0.2)] transition-all"
            >
              <span>Launch Live</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <Link
            href={`/work/${project.slug}`}
            onClick={() => onNavigateDetail?.()}
            className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#380c1b] hover:bg-[#5E1A2E] border border-[#F1C5C9]/24 hover:border-[#C8E61C]/65 text-[#FFF6F7] font-mono text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-all"
          >
            <span>Full Case Study</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 4-Column Executive Highlight Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {highlights.map((item) => (
          <div
            key={item.label}
            className="p-4 rounded-2xl bg-[#2b0915]/90 border border-[#F1C5C9]/16 space-y-1"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F1C5C9]/65 block">
              {item.label}
            </span>
            <span className="font-display font-bold text-sm sm:text-base text-[#FFF6F7] leading-snug block">
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* 3 Classical Challenge / Strategy / Outcome Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="p-5 rounded-2xl bg-[#2b0915]/88 border border-[#F1C5C9]/22 space-y-2.5">
          <span className="font-mono text-[10.5px] text-[#F1C5C9] font-bold uppercase tracking-[0.16em] block">
            01. The Bottleneck
          </span>
          <p className="text-xs sm:text-sm text-[#FFF6F7]/85 leading-relaxed font-sans">
            {project.mushkil}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#2b0915]/88 border border-[#D4AF37]/28 space-y-2.5">
          <span className="font-mono text-[10.5px] text-[#F3E5AB] font-bold uppercase tracking-[0.16em] block">
            02. The Strategy Fix
          </span>
          <p className="text-xs sm:text-sm text-[#FFF6F7]/85 leading-relaxed font-sans">
            {project.jugaad}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#2b0915]/88 border border-[#C8E61C]/34 space-y-2.5">
          <span className="font-mono text-[10.5px] text-[#C8E61C] font-bold uppercase tracking-[0.16em] block">
            03. Measured Outcome
          </span>
          <p className="text-xs sm:text-sm text-[#FFF6F7]/88 leading-relaxed font-sans">
            {project.nateeja}
          </p>
        </div>
      </div>

      {/* Deliverables & Tech Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {project.deliverables?.length > 0 && (
          <div className="p-5 sm:p-6 rounded-2xl bg-[#260812]/88 border border-[#F1C5C9]/16 space-y-3">
            <h3 className="font-display font-bold text-xs sm:text-sm text-[#FFF6F7] uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#C8E61C]" />
              <span>Key Deliverables</span>
            </h3>
            <ul className="space-y-2">
              {project.deliverables.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F1C5C9]/88 leading-relaxed"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8E61C] mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="p-5 sm:p-6 rounded-2xl bg-[#260812]/88 border border-[#F1C5C9]/16 space-y-3">
          <h3 className="font-display font-bold text-xs sm:text-sm text-[#FFF6F7] uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F3E5AB]" />
            <span>Technologies &amp; Disciplines</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech, tIdx) => (
              <span
                key={tIdx}
                className="px-3 py-1.5 rounded-lg bg-[#3a0d1d] border border-[#F1C5C9]/18 text-xs font-mono text-[#FFF6F7]/90"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Client Testimonial Quote */}
      {project.testimonial && (
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#340b19]/90 to-[#220610]/95 border border-[#F1C5C9]/20 space-y-3">
          <p className="text-sm sm:text-base text-[#FFF6F7] italic font-sans leading-relaxed">
            &ldquo;{project.testimonial.quote}&rdquo;
          </p>
          <div>
            <span className="font-display font-bold text-xs text-[#C8E61C] uppercase tracking-wider block">
              {project.testimonial.author}
            </span>
            <span className="text-[11px] font-mono text-[#F1C5C9]/70 block">
              {project.testimonial.role}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
