/**
 * Pure, deterministic configuration and math helpers for Desi Muchads Three.js 3D scenes.
 * Decoupled from WebGL/DOM so every transformation, preset, and exploded-view offset
 * can be unit-tested cleanly with node:test.
 */

export type FinishPresetId = "gold" | "platinum" | "obsidian";
export type LightingMoodId = "studio" | "amber" | "nocturne";
export type CameraPresetId = "hero" | "closeup" | "orbital";

export interface RouteAtmospherePreset {
  id: string;
  ringColorHex: number;
  accentColorHex: number;
  particleColorHex: number;
  fogColorHex: number;
  fogDensity: number;
  keyLightHex: number;
  keyIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  ringTiltX: number;
  ringTiltZ: number;
  orbitSpeed: number;
  cameraZ: number;
}

export interface FinishPreset {
  id: FinishPresetId;
  label: string;
  swatch: string;
  primaryColor: number;
  primaryMetalness: number;
  primaryRoughness: number;
  quillColor: number;
  quillMetalness: number;
  quillRoughness: number;
  ringColor: number;
  ringMetalness: number;
  ringRoughness: number;
  coreColor: number;
  coreRoughness: number;
  gemColor: number;
  gemEmissive: number;
}

export interface LightingMoodPreset {
  id: LightingMoodId;
  label: string;
  keyColor: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  fogColor: number;
  fogDensity: number;
  exposure: number;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ExplodedLayerOffsets {
  plinthY: number;
  collarY: number;
  stemY: number;
  outerRingScale: number;
  innerRingRotOffset: number;
  medallionZ: number;
  crestZ: number;
  quillsZ: number;
  finialRadiusOffset: number;
  gemY: number;
}

export const FINISH_PRESETS: Record<FinishPresetId, FinishPreset> = {
  gold: {
    id: "gold",
    label: "24K Brass",
    swatch: "#D4AF37",
    primaryColor: 0xd9b54a,
    primaryMetalness: 0.95,
    primaryRoughness: 0.18,
    quillColor: 0xf7e7b4,
    quillMetalness: 0.99,
    quillRoughness: 0.08,
    ringColor: 0xc59a2e,
    ringMetalness: 0.88,
    ringRoughness: 0.44,
    coreColor: 0x131316,
    coreRoughness: 0.74,
    gemColor: 0xee5520,
    gemEmissive: 0x5c1a05,
  },
  platinum: {
    id: "platinum",
    label: "Platinum",
    swatch: "#E4E4E7",
    primaryColor: 0xe6e7ec,
    primaryMetalness: 0.96,
    primaryRoughness: 0.16,
    quillColor: 0xffffff,
    quillMetalness: 0.99,
    quillRoughness: 0.06,
    ringColor: 0x9ea2ad,
    ringMetalness: 0.86,
    ringRoughness: 0.44,
    coreColor: 0x16171d,
    coreRoughness: 0.72,
    gemColor: 0xd4af37,
    gemEmissive: 0x453408,
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    swatch: "#27272A",
    primaryColor: 0x26262c,
    primaryMetalness: 0.72,
    primaryRoughness: 0.24,
    quillColor: 0xd9b54a,
    quillMetalness: 0.98,
    quillRoughness: 0.09,
    ringColor: 0x3b3834,
    ringMetalness: 0.68,
    ringRoughness: 0.52,
    coreColor: 0x0b0b0d,
    coreRoughness: 0.82,
    gemColor: 0xee5520,
    gemEmissive: 0x6e2007,
  },
};

export const LIGHTING_MOOD_PRESETS: Record<LightingMoodId, LightingMoodPreset> = {
  studio: {
    id: "studio",
    label: "Studio",
    keyColor: 0xfff1d6,
    keyIntensity: 2.8,
    hemiSky: 0x9ab8e0,
    hemiGround: 0x100e0c,
    hemiIntensity: 0.72,
    rimColor: 0xee5520,
    rimIntensity: 2.1,
    fogColor: 0x070709,
    fogDensity: 0.088,
    exposure: 1.12,
  },
  amber: {
    id: "amber",
    label: "Royal Amber",
    keyColor: 0xffd28a,
    keyIntensity: 3.1,
    hemiSky: 0x7c8ea8,
    hemiGround: 0x1c1208,
    hemiIntensity: 0.65,
    rimColor: 0xf3e5ab,
    rimIntensity: 2.4,
    fogColor: 0x090806,
    fogDensity: 0.092,
    exposure: 1.15,
  },
  nocturne: {
    id: "nocturne",
    label: "Nocturne",
    keyColor: 0xdbeafe,
    keyIntensity: 2.4,
    hemiSky: 0x6082b6,
    hemiGround: 0x090a10,
    hemiIntensity: 0.78,
    rimColor: 0xd4af37,
    rimIntensity: 2.7,
    fogColor: 0x06070b,
    fogDensity: 0.096,
    exposure: 1.1,
  },
};

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  hero: {
    id: "hero",
    label: "Hero",
    position: [0, 2.05, 7.6],
    target: [0, 1.05, 0],
  },
  closeup: {
    id: "closeup",
    label: "Crest Detail",
    position: [0.65, 1.85, 5.15],
    target: [0, 1.38, 0.1],
  },
  orbital: {
    id: "orbital",
    label: "Architectural",
    position: [4.8, 3.3, 5.6],
    target: [0, 1.05, 0],
  },
};

