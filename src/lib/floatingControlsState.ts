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
 * Resolves the floating App Installer widget mode so it stays unobtrusively small:
 * - Always hidden when installed standalone, dismissed, or when the mobile nav drawer is open.
 * - Yields on mobile whenever the bottom Connect bar expands so controls never collide.
 * - Always remains in its compact mini-icon state across desktop and mobile regardless of scroll or page.
 */
export function resolveApkWidgetMode(input: ApkWidgetStateInput): ApkWidgetMode {
  if (input.isStandalone || input.isBannerDismissed || input.isDrawerOpen) {
    return "hidden";
  }

  if (input.isMobile && input.isProposalExpanded) {
    return "hidden";
  }

  return "compact";
}
