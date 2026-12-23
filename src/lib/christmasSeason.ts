/**
 * Holiday & winter season schedule, logo resolver, and pure snowfall/puff
 * physics helpers for Desi Muchads.
 *
 * - Christmas moustache logo: active until 30 December 2026, 01:00 AM IST.
 * - Full winter redesign (snowfall, snow deposits on logo/words/panels/designs,
 *   footer snowbank pile, loading screen snow): active until 20 February 2027,
 *   01:00 AM IST (mid-to-late February, until winter passes).
 */

export const CHRISTMAS_LOGO_END_ISO = "2026-12-30T01:00:00+05:30";
export const CHRISTMAS_LOGO_END_MS = Date.parse(CHRISTMAS_LOGO_END_ISO);

export const WINTER_END_ISO = "2027-02-20T01:00:00+05:30";
export const WINTER_END_MS = Date.parse(WINTER_END_ISO);

export const MAX_SAFE_TIMEOUT_MS = 2_147_483_647;

export const STANDARD_HOME_LOGO = {
  src: "/desi-muchads-cropped-logo.png",
  srcSet: "/desi-muchads-cropped-logo.png 1x, /desi-muchads-cropped-logo@2x.png 2x",
  alt: "Desi Muchads home",
  isChristmas: false,
} as const;

export const CHRISTMAS_HOME_LOGO = {
  src: "/christmas-moustache-logo.png",
  srcSet: "/christmas-moustache-logo.png 1x, /christmas-moustache-logo@2x.png 2x",
  alt: "Desi Muchads Christmas home",
  isChristmas: true,
} as const;

export interface HomeLogoAsset {
  src: string;
  srcSet: string;
  alt: string;
  isChristmas: boolean;
}

export interface SnowfallConfig {
  enabled: boolean;
  flakeCount: number;
  maxDpr: number;
  speedScale: number;
  windStrength: number;
}

export type SnowflakeLayer = "far" | "mid" | "near";

export interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  baseSpeedY: number;
  driftX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  twinkleFreq: number;
  rotation: number;
  spin: number;
  layer: SnowflakeLayer;
  isCrystal: boolean;
}

export interface SnowPuffParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  opacity: number;
}

export interface SnowPuffEventDetail {
  x: number;
  y: number;
  count?: number;
  intensity?: number;
  spreadX?: number;
}

/**
 * Returns true strictly before 30 December 2026 at 01:00 AM IST.
 */
export function isChristmasSeasonActive(nowMs: number = Date.now()): boolean {
  return Number.isFinite(nowMs) && nowMs < CHRISTMAS_LOGO_END_MS;
}

/**
 * Returns remaining milliseconds until the Christmas logo window ends (>= 0).
 */
export function getRemainingChristmasMs(nowMs: number = Date.now()): number {
  if (!Number.isFinite(nowMs)) return 0;
  return Math.max(0, CHRISTMAS_LOGO_END_MS - nowMs);
}

/**
 * Returns true strictly before 20 February 2027 at 01:00 AM IST (until winter passes).
 */
export function isWinterSeasonActive(nowMs: number = Date.now()): boolean {
  return Number.isFinite(nowMs) && nowMs < WINTER_END_MS;
}

/**
 * Returns remaining milliseconds until the winter redesign retires (>= 0).
 */
export function getRemainingWinterMs(nowMs: number = Date.now()): number {
  if (!Number.isFinite(nowMs)) return 0;
  return Math.max(0, WINTER_END_MS - nowMs);
}

/**
 * Resolves the navbar home button logo for the given timestamp.
 */
export function resolveHomeLogoAsset(nowMs: number = Date.now()): HomeLogoAsset {
  return isChristmasSeasonActive(nowMs) ? CHRISTMAS_HOME_LOGO : STANDARD_HOME_LOGO;
}

/**
 * Dispatches a lightweight screen-space snow powder puff burst event consumed
 * by the global snowfall canvas (zero extra canvas instances needed).
 */
export function emitSnowPuff(
  x: number,
  y: number,
  options: { count?: number; intensity?: number; spreadX?: number } = {}
): void {
  if (typeof window === "undefined") return;
  const detail: SnowPuffEventDetail = {
    x,
    y,
    count: options.count ?? 10,
    intensity: options.intensity ?? 1,
    spreadX: options.spreadX ?? 24,
  };
  window.dispatchEvent(new CustomEvent<SnowPuffEventDetail>("dm_snow_puff", { detail }));
}

