"use client";

import * as THREE from "three";
import { isSoftwareWebGLRendererString } from "./threeSceneConfig";

let cachedSoftwareGl: boolean | null = null;

/**
 * Detects software WebGL (SwiftShader, llvmpipe, WARP) from the GPU renderer string
 * and immediately frees the probe WebGL context. Cached across components.
 */
export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    cachedSoftwareGl = isSoftwareWebGLRendererString(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Software-WebGL-safe frame pacing using WebGL2 fenceSync so headless/software
 * Chromium finishes each CPU draw and yields 80ms before the next draw.
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  onHandle: (id: number) => void
): void {
  const gl = renderer.getContext();
  if (
    typeof WebGL2RenderingContext !== "undefined" &&
    gl instanceof WebGL2RenderingContext &&
    typeof gl.fenceSync === "function"
  ) {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        onHandle(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        onHandle(window.setTimeout(cb, 80));
      }
    };
    onHandle(window.setTimeout(poll, 5));
    return;
  }
  onHandle(window.setTimeout(cb, 90));
}

/**
 * Procedural zero-404 brushed-metal linear micro-grain bump/roughness CanvasTexture.
 * Kept in linear color space (NoColorSpace) for accurate PBR surface modulation.
 */
export function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);

    // Fine directional brushed metal streaks
    for (let y = 0; y < size; y++) {
      const band = Math.sin(y * 0.45) * 14 + Math.cos(y * 1.9) * 8;
      const base = Math.max(0, Math.min(255, Math.round(128 + band)));
      ctx.fillStyle = `rgb(${base},${base},${base})`;
      ctx.fillRect(0, y, size, 1);
    }

    // Subtle micro-scratches
    for (let i = 0; i < 420; i++) {
      const x = (i * 53) % size;
      const y = (i * 97) % size;
      const len = 18 + ((i * 29) % 72);
      const lum = i % 2 === 0 ? 156 : 102;
      ctx.fillStyle = `rgba(${lum},${lum},${lum},0.35)`;
      ctx.fillRect(x, y, len, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural obsidian stone micro-pitted bump map (linear NoColorSpace).
 */
export function createObsidianGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#7c7c7c";
    ctx.fillRect(0, 0, size, size);

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.6 + rand() * 2.4;
      const v = Math.round(92 + rand() * 72);
      ctx.fillStyle = `rgba(${v},${v},${v},0.28)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural soft radial contact-shadow texture placed beneath grounded 3D sculptures.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 0.88)");
    grad.addColorStop(0.42, "rgba(0, 0, 0, 0.48)");
    grad.addColorStop(0.76, "rgba(0, 0, 0, 0.12)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
