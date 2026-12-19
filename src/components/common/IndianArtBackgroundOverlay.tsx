"use client";

import React, { useEffect, useRef } from "react";
import { ConstellationCanvas } from "@/components/hero/ConstellationCanvas";
import { computeVelvetLightPercent } from "@/lib/velvetPalette";

/**
 * Authentic Hand-Embroidered Zardozi Gold Artistry on Royal Burgundy Silk Velvet (#5E1A2E)
 * accented with Rose-Blush Silk Sheen (#F1C5C9) and restrained Electric Chartreuse (#C8E61C).
 *
 * 1. Photorealistic macro textile tapestry where the Indian royal lotus, peacock feathers,
 *    and curving vine filigree are physically hand-embroidered in raised 24k metallic Zari/Zardozi
 *    gold thread directly into crushed royal burgundy silk velvet folds (desktop 16:9 & mobile 9:16).
 * 2. Continuous brushed plush silk-velvet micro-pile glaze across the entire viewport (zero tile seams).
 * 3. Subtle pointer-tracked studio key-light that grazes the raised gold threads & velvet nap
 *    on desktop fine pointers (compositor-only CSS variables, zero React re-renders).
 * 4. Balanced burgundy wine readability scrim preserving every lotus & peacock thread while
 *    keeping foreground typography crisp at WCAG AA+ contrast.
 */
export function IndianArtBackgroundOverlay() {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReduced) return;

    let rafId = 0;
    let latestX = 50;
    let latestY = 36;

    const flush = () => {
      rafId = 0;
      if (backdropRef.current) {
        backdropRef.current.style.setProperty("--velvet-x", `${latestX}%`);
        backdropRef.current.style.setProperty("--velvet-y", `${latestY}%`);
      }
    };

    const handleMove = (e: PointerEvent) => {
      const { xPct, yPct } = computeVelvetLightPercent(
        e.clientX,
        e.clientY,
        window.innerWidth,
        window.innerHeight
      );
      latestX = xPct;
      latestY = yPct;
      if (!rafId) {
        rafId = requestAnimationFrame(flush);
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
    };
  }, []);

  return (
    <div
      ref={backdropRef}
      aria-hidden="true"
      data-testid="velvet-gold-backdrop"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full max-w-full overflow-hidden select-none bg-[#240711]"
      style={
        {
          "--velvet-x": "50%",
          "--velvet-y": "36%",
        } as React.CSSProperties
      }
    >
      {/* 1. Preserved Original 24k Zardozi Lotus & Peacock Design on Royal Burgundy Velvet (upgraded with studio macro realism) */}
      <picture className="absolute inset-0 block w-full h-full overflow-hidden">
        <source media="(min-width: 640px)" srcSet="/art/zardozi-velvet-desktop.jpg" />
        <img
          src="/art/zardozi-velvet-mobile.jpg"
          alt="24k Zardozi gold lotus and peacock embroidery on royal burgundy silk velvet"
          referrerPolicy="no-referrer"
          decoding="async"
          fetchPriority="high"
          className="w-full h-full object-cover object-center scale-[1.01] opacity-[0.92] filter brightness-[0.76] contrast-[1.12] saturate-[1.05]"
        />
      </picture>

      {/* 2. Continuous Plush Silk-Velvet Pile Micro-Texture (desktop/tablet only to keep simple phones fast) */}
      <div
        className="hidden sm:block absolute inset-0 opacity-[0.22] mix-blend-soft-light"
        style={{
          backgroundImage: "url('/art/velvet-plush-weave.jpg')",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      />

      {/* Directional Studio Chiaroscuro & #5E1A2E Royal Burgundy Fold Depth Calibration (solid tint on mobile, multiply on desktop) */}
      <div
        className="absolute inset-0 sm:mix-blend-multiply opacity-50 sm:opacity-45"
        style={{
          background:
            "linear-gradient(148deg, rgba(94, 26, 46, 0.58) 0%, rgba(46, 10, 22, 0.72) 52%, rgba(18, 3, 9, 0.88) 100%)",
        }}
      />

      {/* 3. Interactive Studio Key-Light Specular Sheen (glints realistically off raised 24k gold bullion threads on desktop) */}
      <div
        className="hidden lg:block absolute inset-0 mix-blend-soft-light pointer-events-none transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(660px circle at var(--velvet-x, 38%) var(--velvet-y, 32%), rgba(248, 232, 184, 0.32) 0%, rgba(241, 197, 201, 0.14) 36%, transparent 72%)",
        }}
      />
      <div
        className="hidden lg:block absolute inset-0 mix-blend-color-dodge opacity-[0.12] pointer-events-none"
        style={{
          background:
            "radial-gradient(420px circle at var(--velvet-x, 38%) var(--velvet-y, 32%), rgba(243, 229, 171, 0.68) 0%, rgba(212, 175, 55, 0.20) 38%, transparent 70%)",
        }}
      />

      {/* Upper-Left Photoshoot Softbox Specular Highlight (#F1C5C9 pale rose-blush silk sheen, desktop/tablet) */}
      <div
        className="hidden sm:block absolute inset-0 mix-blend-soft-light pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 64% 46% at 15% 11%, rgba(241, 197, 201, 0.22) 0%, rgba(94, 26, 46, 0.10) 46%, transparent 74%)",
        }}
      />

      {/* Restrained #C8E61C Chartreuse Gallery Rim Bounce (desktop/tablet couture edge light) */}
      <div
        className="hidden sm:block absolute -bottom-24 -right-24 w-[540px] h-[540px] rounded-full mix-blend-screen pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(200, 230, 28, 0.08) 0%, rgba(200, 230, 28, 0.022) 42%, transparent 70%)",
        }}
      />

      {/* 4. Subtle Dark Royal-Burgundy Readability Gradient (keeps all foreground text razor-legible while preserving outer Zardozi artistry) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(18, 3, 9, 0.66) 0%, rgba(24, 5, 12, 0.38) 24%, rgba(24, 5, 12, 0.42) 74%, rgba(12, 2, 6, 0.82) 100%)",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 46%, rgba(18, 3, 9, 0.46) 0%, rgba(18, 3, 9, 0.24) 58%, rgba(10, 2, 5, 0.66) 100%)",
        }}
      />

      {/* Subtle Photoshoot Rim Shadow Depth Frame (desktop/tablet) */}
      <div
        className="hidden sm:block absolute inset-0 pointer-events-none shadow-[inset_0_0_120px_rgba(12,2,6,0.72)]"
      />

      {/* 5. Interactive Micro-Star Constellation Canvas (desktop only) */}
      <div className="hidden sm:block">
        <ConstellationCanvas />
      </div>
    </div>
  );
}
