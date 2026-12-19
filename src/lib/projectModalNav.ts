import type { ProjectItem } from "@/data/projectsData";

export type ProjectModalTab = "preview" | "theory";

export interface ModalNavState {
  currentIndex: number;
  total: number;
  positionLabel: string;
  hasMultiple: boolean;
  prevIndex: number;
  nextIndex: number;
}

/**
 * Safely wraps a project index inside [0, total - 1] for Next/Prev browsing
 * inside the interactive case study modal.
 */
export function wrapProjectIndex(index: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const safeTotal = Math.floor(total);
  const safeIndex = Math.trunc(Number.isFinite(index) ? index : 0);
  return ((safeIndex % safeTotal) + safeTotal) % safeTotal;
}

/**
 * Computes Prev/Next navigation pointers and a zero-padded display counter
 * (e.g. "01 / 10") for the active project in the modal.
 */
export function computeModalNavState(
  projects: readonly ProjectItem[],
  activeProject: ProjectItem | null
): ModalNavState {
  const total = projects.length;
  if (total === 0 || !activeProject) {
    return {
      currentIndex: 0,
      total: 0,
      positionLabel: "00 / 00",
      hasMultiple: false,
      prevIndex: 0,
      nextIndex: 0,
    };
  }

  const foundIndex = projects.findIndex((p) => p.id === activeProject.id);
  const currentIndex = foundIndex >= 0 ? foundIndex : 0;
  const padWidth = Math.max(2, String(total).length);

  return {
    currentIndex,
    total,
    positionLabel: `${String(currentIndex + 1).padStart(padWidth, "0")} / ${String(total).padStart(padWidth, "0")}`,
    hasMultiple: total > 1,
    prevIndex: wrapProjectIndex(currentIndex - 1, total),
    nextIndex: wrapProjectIndex(currentIndex + 1, total),
  };
}

/**
 * Guards modal keyboard navigation so ArrowLeft/ArrowRight never hijack text
 * inputs, selects, or editable fields inside the dialog.
 */
export function shouldHandleModalArrowKey(
  key: string,
  targetTagName?: string | null,
  isContentEditable?: boolean
): "prev" | "next" | null {
  if (isContentEditable) return null;
  const tag = (targetTagName || "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "OPTION") {
    return null;
  }
  if (key === "ArrowLeft") return "prev";
  if (key === "ArrowRight") return "next";
  return null;
}

/**
 * Returns the compact 4-item executive summary specs rendered in the modal
 * Strategic Dossier tab.
 */
export function buildDossierHighlights(project: ProjectItem) {
  return [
    { label: "Headline Lift", value: project.heroStat || "Verified Launch" },
    { label: "Discipline", value: project.category || "Full-Stack Growth" },
    { label: "Year", value: project.year || "2026" },
    { label: "Stack Depth", value: `${project.techStack.length} Technologies` },
  ];
}
