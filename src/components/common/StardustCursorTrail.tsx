"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decayPerSec: number;
  rot: number;
  vr: number;
  kind: "orb" | "star" | "ring";
  color: string;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

const MAX_PARTICLES = 42;
const MAX_RIBBON_POINTS = 10;

export function StardustCursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Only run on desktop fine pointers with motion enabled
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const sizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeCanvas();

    const particles: Particle[] = [];
    const ribbon: TrailPoint[] = [];
    // Restrained crisp champagne, rose-blush, and fine ivory (low glow, high clarity)
    const colors = [
      "rgba(255, 250, 246, ",
      "rgba(241, 197, 201, ",
      "rgba(243, 229, 171, ",
      "rgba(218, 190, 112, ",
    ];

    let hasLast = false;
    let lastX = 0;
    let lastY = 0;
    let animId = 0;
    let isRunning = false;
    let lastFrameTime = 0;

    const drawFourPointStar = (x: number, y: number, r: number, rot: number) => {
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const outer = r * 1.95;
      const inner = r * 0.36;

      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? outer : inner;
        const lx = Math.cos(ang) * rad;
        const ly = Math.sin(ang) * rad;
        const px = x + lx * cosR - ly * sinR;
        const py = y + lx * sinR + ly * cosR;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const render = (now: number) => {
      const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 1 / 60;
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);

      // Subtle, crisp hairline trail (minimal opacity, no bloom/blur)
      for (let i = ribbon.length - 1; i >= 0; i--) {
        ribbon[i].life -= dt * 4.4;
        if (ribbon[i].life <= 0) ribbon.splice(i, 1);
      }

      if (ribbon.length >= 2) {
        ctx.lineCap = "round";
        for (let i = 1; i < ribbon.length; i++) {
          const p0 = ribbon[i - 1];
          const p1 = ribbon[i];
          const frac = i / ribbon.length;
          const alpha = Math.max(0, Math.min(0.16, p1.life * frac * 0.16));
          ctx.strokeStyle =
            frac > 0.6
              ? `rgba(243, 229, 171, ${alpha.toFixed(3)})`
              : `rgba(241, 197, 201, ${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.5, frac * 1.25);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      // Fast, shadowBlur-free particle rendering for smooth 60/120Hz responsiveness & low glow
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.alpha -= p.decayPerSec * dt;

        if (p.alpha <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        const alphaStr = p.alpha.toFixed(3);
        if (p.kind === "ring") {
          p.size += 82 * dt;
          ctx.strokeStyle = `${p.color}${alphaStr})`;
          ctx.lineWidth = Math.max(0.6, 1.15 * p.alpha);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === "star") {
          ctx.fillStyle = `${p.color}${alphaStr})`;
          drawFourPointStar(p.x, p.y, p.size, p.rot);
          ctx.fill();
        } else {
          ctx.fillStyle = `${p.color}${alphaStr})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if ((particles.length > 0 || ribbon.length > 0) && !document.hidden) {
        animId = requestAnimationFrame(render);
      } else {
        isRunning = false;
        lastFrameTime = 0;
        animId = 0;
      }
    };

    const wakeLoop = () => {
      if (!isRunning && !document.hidden) {
        isRunning = true;
        lastFrameTime = 0;
        animId = requestAnimationFrame(render);
      }
    };

    const pushParticle = (p: Particle) => {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      particles.push(p);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      // Restrain particle scatter over dense 3D carousels and the interactive slingshot stage
      const target = e.target as HTMLElement | null;
      if (target?.closest('[role="region"], .dm-ss-section')) {
        hasLast = true;
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }

      if (!hasLast) {
        hasLast = true;
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.hypot(dx, dy);

      if (dist >= 3.5) {
        ribbon.push({ x: e.clientX, y: e.clientY, life: 1 });
        if (ribbon.length > MAX_RIBBON_POINTS) ribbon.shift();

        // Smooth sub-step interpolation so rapid mouse sweeps emit evenly spaced crisp micro-stars
        const steps = Math.min(3, Math.max(1, Math.floor(dist / 22)));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const sx = lastX + dx * t + (Math.random() - 0.5) * 4;
          const sy = lastY + dy * t + (Math.random() - 0.5) * 4;
          const isStar = Math.random() < 0.45;
          pushParticle({
            x: sx,
            y: sy,
            vx: (Math.random() - 0.5) * 24,
            vy: (Math.random() - 0.5) * 24 + 8,
            size: isStar ? Math.random() * 1.15 + 0.95 : Math.random() * 0.95 + 0.55,
            alpha: isStar ? 0.48 : 0.36,
            decayPerSec: Math.random() * 0.8 + 2.1,
            rot: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 3.4,
            kind: isStar ? "star" : "orb",
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }

        lastX = e.clientX;
        lastY = e.clientY;
        wakeLoop();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[role="region"], .dm-ss-section')) return;

      pushParticle({
        x: e.clientX,
        y: e.clientY,
        vx: 0,
        vy: 0,
        size: 3,
        alpha: 0.34,
        decayPerSec: 2.6,
        rot: 0,
        vr: 0,
        kind: "ring",
        color: "rgba(243, 229, 171, ",
      });

      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.random() * 0.5;
        const sp = 42 + Math.random() * 34;
        pushParticle({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size: 1.25,
          alpha: 0.5,
          decayPerSec: 2.3,
          rot: a,
          vr: 3.6,
          kind: i % 2 === 0 ? "star" : "orb",
          color: colors[i % colors.length],
        });
      }
      wakeLoop();
    };

    window.addEventListener("resize", sizeCanvas, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener("resize", sizeCanvas);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[98]"
      aria-hidden="true"
    />
  );
}
