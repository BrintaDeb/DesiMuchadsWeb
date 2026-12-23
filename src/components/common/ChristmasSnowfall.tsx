"use client";

import { useEffect, useRef } from "react";
import {
  computeAmbientWind,
  computeSnowfallConfig,
  emitSnowPuff,
  stepSnowPuff,
  stepSnowflake,
  type SnowPuffEventDetail,
  type SnowPuffParticle,
  type SnowflakeLayer,
  type SnowflakeParticle,
} from "@/lib/christmasSeason";
import { useWinterSeasonActive } from "@/lib/useChristmasSeason";

interface SpriteCache {
  far: HTMLCanvasElement;
  mid: HTMLCanvasElement;
  near: HTMLCanvasElement;
  crystal: HTMLCanvasElement;
}

const MAX_ACTIVE_PUFFS = 120;

/**
 * Generates crisp pre-rendered radial/crystalline snowflake sprites once so
 * the RAF loop never pays per-frame shadowBlur or path-tessellation costs.
 */
function createSpriteCache(): SpriteCache {
  const makeRadialSprite = (
    size: number,
    stops: Array<[number, string]>
  ): HTMLCanvasElement => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;

    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return canvas;
  };

  const makeCrystalSprite = (size: number): HTMLCanvasElement => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;

    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half * 0.6);
    grad.addColorStop(0, "rgba(255, 252, 244, 0.92)");
    grad.addColorStop(0.55, "rgba(248, 240, 232, 0.25)");
    grad.addColorStop(1, "rgba(248, 240, 232, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(half, half, half * 0.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(half, half);
    ctx.strokeStyle = "rgba(255, 250, 242, 0.85)";
    ctx.lineCap = "round";
    const armLen = half * 0.72;

    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.lineWidth = Math.max(1, size * 0.048);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -armLen);
      ctx.stroke();

      ctx.lineWidth = Math.max(0.8, size * 0.032);
      const b1 = -armLen * 0.56;
      const bLen = armLen * 0.28;
      ctx.beginPath();
      ctx.moveTo(0, b1);
      ctx.lineTo(-bLen * 0.78, b1 - bLen * 0.62);
      ctx.moveTo(0, b1);
      ctx.lineTo(bLen * 0.78, b1 - bLen * 0.62);
      ctx.stroke();
      ctx.restore();
    }

    return canvas;
  };

  return {
    far: makeRadialSprite(16, [
      [0, "rgba(244, 241, 238, 0.9)"],
      [0.35, "rgba(238, 234, 232, 0.5)"],
      [0.75, "rgba(238, 234, 232, 0.1)"],
      [1, "rgba(238, 234, 232, 0)"],
    ]),
    mid: makeRadialSprite(24, [
      [0, "rgba(255, 252, 246, 0.98)"],
      [0.28, "rgba(252, 246, 238, 0.72)"],
      [0.62, "rgba(245, 236, 228, 0.22)"],
      [1, "rgba(245, 236, 228, 0)"],
    ]),
    near: makeRadialSprite(40, [
      [0, "rgba(255, 251, 244, 0.58)"],
      [0.34, "rgba(255, 248, 238, 0.34)"],
      [0.68, "rgba(250, 238, 228, 0.1)"],
      [1, "rgba(250, 238, 228, 0)"],
    ]),
    crystal: makeCrystalSprite(32),
  };
}

function createFlake(
  width: number,
  height: number,
  layer: SnowflakeLayer,
  randomY: boolean
): SnowflakeParticle {
  const rand = (min: number, max: number) => min + Math.random() * (max - min);

  if (layer === "far") {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -rand(10, 60),
      radius: rand(1.1, 2.0),
      baseSpeedY: rand(14, 24),
      driftX: rand(-3, 3),
      swayAmp: rand(4, 9),
      swayFreq: rand(0.32, 0.58),
      phase: Math.random() * Math.PI * 2,
      opacity: rand(0.24, 0.44),
      twinkleFreq: rand(0.6, 1.3),
      rotation: 0,
      spin: 0,
      layer,
      isCrystal: false,
    };
  }

  if (layer === "mid") {
    const isCrystal = Math.random() < 0.2;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -rand(14, 70),
      radius: isCrystal ? rand(3.6, 5.4) : rand(2.1, 3.6),
      baseSpeedY: rand(26, 42),
      driftX: rand(-5, 5),
      swayAmp: rand(8, 16),
      swayFreq: rand(0.45, 0.82),
      phase: Math.random() * Math.PI * 2,
      opacity: isCrystal ? rand(0.42, 0.66) : rand(0.42, 0.68),
      twinkleFreq: rand(0.9, 1.8),
      rotation: Math.random() * Math.PI * 2,
      spin: isCrystal ? rand(-0.42, 0.42) : rand(-0.15, 0.15),
      layer,
      isCrystal,
    };
  }

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -rand(24, 90),
    radius: rand(5.2, 8.8),
    baseSpeedY: rand(42, 62),
    driftX: rand(-6, 6),
    swayAmp: rand(11, 22),
    swayFreq: rand(0.35, 0.65),
    phase: Math.random() * Math.PI * 2,
    opacity: rand(0.22, 0.36),
    twinkleFreq: rand(0.4, 0.9),
    rotation: 0,
    spin: 0,
    layer,
    isCrystal: false,
  };
}

