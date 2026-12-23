"use client";

import { useEffect, useRef } from "react";
import { emitSnowPuff } from "@/lib/christmasSeason";
import { useWinterSeasonActive } from "@/lib/useChristmasSeason";

interface FooterSnowPileProps {
  /** Render static non-interactive snowbank (e.g. loading screens) */
  staticMode?: boolean;
  /** Tailwind height sizing for the snowbank crest */
  heightClassName?: string;
  forceVisible?: boolean;
}

interface SparkleGlint {
  u: number;
  vOffset: number;
  phase: number;
  freq: number;
  size: number;
}

interface LocalSnowGrain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  isClump: boolean;
}

interface TouchIndent {
  u: number;
  depthPx: number;
  radiusPx: number;
  age: number;
}

const NODE_COUNT = 108;
const MAX_GRAINS = 88;
const IDLE_FRAME_MS = 48; // ~21fps ambient shimmer when untouched, full 60fps when interacting

/**
 * Single-direction windward snowdrift profile (deep sculpted bank piled up on
 * the right edge, sweeping organically down toward the left across the footer).
 */
function windwardRightProfile(u: number): number {
  const rightBank = Math.exp(-Math.pow((u - 0.96) / 0.31, 2)) * 0.56;
  const rightShoulder = Math.exp(-Math.pow((u - 0.68) / 0.24, 2)) * 0.22;
  const midSlope = Math.exp(-Math.pow((u - 0.38) / 0.26, 2)) * 0.09;
  const organic =
    0.026 * Math.sin(u * Math.PI * 3.2 + 0.5) +
    0.014 * Math.sin(u * Math.PI * 6.0 - 0.7) +
    0.007 * Math.cos(u * Math.PI * 9.8 + 1.0);
  return Math.max(0.14, Math.min(0.84, 0.16 + rightBank + rightShoulder + midSlope + organic));
}

function rearWindwardProfile(u: number): number {
  const backBank = Math.exp(-Math.pow((u - 0.89) / 0.36, 2)) * 0.5;
  const midBack = Math.exp(-Math.pow((u - 0.54) / 0.29, 2)) * 0.16;
  const wave =
    0.028 * Math.sin(u * Math.PI * 2.6 - 0.4) +
    0.012 * Math.cos(u * Math.PI * 6.1 + 0.7);
  return Math.max(0.2, Math.min(0.9, 0.22 + backBank + midBack + wave));
}

function buildSparkles(count: number): SparkleGlint[] {
  const out: SparkleGlint[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      u: (i * 0.6180339887 + 0.09) % 1,
      vOffset: 5 + ((i * 37) % 54),
      phase: (i * 1.91) % (Math.PI * 2),
      freq: 1.0 + ((i * 17) % 10) * 0.18,
      size: 0.75 + ((i * 11) % 5) * 0.24,
    });
  }
  return out;
}

/**
 * Seamless, ultra-realistic touchable winter snowbank anchored flush along the footer.
 * Single windward right drift with zero canvas seam boxes, smooth lateral snow
 * compression physics (grooves + displaced powder berms), soft subsurface shading,
 * pinpoint diamond-dust crystal glints, and tumbling kicked-up snow clumps.
 */
