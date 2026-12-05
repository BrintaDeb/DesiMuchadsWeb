export type LoaderPhase = "drawing" | "revealing" | "settled" | "exiting";

export interface LoaderTimingOptions {
  /** Total active load duration in milliseconds (default: 1550ms) */
  durationMs?: number;
  /** Maximum time to wait before forcing completion even if assets are pending */
  maxWaitMs?: number;
  /** Whether critical assets (fonts, logo) are ready */
  assetsReady?: boolean;
  /** Whether user prefers reduced motion */
  reducedMotion?: boolean;
  /** Previously rendered progress (0..1) to guarantee monotonic progression */
  previousProgress?: number;
}

export const DEFAULT_DURATION_MS = 1550;
export const REDUCED_MOTION_DURATION_MS = 320;
export const DEFAULT_MAX_WAIT_MS = 2600;
export const SETTLED_HOLD_MS = 180;
export const CURTAIN_EXIT_MS = 640;

/**
 * Smooth cubic ease-out-in weighting that feels like deliberate craftsmanship:
 * quick initial ink stroke, poised mid-phase as emblem resolves, crisp arrival.
 */
function easeAuthentically(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped < 0.65) {
    // Smooth cubic ease-out for the first 65% of time -> reaches ~82%
    const u = clamped / 0.65;
    return 0.82 * (1 - Math.pow(1 - u, 2.4));
  }
  // Controlled quadratic ease-in-out finish for the remaining 18%
  const v = (clamped - 0.65) / 0.35;
  const easedTail = v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
  return 0.82 + 0.18 * easedTail;
}

/**
 * Computes monotonic loading progress in [0, 1].
 * Caps at 0.94 while assets are still loading unless maxWaitMs has elapsed.
 */
export function computeLoaderProgress(
  elapsedMs: number,
  options: LoaderTimingOptions = {}
): number {
  const {
    reducedMotion = false,
    assetsReady = true,
    previousProgress = 0,
    maxWaitMs = DEFAULT_MAX_WAIT_MS,
  } = options;

  const durationMs =
    options.durationMs ??
    (reducedMotion ? REDUCED_MOTION_DURATION_MS : DEFAULT_DURATION_MS);

  if (durationMs <= 0) return 1;

  const safeElapsed = Math.max(0, elapsedMs);
  const rawFraction = Math.min(1, safeElapsed / durationMs);
  let target = reducedMotion ? rawFraction : easeAuthentically(rawFraction);

  if (!assetsReady && safeElapsed < maxWaitMs) {
    target = Math.min(target, 0.94);
  }

  return Math.max(previousProgress, Math.min(1, target));
}

/**
 * Maps normalized progress [0, 1] and exit flag into discrete visual choreography phases.
 */
export function getLoaderPhase(
  progress: number,
  isExiting: boolean
): LoaderPhase {
  if (isExiting) return "exiting";
  if (progress >= 0.995) return "settled";
  if (progress >= 0.48) return "revealing";
  return "drawing";
}

/**
 * Formats normalized progress [0, 1] into a clean tabular readout ("00" .. "100").
 */
export function formatLoaderPercent(progress: number): string {
  const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
  if (pct >= 100) return "100";
  return String(pct).padStart(2, "0");
}

/**
 * Determines whether the preloader should be bypassed immediately
 * (e.g. direct section hash navigation or ?autostart=1).
 */
export function shouldBypassPreloader(search: string, hash: string): boolean {
  if (hash && hash.replace(/^#/, "").trim().length > 0) {
    return true;
  }
  if (!search) return false;
  const params = new URLSearchParams(search);
  return params.get("autostart") === "1" || params.get("skipIntro") === "1";
}
