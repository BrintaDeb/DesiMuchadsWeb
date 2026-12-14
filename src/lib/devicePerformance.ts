export type PerformanceTier = "full" | "balanced" | "lite";

export interface DeviceSignals {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  saveData?: boolean;
  isCoarsePointer: boolean;
  viewportWidth: number;
  prefersReducedMotion?: boolean;
}

export interface AdaptiveCarouselConfig {
  texW: number;
  texH: number;
  maxDpr: number;
  maxAniso: number;
  preferCss3D: boolean;
  eagerImageRadius: number;
}

export interface ArrowKeyGuardInput {
  targetTagName?: string | null;
  isContentEditable?: boolean;
  hasOpenDialog: boolean;
  sectionInView: boolean;
}

/**
 * Classifies the visitor's device into a rendering tier so simple/budget phones
 * and Save-Data connections stay fast and cool while desktop & flagship devices
 * keep full WebGL / high-DPR visual fidelity.
 */
export function detectPerformanceTier(signals: DeviceSignals): PerformanceTier {
  const {
    hardwareConcurrency,
    deviceMemory,
    saveData = false,
    isCoarsePointer,
    viewportWidth,
    prefersReducedMotion = false,
  } = signals;

  if (saveData || prefersReducedMotion) {
    return "lite";
  }

  const lowCpu = typeof hardwareConcurrency === "number" && hardwareConcurrency > 0 && hardwareConcurrency <= 4;
  const lowRam = typeof deviceMemory === "number" && deviceMemory > 0 && deviceMemory <= 3;

  if (isCoarsePointer) {
    if (lowCpu || lowRam || viewportWidth <= 360) {
      return "lite";
    }
    return "balanced";
  }

  if (lowCpu && lowRam) {
    return "balanced";
  }

  return "full";
}

/**
 * Computes GPU texture dimensions, pixel ratio caps, and WebGL vs CSS 3D mode
 * for the curved 3D work showcase based on the detected device tier.
 */
export function getAdaptiveCarouselConfig(
  tier: PerformanceTier,
  planeWidth: number,
  planeHeight: number
): AdaptiveCarouselConfig {
  const aspectRatio = planeWidth > 0 ? planeHeight / planeWidth : 1;

  if (tier === "lite") {
    const texW = 512;
    return {
      texW,
      texH: Math.max(256, Math.round(texW * aspectRatio)),
      maxDpr: 1,
      maxAniso: 1,
      preferCss3D: true,
      eagerImageRadius: 2,
    };
  }

  if (tier === "balanced") {
    const texW = 512;
    return {
      texW,
      texH: Math.max(256, Math.round(texW * aspectRatio)),
      maxDpr: 1.25,
      maxAniso: 2,
      preferCss3D: false,
      eagerImageRadius: 3,
    };
  }

  const texW = 768;
  return {
    texW,
    texH: Math.max(256, Math.round(texW * aspectRatio)),
    maxDpr: 1.75,
    maxAniso: 4,
    preferCss3D: false,
    eagerImageRadius: 4,
  };
}

const INTERACTIVE_KEY_TAGS = new Set([
  "INPUT",
  "TEXTAREA",
  "SELECT",
  "OPTION",
]);

/**
 * Prevents multiple carousels on the same page from firing simultaneously on
 * ArrowLeft / ArrowRight and guarantees keyboard arrows never hijack typing
 * inside inputs or open modals.
 */
export function shouldHandleGlobalArrowKey(input: ArrowKeyGuardInput): boolean {
  if (input.hasOpenDialog || !input.sectionInView) {
    return false;
  }
  if (input.isContentEditable) {
    return false;
  }
  const tag = (input.targetTagName || "").toUpperCase();
  if (INTERACTIVE_KEY_TAGS.has(tag)) {
    return false;
  }
  return true;
}

/**
 * Quantizes continuous scrollY into a binary threshold value so floating
 * widgets that only change state at a threshold do not trigger per-pixel
 * React re-renders.
 */
export function quantizeScrollThreshold(scrollY: number, thresholdPx: number): number {
  const safeScroll = Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0;
  return safeScroll >= thresholdPx ? thresholdPx : 0;
}

/**
 * Checks whether a section element currently occupies the primary reading band
 * of the viewport (used to scope global carousel arrow keys cleanly).
 */
export function isElementInPrimaryViewport(el: HTMLElement | null): boolean {
  if (!el || typeof window === "undefined") return false;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 800;
  const centerY = vh * 0.5;
  return rect.top <= centerY && rect.bottom >= centerY;
}

/**
 * Checks whether any modal dialog is currently open in the DOM.
 */
export function hasActiveDialogInDom(): boolean {
  if (typeof document === "undefined") return false;
  return document.querySelector('[role="dialog"][aria-modal="true"], [role="dialog"]') !== null;
}

/**
 * Reads runtime browser hardware/network signals safely on the client.
 */
export function getBrowserPerformanceTier(): PerformanceTier {
  if (typeof window === "undefined") return "balanced";
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const prefersReducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  return detectPerformanceTier({
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    saveData: Boolean(nav.connection?.saveData),
    isCoarsePointer,
    viewportWidth: window.innerWidth,
    prefersReducedMotion,
  });
}
