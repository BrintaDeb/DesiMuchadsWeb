import type { ProjectItem } from "@/data/projectsData";

export type HomepageWorkFilterId = "all" | "web" | "growth" | "branding" | "commerce";

export interface HomepageWorkFilterOption {
  id: HomepageWorkFilterId;
  label: string;
}

export const HOMEPAGE_WORK_FILTERS: HomepageWorkFilterOption[] = [
  { id: "all", label: "All Flagships" },
  { id: "web", label: "Web & Apps" },
  { id: "growth", label: "Performance" },
  { id: "branding", label: "Branding" },
  { id: "commerce", label: "Commerce" },
];

export function matchesHomepageWorkFilter(
  project: Pick<ProjectItem, "category" | "client" | "tagline" | "serviceId" | "techStack">,
  filter: HomepageWorkFilterId
): boolean {
  if (filter === "all") return true;
  const hay = `${project.category} ${project.serviceId} ${project.client} ${project.tagline} ${project.techStack.join(" ")}`.toLowerCase();

  switch (filter) {
    case "web":
      return (
        hay.includes("web") ||
        hay.includes("next.js") ||
        hay.includes("app") ||
        hay.includes("platform") ||
        hay.includes("storefront")
      );
    case "growth":
      return (
        hay.includes("meta") ||
        hay.includes("google") ||
        hay.includes("ads") ||
        hay.includes("social") ||
        hay.includes("performance") ||
        hay.includes("roas")
      );
    case "branding":
      return (
        hay.includes("brand") ||
        hay.includes("identity") ||
        hay.includes("packaging") ||
        hay.includes("label") ||
        hay.includes("creative") ||
        hay.includes("editorial")
      );
    case "commerce":
      return (
        hay.includes("commerce") ||
        hay.includes("shopify") ||
        hay.includes("d2c") ||
        hay.includes("blinkit") ||
        hay.includes("zepto") ||
        hay.includes("cro")
      );
    default:
      return true;
  }
}

export function filterHomepageProjects(
  projects: ProjectItem[],
  filter: HomepageWorkFilterId,
  limit = 10
): ProjectItem[] {
  const safeLimit = Math.max(1, limit);
  if (filter === "all") {
    return projects.slice(0, safeLimit);
  }
  const matched = projects.filter((project) => matchesHomepageWorkFilter(project, filter));
  return matched.length > 0 ? matched.slice(0, safeLimit) : projects.slice(0, safeLimit);
}

export function getHeroPeekProject(
  projects: ProjectItem[],
  offset: number
): { project: ProjectItem | null; index: number; total: number } {
  const total = projects.length;
  if (total === 0) {
    return { project: null, index: 0, total: 0 };
  }
  const normalizedIndex = ((offset % total) + total) % total;
  return {
    project: projects[normalizedIndex],
    index: normalizedIndex,
    total,
  };
}

export function formatShortServiceLabel(title: string): string {
  const normalized = title.trim();
  const map: Record<string, string> = {
    "Meta & Google Ads": "Paid Ads",
    "Social Media Services": "Social Media",
    "Social Media Marketing": "Social Media",
    "Website Development": "Web Dev",
    "Web Development Services": "Web Dev",
    "Branding & Visual Identity": "Branding",
    "Branding & Identity": "Branding",
    "E-Commerce Services": "E-Commerce",
    "Quick Commerce Services": "Q-Commerce",
    "Quick Commerce": "Q-Commerce",
    "Packaging & Label Production": "Packaging",
    "Packaging & Label Design": "Packaging",
  };
  if (map[normalized]) return map[normalized];
  const words = normalized.split(/\s+/);
  const candidate = words.slice(0, 2);
  if (candidate[candidate.length - 1] === "&" && words.length > 2) {
    return words.slice(0, 3).join(" ");
  }
  return candidate.filter((w) => w !== "&").join(" ");
}

export function formatShortClientLabel(client: string): string {
  const words = client.trim().split(/\s+/);
  if (words.length === 0) return "";
  if (words[0].toUpperCase() === "NORTH" && words[1] === "6") {
    return "NORTH 6";
  }
  if (words.length >= 3 && (words[1] === "&" || words[1] === "+")) {
    return `${words[0]} ${words[1]} ${words[2]}`;
  }
  return words.slice(0, 2).join(" ");
}

