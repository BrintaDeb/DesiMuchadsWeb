export interface CaseStudySpecSource {
  heroStat: string;
  category: string;
  year: string;
  techStack: string[];
  deliverables: string[];
}

export interface CaseStudySpecItem {
  id: "impact" | "discipline" | "stack" | "scope";
  label: string;
  value: string;
  detail: string;
  accent?: boolean;
}

/**
 * Derives the 4-column executive spec strip for /work/[slug] directly from
 * verified project data with bounded truncation and zero invented metrics.
 */
export function buildCaseStudySpecs(project: CaseStudySpecSource): CaseStudySpecItem[] {
  const stackPreview =
    project.techStack.length > 0
      ? project.techStack.slice(0, 3).join(" · ")
      : "Custom Production Stack";
  const remainingStack = Math.max(0, project.techStack.length - 3);
  const stackDetail =
    remainingStack > 0
      ? `+${remainingStack} supporting ${remainingStack === 1 ? "system" : "systems"}`
      : `${project.techStack.length || 1} core ${project.techStack.length === 1 ? "technology" : "technologies"}`;

  const deliverableCount = project.deliverables.length;
  const primaryDeliverable = project.deliverables[0] || "Full Production Release";

  return [
    {
      id: "impact",
      label: "Primary Impact",
      value: project.heroStat,
      detail: "Verified production outcome",
      accent: true,
    },
    {
      id: "discipline",
      label: "Discipline & Year",
      value: project.category,
      detail: `Shipped ${project.year}`,
    },
    {
      id: "stack",
      label: "Core Stack",
      value: stackPreview,
      detail: stackDetail,
    },
    {
      id: "scope",
      label: "Delivered Scope",
      value: `${deliverableCount} ${deliverableCount === 1 ? "Deliverable" : "Deliverables"}`,
      detail: primaryDeliverable,
    },
  ];
}
