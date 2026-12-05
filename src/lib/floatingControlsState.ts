export type ApkWidgetMode = "hidden" | "compact" | "expanded";
export type ApkManualMode = "auto" | "compact" | "expanded";

export interface ApkWidgetStateInput {
  isStandalone: boolean;
  isBannerDismissed: boolean;
  isDrawerOpen: boolean;
  isProposalExpanded: boolean;
  isMobile: boolean;
  isHomePage?: boolean;
  scrollY: number;
  manualMode: ApkManualMode;
}

export const APK_SCROLL_COMPACT_THRESHOLD_PX = 260;

/**
 * Resolves the floating App Installer widget mode to prevent bottom-viewport
 * crowding across desktop and mobile screens:
 * - Always hidden when installed standalone, dismissed, or when the mobile nav drawer is open.
 * - Yields on mobile whenever the bottom Connect bar expands so controls never collide.
 * - Defaults to a single 44x44 compact button on mobile (<= 15% sticky height budget).
 * - On inner desktop pages, defaults to compact so lower-fold specs/cards stay unobstructed.
 * - On the desktop homepage, auto-compacts once the visitor scrolls past the hero fold unless explicitly expanded.
 */
export function resolveApkWidgetMode(input: ApkWidgetStateInput): ApkWidgetMode {
  if (input.isStandalone || input.isBannerDismissed || input.isDrawerOpen) {
    return "hidden";
  }

  if (input.isMobile && input.isProposalExpanded) {
    return "hidden";
  }

  if (input.isMobile) {
    return "compact";
  }

  if (input.manualMode === "compact") {
    return "compact";
  }

  if (input.manualMode === "expanded") {
    return "expanded";
  }

  if (input.isHomePage === false) {
    return "compact";
  }

  return input.scrollY >= APK_SCROLL_COMPACT_THRESHOLD_PX ? "compact" : "expanded";
}
