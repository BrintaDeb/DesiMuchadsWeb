import type { ProjectAssetType } from "@/data/projectsData";

export type ShowcaseSkeletonVariant = "storefront" | "reel" | "artwork" | "deck";
export type ShowcaseDeviceMode = "desktop" | "mobile";
export type ShowcasePreviewMode = "experience" | "reel";

/**
 * Determines which structural wireframe skeleton best matches the active media type
 * inside ProjectPreviewShowcase so the placeholder mirrors the loaded composition.
 */
export function resolveShowcaseSkeletonVariant(
  assetType: ProjectAssetType,
  showingStudioReel: boolean
): ShowcaseSkeletonVariant {
  if (showingStudioReel || assetType === "video_reel") {
    return "reel";
  }
  if (assetType === "visual_showcase") {
    return "artwork";
  }
  if (assetType === "canva_deck") {
    return "deck";
  }
  return "storefront";
}

/**
 * Builds a deterministic identity key for the active showcase media viewport.
 * Whenever any component of this key changes (project switch, device switch,
 * reel toggle, or manual reload), the viewport cleanly resets to its loading state.
 */
export function buildShowcaseMediaKey(params: {
  projectId: number | string;
  assetType: ProjectAssetType;
  deviceMode: ShowcaseDeviceMode;
  previewMode: ShowcasePreviewMode;
  reloadCount: number;
}): string {
  return [
    String(params.projectId),
    params.assetType,
    params.deviceMode,
    params.previewMode,
    String(Math.max(0, Math.floor(params.reloadCount))),
  ].join(":");
}

/**
 * Resolves whether the viewport skeleton overlay should be displayed.
 * External `isLoading` always takes precedence; otherwise it stays visible
 * until either the media reports ready or the safety timeout elapses.
 */
export function shouldShowShowcaseSkeleton(params: {
  isLoadingProp?: boolean;
  mediaReady: boolean;
  timedOut: boolean;
}): boolean {
  if (params.isLoadingProp) return true;
  if (params.mediaReady || params.timedOut) return false;
  return true;
}

/**
 * Safety timeout (ms) before gracefully dismissing the skeleton overlay on
 * slow or cross-origin frames that do not emit a timely load event.
 */
export function getShowcaseSafetyTimeoutMs(assetType: ProjectAssetType): number {
  if (assetType === "external_app") return 3200;
  if (assetType === "internal_app") return 2600;
  if (assetType === "video_reel") return 2400;
  return 2000;
}