function buildFlakeField(
  count: number,
  width: number,
  height: number
): SnowflakeParticle[] {
  const flakes: SnowflakeParticle[] = [];
  for (let i = 0; i < count; i++) {
    const ratio = i / Math.max(1, count);
    const layer: SnowflakeLayer =
      ratio < 0.48 ? "far" : ratio < 0.86 ? "mid" : "near";
    flakes.push(createFlake(width, height, layer, true));
  }
  return flakes;
}

export function ChristmasSnowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const active = useWinterSeasonActive();

  // Sync global CSS hook for photorealistic snow deposits across every page
  useEffect(() => {
    const root = document.documentElement;
    if (active) {
      root.dataset.winterSeason = "true";
    } else {
      delete root.dataset.winterSeason;
    }
    return () => {
      delete root.dataset.winterSeason;
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

    const sprites = createSpriteCache();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;
    let config = computeSnowfallConfig(
      width,
      coarsePointerQuery.matches,
      reducedMotionQuery.matches
    );
    let flakes: SnowflakeParticle[] = [];
    const puffs: SnowPuffParticle[] = [];
    let rafId: number | null = null;
    let lastTimestamp = 0;
    let elapsedSec = 0;
    let disposed = false;

    const resize = (rebuildCount: boolean) => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      config = computeSnowfallConfig(
        width,
        coarsePointerQuery.matches,
        reducedMotionQuery.matches
      );

      if (!config.enabled) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        flakes = [];
        puffs.length = 0;
        return;
      }

      dpr = Math.min(window.devicePixelRatio || 1, config.maxDpr);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (rebuildCount || flakes.length !== config.flakeCount) {
        flakes = buildFlakeField(config.flakeCount, width, height);
      } else {
        for (const flake of flakes) {
          flake.x = Math.min(flake.x, width);
          flake.y = Math.min(flake.y, height);
        }
      }
    };

    const spawnPuffBurst = (e: Event) => {
      if (!config.enabled || document.hidden) return;
      const detail = (e as CustomEvent<SnowPuffEventDetail>).detail;
      if (!detail) return;
      const count = Math.min(18, Math.max(3, detail.count ?? 9));
      const intensity = detail.intensity ?? 1;
      const spreadX = detail.spreadX ?? 26;

      for (let i = 0; i < count; i++) {
        if (puffs.length >= MAX_ACTIVE_PUFFS) {
          puffs.shift();
        }
        puffs.push({
          x: detail.x + (Math.random() - 0.5) * spreadX * 2,
          y: detail.y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 95 * intensity,
          vy: -(35 + Math.random() * 88) * intensity,
          radius: 1.8 + Math.random() * 3.0,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.65,
          opacity: 0.55 + Math.random() * 0.35,
        });
      }
      startLoop();
    };

    const drawFrame = (timestamp: number) => {
      if (disposed || document.hidden || !config.enabled) {
        rafId = null;
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
      }
      const dtSec = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;
      elapsedSec += dtSec;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];
        stepSnowflake(
          flake,
          dtSec,
          elapsedSec,
          width,
          height,
          config.windStrength,
          config.speedScale
        );

        const shimmer =
          flake.layer === "mid"
            ? 0.88 + 0.12 * Math.sin(elapsedSec * flake.twinkleFreq + flake.phase)
            : 1;
        const alpha = flake.opacity * shimmer;
        if (alpha <= 0.01) continue;

        ctx.globalAlpha = alpha;

        if (flake.isCrystal) {
          const drawSize = flake.radius * 2.75;
          ctx.save();
          ctx.translate(flake.x, flake.y);
          ctx.rotate(flake.rotation);
          ctx.drawImage(
            sprites.crystal,
            -drawSize / 2,
            -drawSize / 2,
            drawSize,
            drawSize
          );
          ctx.restore();
        } else {
          const sprite =
            flake.layer === "far"
              ? sprites.far
              : flake.layer === "mid"
                ? sprites.mid
                : sprites.near;
          const drawSize =
            flake.layer === "near" ? flake.radius * 2.6 : flake.radius * 2.4;
          ctx.drawImage(
            sprite,
            flake.x - drawSize / 2,
            flake.y - drawSize / 2,
            drawSize,
            drawSize
          );
        }
      }

      // Render interactive snow powder bursts kicked up from logos, words, panels & footer pile
      if (puffs.length > 0) {
        const windX = computeAmbientWind(elapsedSec, config.windStrength);
        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i];
          const alive = stepSnowPuff(p, dtSec, windX);
          if (!alive) {
            puffs.splice(i, 1);
            continue;
          }
          const t = p.life / p.maxLife;
          ctx.globalAlpha = p.opacity * Math.pow(1 - t, 1.4);
          const sz = p.radius * (2.2 + t * 1.4);
          ctx.drawImage(sprites.mid, p.x - sz / 2, p.y - sz / 2, sz, sz);
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(drawFrame);
    };

    const startLoop = () => {
      if (disposed || document.hidden || !config.enabled || rafId !== null) {
        return;
      }
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(drawFrame);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    let resizeRaf: number | null = null;
    const handleResize = () => {
      if (resizeRaf !== null) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = null;
        resize(false);
        if (config.enabled) startLoop();
        else stopLoop();
      });
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handlePreferenceChange = () => {
      resize(true);
      if (config.enabled) startLoop();
      else stopLoop();
    };

    // Global delegated tactile snow-brush handler for every panel, box, card, button & wordmark
    let lastGlobalPuffAt = 0;
    let lastPuffEl: Element | null = null;
    const SNOW_SELECTOR =
      '.dm-surface-panel, .ios-glass-panel, .dm-card-luxe, .dm-snow-box, [data-testid="partners-horizontal-scroll"] > article, .breydaqs-btn, #footer .rounded-2xl.overflow-hidden';

    const emitFromSnowElement = (el: Element, isPress: boolean) => {
      const now = performance.now();
      if (!isPress && el === lastPuffEl && now - lastGlobalPuffAt < 420) return;
      if (now - lastGlobalPuffAt < (isPress ? 90 : 180)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 20 || rect.top < -20 || rect.top > height) return;
      lastGlobalPuffAt = now;
      lastPuffEl = el;
      const puffX = Math.max(rect.left + 12, rect.right - Math.min(48, rect.width * 0.18));
      const puffY = Math.max(6, rect.top + Math.min(12, rect.height * 0.18));
      emitSnowPuff(puffX, puffY, {
        count: isPress ? 12 : 6,
        intensity: isPress ? 1.15 : 0.72,
        spreadX: Math.min(34, Math.max(12, rect.width * 0.12)),
      });
    };

    const handleGlobalPointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const target = e.target as Element | null;
      if (!target || typeof target.closest !== "function") return;
      const el = target.closest(SNOW_SELECTOR);
      if (el) emitFromSnowElement(el, false);
    };

    const handleGlobalPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target || typeof target.closest !== "function") return;
      const el = target.closest(SNOW_SELECTOR);
      if (el) emitFromSnowElement(el, true);
    };

    resize(true);
    startLoop();

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("dm_snow_puff", spawnPuffBurst);
    window.addEventListener("pointerover", handleGlobalPointerOver, { passive: true });
    window.addEventListener("pointerdown", handleGlobalPointerDown, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotionQuery.addEventListener("change", handlePreferenceChange);
    coarsePointerQuery.addEventListener("change", handlePreferenceChange);

    return () => {
      disposed = true;
      stopLoop();
      if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("dm_snow_puff", spawnPuffBurst);
      window.removeEventListener("pointerover", handleGlobalPointerOver);
      window.removeEventListener("pointerdown", handleGlobalPointerDown);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotionQuery.removeEventListener("change", handlePreferenceChange);
      coarsePointerQuery.removeEventListener("change", handlePreferenceChange);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="christmas-snowfall"
      className="pointer-events-none fixed inset-0 z-[35] h-full w-full select-none"
    />
  );
}