export function FooterSnowPile({
  staticMode = false,
  heightClassName = "h-[116px] sm:h-[154px] lg:h-[188px]",
  forceVisible = false,
}: FooterSnowPileProps) {
  const winterActive = useWinterSeasonActive();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const active = forceVisible || winterActive;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

    const grainImg = new Image();
    grainImg.src = "/winter/snow-grain-tile.png";
    let grainPattern: CanvasPattern | null = null;
    grainImg.onload = () => {
      if (!disposed) {
        grainPattern = ctx.createPattern(grainImg, "repeat");
        drawFrame(elapsedSec, 0);
      }
    };

    // Real plastic snow heightfield (smooth compressed grooves & displaced side berms)
    const baseFront = new Float32Array(NODE_COUNT);
    const baseRear = new Float32Array(NODE_COUNT);
    const dentPx = new Float32Array(NODE_COUNT);
    const bermPx = new Float32Array(NODE_COUNT);
    const scratch = new Float32Array(NODE_COUNT);
    const disturb = new Float32Array(NODE_COUNT);

    for (let i = 0; i < NODE_COUNT; i++) {
      const u = i / (NODE_COUNT - 1);
      baseFront[i] = windwardRightProfile(u);
      baseRear[i] = rearWindwardProfile(u);
    }

    const sparkles = buildSparkles(coarsePointer ? 24 : 52);
    const grains: LocalSnowGrain[] = [];
    const surfaceIndents: TouchIndent[] = [];

    let width = 1;
    let height = 1;
    let dpr = 1;
    let isVisible = staticMode;
    let pointerX = -999;
    let pointerY = -999;
    let lastPX = -999;
    let lastPY = -999;
    let pointerInside = false;
    let pointerDown = false;
    let lastPuffAt = 0;
    let elapsedSec = 0;
    let lastTs = 0;
    let lastDrawTs = 0;
    let rafId: number | null = null;
    let disposed = false;

    const frontYs = new Float32Array(NODE_COUNT);
    const rearYs = new Float32Array(NODE_COUNT);

    // Cached gradients rebuilt only on resize for zero per-frame allocations
    let rearGrad: CanvasGradient | null = null;
    let fgGrad: CanvasGradient | null = null;
    let rightDome: CanvasGradient | null = null;
    let floorBounce: CanvasGradient | null = null;

    const rebuildGradients = () => {
      rearGrad = ctx.createLinearGradient(0, height * 0.1, 0, height);
      rearGrad.addColorStop(0, "rgba(196, 214, 242, 0.42)");
      rearGrad.addColorStop(0.45, "rgba(136, 158, 198, 0.36)");
      rearGrad.addColorStop(1, "rgba(56, 36, 68, 0.24)");

      fgGrad = ctx.createLinearGradient(width * 0.92, height * 0.08, width * 0.16, height);
      fgGrad.addColorStop(0, "#ffffff");
      fgGrad.addColorStop(0.24, "#eef4ff");
      fgGrad.addColorStop(0.56, "#c4d6ef");
      fgGrad.addColorStop(0.84, "#98afd4");
      fgGrad.addColorStop(1, "#7286b0");

      rightDome = ctx.createRadialGradient(
        width * 0.88,
        height * 0.42,
        width * 0.02,
        width * 0.84,
        height * 0.68,
        width * 0.38
      );
      rightDome.addColorStop(0, "rgba(255, 255, 255, 0.68)");
      rightDome.addColorStop(0.48, "rgba(224, 236, 255, 0.14)");
      rightDome.addColorStop(1, "rgba(110, 132, 178, 0)");

      floorBounce = ctx.createLinearGradient(0, height * 0.78, 0, height);
      floorBounce.addColorStop(0, "rgba(104, 30, 54, 0)");
      floorBounce.addColorStop(1, "rgba(56, 16, 32, 0.32)");
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, coarsePointer ? 1 : 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildGradients();
      drawFrame(elapsedSec, 0);
    };

    const smoothField = (field: Float32Array, blend: number) => {
      scratch[0] = field[0];
      scratch[NODE_COUNT - 1] = field[NODE_COUNT - 1];
      for (let i = 1; i < NODE_COUNT - 1; i++) {
        const avg = (field[i - 1] + field[i] * 2 + field[i + 1]) * 0.25;
        scratch[i] = field[i] * (1 - blend) + avg * blend;
      }
      field.set(scratch);
    };

    const traceSmoothRidge = (ys: Float32Array, closeToBottom: boolean) => {
      ctx.beginPath();
      if (closeToBottom) {
        ctx.moveTo(-6, height + 6);
        ctx.lineTo(-6, ys[0]);
      } else {
        ctx.moveTo(-6, ys[0]);
      }
      for (let i = 0; i < NODE_COUNT - 1; i++) {
        const x0 = (i / (NODE_COUNT - 1)) * width;
        const x1 = ((i + 1) / (NODE_COUNT - 1)) * width;
        const mx = (x0 + x1) * 0.5;
        const my = (ys[i] + ys[i + 1]) * 0.5;
        ctx.quadraticCurveTo(x0, ys[i], mx, my);
      }
      ctx.lineTo(width + 6, ys[NODE_COUNT - 1]);
      if (closeToBottom) {
        ctx.lineTo(width + 6, height + 6);
        ctx.closePath();
      }
    };

    const spawnLocalGrains = (x: number, y: number, vxDir: number, speed: number, count: number) => {
      for (let i = 0; i < count; i++) {
        if (grains.length >= MAX_GRAINS) grains.shift();
        const isClump = Math.random() < 0.26;
        const spread = isClump ? 60 : 108;
        const upward = isClump ? -(42 + Math.random() * 78) : -(32 + Math.random() * 98);
        const dirPush = vxDir * (16 + Math.min(86, speed * 2.0)) * (0.4 + Math.random() * 0.85);
        grains.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 6,
          vx: dirPush + (Math.random() - 0.5) * spread,
          vy: upward - Math.min(40, speed * 0.65),
          r: isClump ? 1.7 + Math.random() * 2.1 : 0.75 + Math.random() * 1.35,
          life: 0,
          maxLife: isClump ? 0.55 + Math.random() * 0.45 : 0.42 + Math.random() * 0.6,
          isClump,
        });
      }
    };

    const drawFrame = (timeSec: number, dtSec: number) => {
      if (width <= 1 || height <= 1) return;

      if (dtSec > 0 && !staticMode && !reducedMotion) {
        // Real slow snowfall refill (no rubber bounce) + subtle lateral softening so grooves look pillowy
        const refillRate = Math.pow(0.89, dtSec);
        const bermSettle = Math.pow(0.91, dtSec);
        const sparkleFade = Math.pow(0.75, dtSec);
        for (let i = 0; i < NODE_COUNT; i++) {
          dentPx[i] *= refillRate;
          bermPx[i] *= bermSettle;
          disturb[i] *= sparkleFade;
          if (dentPx[i] < 0.08) dentPx[i] = 0;
          if (bermPx[i] < 0.06) bermPx[i] = 0;
          if (disturb[i] < 0.01) disturb[i] = 0;
        }
        for (let i = surfaceIndents.length - 1; i >= 0; i--) {
          surfaceIndents[i].age += dtSec;
          if (surfaceIndents[i].age > 13) surfaceIndents.splice(i, 1);
        }
        for (let i = grains.length - 1; i >= 0; i--) {
          const g = grains[i];
          g.life += dtSec;
          if (g.life >= g.maxLife) {
            grains.splice(i, 1);
            continue;
          }
          const drag = Math.pow(g.isClump ? 0.45 : 0.24, dtSec);
          g.vx = g.vx * drag - 10 * dtSec;
          g.vy = g.vy * drag + (g.isClump ? 300 : 140) * dtSec;
          g.x += g.vx * dtSec;
          g.y += g.vy * dtSec;
          const uIdx = Math.max(0, Math.min(NODE_COUNT - 1, Math.round((g.x / width) * (NODE_COUNT - 1))));
          if (g.vy > 0 && g.y > frontYs[uIdx] + 4) {
            g.life = g.maxLife;
          }
        }
      }

      for (let i = 0; i < NODE_COUNT; i++) {
        const minY = height - baseFront[i] * height;
        const sculptedY = minY + dentPx[i] - bermPx[i];
        // Soft natural floor keeps snowbank cohesive without sharp bottom cutouts
        frontYs[i] = Math.min(height - Math.max(18, height * 0.12), Math.max(10, sculptedY));
        rearYs[i] = Math.max(6, height - baseRear[i] * height + dentPx[i] * 0.18);
      }

      ctx.clearRect(0, 0, width, height);

      // 1) Soft recessed distant windward snowbank shoulder (no hard stroke outline — melts into velvet)
      ctx.save();
      traceSmoothRidge(rearYs, true);
      ctx.clip();
      if (rearGrad) {
        ctx.fillStyle = rearGrad;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();

      // 2) Main sculpted single-direction windward foreground snowbank
      ctx.save();
      traceSmoothRidge(frontYs, true);
      ctx.clip();

      if (fgGrad) {
        ctx.fillStyle = fgGrad;
        ctx.fillRect(0, 0, width, height);
      }
      if (rightDome) {
        ctx.fillStyle = rightDome;
        ctx.fillRect(0, 0, width, height);
      }

      // Smooth soft-edged ambient occlusion inside compressed crest grooves (arc circles, NEVER sharp rects)
      for (let i = 0; i < NODE_COUNT; i += 2) {
        const d = dentPx[i];
        if (d < 1.4) continue;
        const x = (i / (NODE_COUNT - 1)) * width;
        const y = frontYs[i];
        const strength = Math.min(0.42, d / 44);
        const r = Math.min(48, Math.max(20, width * 0.03));
        const g = ctx.createRadialGradient(x, y + 6, 1, x, y + 8, r);
        g.addColorStop(0, `rgba(74, 108, 166, ${strength.toFixed(2)})`);
        g.addColorStop(0.55, `rgba(116, 148, 200, ${(strength * 0.36).toFixed(2)})`);
        g.addColorStop(1, "rgba(116, 148, 200, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y + 8, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft volumetric handprint/finger depressions (zero hard wireframe strokes)
      for (let i = 0; i < surfaceIndents.length; i++) {
        const ind = surfaceIndents[i];
        const fade = Math.max(0, 1 - ind.age / 13);
        if (fade <= 0.03) continue;
        const ix = ind.u * width;
        const uIdx = Math.max(0, Math.min(NODE_COUNT - 1, Math.round(ind.u * (NODE_COUNT - 1))));
        const iy = frontYs[uIdx] + ind.depthPx;
        if (iy > height - 4) continue;
        const rad = ind.radiusPx;

        // Inner cerulean bowl shadow
        const inner = ctx.createRadialGradient(ix - rad * 0.16, iy - rad * 0.14, 1, ix, iy, rad * 1.15);
        inner.addColorStop(0, `rgba(76, 110, 168, ${(0.34 * fade).toFixed(2)})`);
        inner.addColorStop(0.58, `rgba(128, 158, 210, ${(0.14 * fade).toFixed(2)})`);
        inner.addColorStop(1, "rgba(128, 158, 210, 0)");
        ctx.fillStyle = inner;
        ctx.beginPath();
        ctx.ellipse(ix, iy, rad * 1.15, rad * 0.54, -0.05, 0, Math.PI * 2);
        ctx.fill();

        // Soft sunlit displaced lower powder lip (feathered glow, never a crisp sticker line)
        const lip = ctx.createRadialGradient(ix + rad * 0.1, iy + rad * 0.34, 1, ix + rad * 0.1, iy + rad * 0.34, rad * 0.85);
        lip.addColorStop(0, `rgba(255, 255, 255, ${(0.46 * fade).toFixed(2)})`);
        lip.addColorStop(0.6, `rgba(240, 248, 255, ${(0.16 * fade).toFixed(2)})`);
        lip.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = lip;
        ctx.beginPath();
        ctx.ellipse(ix + rad * 0.1, iy + rad * 0.34, rad * 0.85, rad * 0.24, -0.05, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm burgundy velvet floor bounce along the bottom edge
      if (floorBounce) {
        ctx.fillStyle = floorBounce;
        ctx.fillRect(0, 0, width, height);
      }

      // Authentic granular crystalline snow texture
      if (grainPattern) {
        ctx.globalAlpha = 0.14;
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      }

      // Soft tactile cold-white light where your hand brushes the snow (circle, zero rect seam)
      if (!staticMode && pointerInside && pointerX > -200) {
        const haloR = 72;
        const halo = ctx.createRadialGradient(pointerX, pointerY, 2, pointerX, pointerY, haloR);
        halo.addColorStop(0, pointerDown ? "rgba(255, 255, 255, 0.48)" : "rgba(255, 255, 255, 0.26)");
        halo.addColorStop(0.55, "rgba(220, 236, 255, 0.08)");
        halo.addColorStop(1, "rgba(220, 236, 255, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, haloR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Authentic pinpoint diamond-dust ice crystal glints (zero save/restore overhead)
      for (let i = 0; i < sparkles.length; i++) {
        const sp = sparkles[i];
        const sx = sp.u * width;
        const idx = Math.min(NODE_COUNT - 1, Math.round(sp.u * (NODE_COUNT - 1)));
        const sy = frontYs[idx] + sp.vOffset;
        if (sy > height - 6) continue;

        const touchBoost = disturb[idx] * 0.85;
        const proximity =
          pointerInside && pointerX > -200
            ? Math.max(0, 1 - Math.hypot(sx - pointerX, sy - pointerY) / 100) * 0.5
            : 0;
        const twinkle = Math.pow(Math.max(0, Math.sin(timeSec * sp.freq + sp.phase)), 4.4);
        const alpha = Math.min(0.95, twinkle * 0.64 + touchBoost + proximity);
        if (alpha < 0.14) continue;

        const r = Math.min(1.55, sp.size * (0.72 + (touchBoost + proximity) * 0.38));
        ctx.globalAlpha = alpha * 0.32;
        ctx.fillStyle = "#e6f2ff";
        ctx.beginPath();
        ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // 3) Delicate razor-soft sunlit crest rim (no thick neon glow outline)
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      traceSmoothRidge(frontYs, false);
      ctx.strokeStyle = "rgba(238, 246, 255, 0.36)";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.82)";
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.restore();

      // 4) Airborne kicked-up snow clumps & powder mist falling back onto the snowbank
      if (grains.length > 0) {
        for (let i = 0; i < grains.length; i++) {
          const g = grains[i];
          const t = g.life / g.maxLife;
          ctx.globalAlpha = Math.pow(1 - t, 1.35) * (g.isClump ? 0.92 : 0.74);
          ctx.fillStyle = g.isClump ? "#eef5ff" : "#ffffff";
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r * (g.isClump ? 1 : 0.85 + t * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };

    const hasActiveMotion = () => {
      if (pointerInside || grains.length > 0 || surfaceIndents.length > 0) return true;
      for (let i = 0; i < NODE_COUNT; i++) {
        if (dentPx[i] > 0.1 || bermPx[i] > 0.1 || disturb[i] > 0.02) return true;
      }
      return false;
    };

    const tick = (ts: number) => {
      if (disposed || (!isVisible && !staticMode)) {
        rafId = null;
        return;
      }

      // Smooth adaptive frame pacing: 60fps during touch/settling, ~21fps ambient shimmer when idle
      const activeMotion = hasActiveMotion();
      if (!activeMotion && lastDrawTs > 0 && ts - lastDrawTs < IDLE_FRAME_MS) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (lastTs === 0) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.04);
      lastTs = ts;
      lastDrawTs = ts;
      elapsedSec += dt;

      drawFrame(elapsedSec, dt);

      if (!staticMode && !reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (disposed || staticMode || reducedMotion || rafId !== null) return;
      lastTs = 0;
      lastDrawTs = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const sculptAt = (clientX: number, clientY: number, isPress: boolean) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const dx = lastPX > -200 ? x - lastPX : 0;
      const dy = lastPY > -200 ? y - lastPY : 0;
      const speed = Math.hypot(dx, dy);
      const vxDir = speed > 0.5 ? dx / speed : -0.3;

      pointerX = x;
      pointerY = y;
      lastPX = x;
      lastPY = y;
      pointerInside = true;

      const u = Math.max(0, Math.min(1, x / Math.max(1, width)));
      const centerIdx = u * (NODE_COUNT - 1);
      const depthBoost = isPress ? 1.55 : Math.min(1.28, 0.5 + speed * 0.036);
      const brushRadiusNodes = isPress ? 6.4 : 4.8;

      for (let i = 0; i < NODE_COUNT; i++) {
        const d = i - centerIdx;
        const absD = Math.abs(d);
        if (absD < brushRadiusNodes) {
          const w = Math.exp(-(d * d) / (brushRadiusNodes * 1.45));
          const maxDepth = Math.min(height * 0.24, Math.max(8, baseFront[i] * height * 0.36));
          dentPx[i] = Math.min(maxDepth, dentPx[i] + w * 6.8 * depthBoost);
          disturb[i] = Math.min(1, disturb[i] + w * 0.78);
        } else if (absD < brushRadiusNodes * 2.25) {
          const sideSign = d >= 0 ? 1 : -1;
          const bias = 1 + sideSign * vxDir * 0.5;
          const rw = Math.exp(-Math.pow((absD - brushRadiusNodes * 1.4) / 2.6, 2));
          bermPx[i] = Math.min(12, bermPx[i] + rw * 1.8 * depthBoost * Math.max(0.35, bias));
          disturb[i] = Math.min(1, disturb[i] + rw * 0.35);
        }
      }

      // Gently smooth neighboring nodes so snow curves stay lush and pillowy (zero sharp cliffs)
      smoothField(dentPx, 0.32);
      smoothField(bermPx, 0.32);

      if (isPress || speed > 6) {
        const crestY = frontYs[Math.round(centerIdx)] ?? height * 0.6;
        if (surfaceIndents.length >= 22) surfaceIndents.shift();
        surfaceIndents.push({
          u,
          depthPx: Math.max(10, Math.min(height - crestY - 14, y - crestY + 12)),
          radiusPx: isPress ? 22 + Math.random() * 8 : 14 + Math.min(10, speed * 0.24),
          age: 0,
        });
      }

      const crestY = frontYs[Math.round(centerIdx)] ?? height * 0.6;
      const emitY = Math.max(crestY, Math.min(height - 10, y));
      const localCount = isPress ? 14 : Math.min(9, 3 + Math.round(speed * 0.2));
      spawnLocalGrains(x, emitY, vxDir, speed, coarsePointer ? Math.ceil(localCount * 0.65) : localCount);

      const now = performance.now();
      if (now - lastPuffAt > (isPress ? 40 : 95)) {
        lastPuffAt = now;
        emitSnowPuff(clientX, rect.top + emitY, {
          count: isPress ? 14 : coarsePointer ? 5 : 7,
          intensity: isPress ? 1.25 : 0.8 + Math.min(0.4, speed * 0.014),
          spreadX: isPress ? 32 : 22,
        });
      }

      startLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      sculptAt(e.clientX, e.clientY, pointerDown);
    };
    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      sculptAt(e.clientX, e.clientY, true);
    };
    const onPointerUp = () => {
      pointerDown = false;
    };
    const onPointerLeave = () => {
      pointerInside = false;
      pointerDown = false;
      pointerX = -999;
      pointerY = -999;
      lastPX = -999;
      lastPY = -999;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) startLoop();
        else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.02 }
    );
    if (!staticMode) observer.observe(container);

    resize();
    if (isVisible) startLoop();

    window.addEventListener("resize", resize, { passive: true });
    if (!staticMode) {
      container.addEventListener("pointermove", onPointerMove, { passive: true });
      container.addEventListener("pointerdown", onPointerDown, { passive: true });
      container.addEventListener("pointerleave", onPointerLeave, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
    }

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      if (!staticMode) {
        container.removeEventListener("pointermove", onPointerMove);
        container.removeEventListener("pointerdown", onPointerDown);
        container.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("pointerup", onPointerUp);
      }
    };
  }, [active, staticMode]);

  if (!active) return null;

  return (
    <div
      ref={containerRef}
      data-testid="footer-snow-pile"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-x-0 bottom-0 z-20 overflow-hidden ${heightClassName}`}
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block ${
          staticMode ? "pointer-events-none" : "pointer-events-auto touch-pan-y cursor-grab active:cursor-grabbing"
        }`}
      />
    </div>
  );
}