/**
 * Computes an adaptive, battery-friendly snowfall budget per viewport/device.
 */
export function computeSnowfallConfig(
  viewportWidth: number,
  isCoarsePointer: boolean,
  prefersReducedMotion: boolean
): SnowfallConfig {
  if (prefersReducedMotion || viewportWidth <= 0) {
    return {
      enabled: false,
      flakeCount: 0,
      maxDpr: 1,
      speedScale: 0,
      windStrength: 0,
    };
  }

  // Mobile phones: light, graceful snowfall with strict DPR cap for fast scroll
  if (viewportWidth < 640 || (isCoarsePointer && viewportWidth < 700)) {
    return {
      enabled: true,
      flakeCount: 28,
      maxDpr: 1,
      speedScale: 0.88,
      windStrength: 10,
    };
  }

  // Tablets & compact laptops
  if (viewportWidth < 1100) {
    return {
      enabled: true,
      flakeCount: 44,
      maxDpr: 1.25,
      speedScale: 0.94,
      windStrength: 13,
    };
  }

  // Desktop: airy, realistic depth without visual clutter
  return {
    enabled: true,
    flakeCount: 64,
    maxDpr: 1.5,
    speedScale: 1,
    windStrength: 16,
  };
}

/**
 * Computes the gentle ambient horizontal wind velocity at time `timeSec`.
 */
export function computeAmbientWind(timeSec: number, windStrength: number): number {
  return (
    (Math.sin(timeSec * 0.21) * 0.62 +
      Math.sin(timeSec * 0.085 + 1.4) * 0.28 +
      Math.cos(timeSec * 0.43 + 0.5) * 0.1) *
    windStrength
  );
}

/**
 * Advances a single snowflake in place by `dtSec` and wraps cleanly around edges.
 */
export function stepSnowflake(
  flake: SnowflakeParticle,
  dtSec: number,
  timeSec: number,
  width: number,
  height: number,
  windStrength: number,
  speedScale: number
): void {
  const safeDt = Math.max(0, Math.min(dtSec, 0.05));
  const layerDepth =
    flake.layer === "far" ? 0.46 : flake.layer === "mid" ? 0.88 : 1.32;

  const ambientWind = computeAmbientWind(timeSec, windStrength) * layerDepth;
  const localSway =
    Math.sin(timeSec * flake.swayFreq + flake.phase) * flake.swayAmp;

  flake.x += (flake.driftX + ambientWind + localSway) * safeDt;
  flake.y += flake.baseSpeedY * speedScale * safeDt;
  flake.rotation += flake.spin * safeDt;

  const pad = Math.max(24, flake.radius * 4);

  if (flake.y > height + pad) {
    flake.y = -pad;
    const shifted = ((flake.x % width) + width) % width;
    flake.x = shifted;
  }

  if (flake.x > width + pad) {
    flake.x = -pad;
  } else if (flake.x < -pad) {
    flake.x = width + pad;
  }
}

/**
 * Advances an interactive snow powder puff particle with air drag & light gravity.
 * Returns true while the particle is still alive.
 */
export function stepSnowPuff(
  puff: SnowPuffParticle,
  dtSec: number,
  windX: number
): boolean {
  const safeDt = Math.max(0, Math.min(dtSec, 0.05));
  puff.life += safeDt;
  if (puff.life >= puff.maxLife) return false;

  // Soft powder drag + gentle upward toss that settles into a soft drift
  const drag = Math.pow(0.28, safeDt);
  puff.vx = puff.vx * drag + windX * safeDt * 0.45;
  puff.vy = puff.vy * drag + 88 * safeDt;
  puff.x += puff.vx * safeDt;
  puff.y += puff.vy * safeDt;
  return true;
}

/**
 * Computes soft brush radius/alpha for interactive footer snow-pile carving.
 */
export function computeBrushStrength(pointerSpeedPx: number): number {
  const clamped = Math.max(0, Math.min(pointerSpeedPx, 120));
  return 0.24 + (clamped / 120) * 0.38;
}