export function getRouteAtmospherePreset(pathname: string): RouteAtmospherePreset {
  const path = (pathname || "/").toLowerCase();

  if (path.startsWith("/work")) {
    return {
      id: "work",
      ringColorHex: 0xd4af37,
      accentColorHex: 0xee5520,
      particleColorHex: 0xf3e5ab,
      fogColorHex: 0x080807,
      fogDensity: 0.036,
      keyLightHex: 0xffe8c2,
      keyIntensity: 2.4,
      hemiSkyHex: 0x9ab4d8,
      hemiGroundHex: 0x16120c,
      ringTiltX: 0.42,
      ringTiltZ: -0.22,
      orbitSpeed: 0.16,
      cameraZ: 10.5,
    };
  }

  if (path.startsWith("/services")) {
    return {
      id: "services",
      ringColorHex: 0xe4e4e7,
      accentColorHex: 0xd4af37,
      particleColorHex: 0xe2e8f0,
      fogColorHex: 0x08080a,
      fogDensity: 0.038,
      keyLightHex: 0xfef3c7,
      keyIntensity: 2.3,
      hemiSkyHex: 0x8ea9d4,
      hemiGroundHex: 0x141418,
      ringTiltX: 0.65,
      ringTiltZ: 0.18,
      orbitSpeed: 0.19,
      cameraZ: 10.2,
    };
  }

  if (path.startsWith("/about")) {
    return {
      id: "about",
      ringColorHex: 0xc9a236,
      accentColorHex: 0xf3e5ab,
      particleColorHex: 0xf5deb3,
      fogColorHex: 0x090807,
      fogDensity: 0.034,
      keyLightHex: 0xffdfa8,
      keyIntensity: 2.5,
      hemiSkyHex: 0x99a8c4,
      hemiGroundHex: 0x1c150e,
      ringTiltX: 0.34,
      ringTiltZ: 0.28,
      orbitSpeed: 0.12,
      cameraZ: 11.0,
    };
  }

  if (path.startsWith("/contact")) {
    return {
      id: "contact",
      ringColorHex: 0xee5520,
      accentColorHex: 0xd4af37,
      particleColorHex: 0xfde68a,
      fogColorHex: 0x090808,
      fogDensity: 0.038,
      keyLightHex: 0xffe4b8,
      keyIntensity: 2.35,
      hemiSkyHex: 0x93b0d4,
      hemiGroundHex: 0x1b120e,
      ringTiltX: 0.52,
      ringTiltZ: -0.3,
      orbitSpeed: 0.15,
      cameraZ: 10.6,
    };
  }

  return {
    id: "home",
    ringColorHex: 0xd4af37,
    accentColorHex: 0xee5520,
    particleColorHex: 0xf3e5ab,
    fogColorHex: 0x080807,
    fogDensity: 0.035,
    keyLightHex: 0xffecd0,
    keyIntensity: 2.5,
    hemiSkyHex: 0x93b4dc,
    hemiGroundHex: 0x17120c,
    ringTiltX: 0.48,
    ringTiltZ: -0.16,
    orbitSpeed: 0.14,
    cameraZ: 10.8,
  };
}

/**
 * Frame-rate independent exponential damping factor: 1 - exp(-lambda * dt).
 */
export function computeDampFactor(lambda: number, dtSeconds: number): number {
  const safeLambda = Math.max(0, lambda);
  const clampedDt = Math.min(0.1, Math.max(0, dtSeconds));
  return 1 - Math.exp(-safeLambda * clampedDt);
}

/**
 * Computes physically coherent exploded-view offsets (0 = assembled, 1 = fully exploded)
 * for all sub-assemblies of the 10-part Royal Astrolabe & Moustache Crest sculpture.
 */
export function computeExplodedOffsets(explodedProgress: number): ExplodedLayerOffsets {
  const t = Math.min(1, Math.max(0, explodedProgress));
  return {
    plinthY: t === 0 ? 0 : -0.18 * t,
    collarY: t === 0 ? 0 : -0.04 * t,
    stemY: 0.08 * t,
    outerRingScale: 1 + 0.16 * t,
    innerRingRotOffset: 0.42 * t,
    medallionZ: t === 0 ? 0 : -0.45 * t,
    crestZ: 0.42 * t,
    quillsZ: 0.78 * t,
    finialRadiusOffset: 0.34 * t,
    gemY: 0.38 * t,
  };
}

/**
 * Identifies software-emulated WebGL renderers (SwiftShader, llvmpipe, WARP)
 * solely for tuning rendering cost — never altering scene content or layout.
 */
export function isSoftwareWebGLRendererString(rendererString: string): boolean {
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererString || "");
}
