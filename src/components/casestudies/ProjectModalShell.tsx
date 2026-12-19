"use client";

import React, { useEffect } from "react";
import { ChevronLeft, ChevronRight, Compass, Eye, X } from "lucide-react";
import type { ProjectItem } from "@/data/projectsData";
import {
  computeModalNavState,
  shouldHandleModalArrowKey,
  type ProjectModalTab,
} from "@/lib/projectModalNav";
import { ProjectPreviewShowcase } from "@/components/casestudies/ProjectPreviewShowcase";
import { ProjectDossierPanel } from "@/components/casestudies/ProjectDossierPanel";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";

interface ProjectModalShellProps {
  projects: readonly ProjectItem[];
  activeProject: ProjectItem | null;
  activeTab: ProjectModalTab;
  onChangeTab: (tab: ProjectModalTab) => void;
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
  ariaLabelledBy?: string;
}

/**
 * Shared royal-burgundy velvet interactive case study modal with:
 * - Zero-reload Previous / Next project navigation + counter (keyboard ArrowLeft/ArrowRight supported)
 * - Dual-mode "Live View" | "Strategic Dossier" switcher on both homepage and /work
 * - Responsive mobile bottom-safe chrome without heavy blur stacking
 */
export function ProjectModalShell({
  projects,
  activeProject,
  activeTab,
  onChangeTab,
  onSelectProject,
  onClose,
  ariaLabelledBy = "dm-project-modal-title",
}: ProjectModalShellProps) {
  const nav = computeModalNavState(projects, activeProject);

  useEffect(() => {
    if (!activeProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (!nav.hasMultiple) return;
      const target = e.target as HTMLElement | null;
      const dir = shouldHandleModalArrowKey(
        e.key,
        target?.tagName,
        target?.isContentEditable
      );
      if (dir === "prev") {
        sound.playPluck(160);
        haptics.selection();
        onSelectProject(projects[nav.prevIndex]);
      } else if (dir === "next") {
        sound.playPluck(180);
        haptics.selection();
        onSelectProject(projects[nav.nextIndex]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeProject, nav.hasMultiple, nav.nextIndex, nav.prevIndex, onClose, onSelectProject, projects]);

  if (!activeProject) return null;

  const handleStep = (dir: "prev" | "next") => {
    if (!nav.hasMultiple) return;
    sound.playPluck(dir === "prev" ? 160 : 185);
    haptics.selection();
    onSelectProject(projects[dir === "prev" ? nav.prevIndex : nav.nextIndex]);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      data-testid="project-modal-shell"
      data-project-slug={activeProject.slug}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          sound.playPluck(120);
          onClose();
        }
      }}
      className="fixed inset-0 z-[150] bg-[#140309]/92 sm:backdrop-blur-md flex items-center justify-center p-0 sm:p-4 md:p-6 animate-in fade-in duration-150 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-7xl h-[100dvh] sm:h-[90vh] flex flex-col rounded-none sm:rounded-3xl bg-[#210610] text-[#FFF6F7] overflow-hidden shadow-[0_32px_96px_rgba(10,1,5,0.96)] border-0 sm:border sm:border-[#F1C5C9]/24 cursor-default"
      >
        {/* Header Bar: Project Identity + Prev/Next Switcher + Dual View Tabs */}
        <div className="px-3 sm:px-5 py-2.5 pt-[max(0.65rem,env(safe-area-inset-top))] sm:pt-3 border-b border-[#F1C5C9]/18 bg-[#2c0916]/95 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0 max-w-[60vw] sm:max-w-xs lg:max-w-sm">
            <span
              id={ariaLabelledBy}
              className="font-display font-black text-xs sm:text-sm uppercase tracking-wider text-[#FFF6F7] truncate"
            >
              {activeProject.client}
            </span>
            <span className="hidden md:inline-block px-2 py-0.5 rounded-full bg-[#3c0f20] border border-[#F1C5C9]/18 text-[10px] font-mono text-[#F1C5C9]/80 shrink-0">
              {activeProject.category}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
            {/* Prev / Next Project Stepper */}
            {nav.hasMultiple && (
              <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-xl bg-[#19040c] border border-[#F1C5C9]/18">
                <button
                  type="button"
                  data-testid="modal-prev-project"
                  onClick={() => handleStep("prev")}
                  aria-label="Previous project"
                  className="w-8 h-8 rounded-lg text-[#F1C5C9] hover:text-[#240711] hover:bg-[#C8E61C] flex items-center justify-center transition-colors cursor-pointer touch-manipulation"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span
                  data-testid="modal-project-counter"
                  className="px-1.5 font-mono text-[10.5px] font-bold text-[#F3E5AB] tabular-nums"
                >
                  {nav.positionLabel}
                </span>
                <button
                  type="button"
                  data-testid="modal-next-project"
                  onClick={() => handleStep("next")}
                  aria-label="Next project"
                  className="w-8 h-8 rounded-lg text-[#F1C5C9] hover:text-[#240711] hover:bg-[#C8E61C] flex items-center justify-center transition-colors cursor-pointer touch-manipulation"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Dual Mode Switcher: Live View vs Strategic Dossier */}
            <div className="flex items-center p-0.5 rounded-xl bg-[#19040c] border border-[#F1C5C9]/18">
              <button
                type="button"
                data-testid="modal-tab-preview"
                aria-pressed={activeTab === "preview"}
                onClick={() => {
                  sound.playPluck(140);
                  onChangeTab("preview");
                }}
                className={`px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-[10.5px] sm:text-xs font-mono font-bold uppercase transition-colors duration-75 flex items-center gap-1.5 cursor-pointer touch-manipulation ${
                  activeTab === "preview"
                    ? "bg-[#C8E61C] text-[#240711] shadow"
                    : "text-[#F1C5C9]/75 hover:text-white"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="sm:hidden">View</span>
                <span className="hidden sm:inline">Live View</span>
              </button>
              <button
                type="button"
                data-testid="modal-tab-theory"
                aria-pressed={activeTab === "theory"}
                onClick={() => {
                  sound.playPluck(160);
                  onChangeTab("theory");
                }}
                className={`px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-[10.5px] sm:text-xs font-mono font-bold uppercase transition-colors duration-75 flex items-center gap-1.5 cursor-pointer touch-manipulation ${
                  activeTab === "theory"
                    ? "bg-[#F1C5C9] text-[#240711] shadow"
                    : "text-[#F1C5C9]/75 hover:text-white"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="sm:hidden">Dossier</span>
                <span className="hidden sm:inline">Strategic Dossier</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project modal"
              className="px-2.5 sm:px-3 min-h-[36px] min-w-[36px] rounded-lg bg-[#3c0f20] hover:bg-[#F1C5C9] text-[#FFF6F7] hover:text-[#240711] border border-[#F1C5C9]/22 transition-colors text-xs font-mono font-bold flex items-center justify-center gap-1 cursor-pointer touch-manipulation"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CLOSE</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-hidden bg-[#17040b]">
          {activeTab === "preview" ? (
            <ProjectPreviewShowcase
              key={activeProject.id}
              project={activeProject}
              onClose={onClose}
            />
          ) : (
            <ProjectDossierPanel
              project={activeProject}
              onNavigateDetail={onClose}
            />
          )}
        </div>

        {/* Compact Mobile Bottom Project Switcher */}
        {nav.hasMultiple && (
          <div className="sm:hidden px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] border-t border-[#F1C5C9]/16 bg-[#2c0916]/95 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleStep("prev")}
              aria-label="Previous project"
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#3c0f20] border border-[#F1C5C9]/18 text-[#FFF6F7] font-mono text-[11px] uppercase flex items-center justify-center gap-1 active:scale-95 transition-transform touch-manipulation"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <span className="font-mono text-[11px] font-bold text-[#F3E5AB] tabular-nums px-2">
              {nav.positionLabel}
            </span>
            <button
              type="button"
              onClick={() => handleStep("next")}
              aria-label="Next project"
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#3c0f20] border border-[#F1C5C9]/18 text-[#FFF6F7] font-mono text-[11px] uppercase flex items-center justify-center gap-1 active:scale-95 transition-transform touch-manipulation"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
