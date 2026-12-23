"use client";

import React, { useCallback, useRef } from "react";
import { emitSnowPuff } from "@/lib/christmasSeason";
import { useWinterSeasonActive } from "@/lib/useChristmasSeason";

type SnowSide = "left" | "right";

/**
 * Exact alpha-silhouette snow deposit masked strictly INSIDE a logo's curves.
 * Clings organically to one windward shoulder (left OR right) with granular
 * crystalline snow texture and zero floating overhang.
 */
export function LogoSnowOverlay({
  logoSrc,
  side = "right",
  className = "",
  forceVisible = false,
}: {
  logoSrc: string;
  side?: SnowSide;
  className?: string;
  forceVisible?: boolean;
}) {
  const winterActive = useWinterSeasonActive();
  if (!forceVisible && !winterActive) return null;

  const anchorX = side === "right" ? "84%" : "16%";
  const gradAngle = side === "right" ? "205deg" : "155deg";

  return (
    <span
      aria-hidden="true"
      data-winter-snow={`logo-${side}`}
      className={`pointer-events-none select-none absolute inset-0 z-20 ${className}`}
      style={{
        WebkitMaskImage: `url("${logoSrc}")`,
        maskImage: `url("${logoSrc}")`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    >
      <span
        className="block w-full h-full"
        style={{
          backgroundImage: `linear-gradient(${gradAngle}, rgba(255,255,255,0.96) 0%, rgba(235,243,255,0.86) 36%, rgba(168,192,226,0.45) 62%, transparent 80%), url("/winter/snow-grain-tile.png")`,
          backgroundSize: "100% 100%, 56px 56px",
          backgroundBlendMode: "normal, overlay",
          WebkitMaskImage: `radial-gradient(ellipse 56% 74% at ${anchorX} 12%, #000 0%, rgba(0,0,0,0.82) 34%, rgba(0,0,0,0.34) 56%, transparent 78%)`,
          maskImage: `radial-gradient(ellipse 56% 74% at ${anchorX} 12%, #000 0%, rgba(0,0,0,0.82) 34%, rgba(0,0,0,0.34) 56%, transparent 78%)`,
        }}
      />
    </span>
  );
}

/**
 * Single-side curved corner snow drift tucked strictly FLUSH inside a card,
 * panel, or button's rounded top-left or top-right corner (`rounded-t*` inherited).
 * Never hovers outside the structure and never covers the whole edge.
 */
export function CornerSnowDrift({
  side = "right",
  className = "",
  interactive = true,
  forceVisible = false,
}: {
  side?: SnowSide;
  className?: string;
  interactive?: boolean;
  forceVisible?: boolean;
}) {
  const winterActive = useWinterSeasonActive();
  const lastPuffRef = useRef(0);

  const handlePuff = useCallback(
    (e: React.PointerEvent<HTMLSpanElement>) => {
      if (!interactive) return;
      const now = performance.now();
      if (now - lastPuffRef.current < 190) return;
      lastPuffRef.current = now;
      const rect = e.currentTarget.getBoundingClientRect();
      emitSnowPuff(
        side === "right" ? rect.right - rect.width * 0.28 : rect.left + rect.width * 0.28,
        rect.top + rect.height * 0.28,
        { count: 8, intensity: 0.95, spreadX: Math.min(36, rect.width * 0.35) }
      );
    },
    [interactive, side]
  );

  if (!forceVisible && !winterActive) return null;

  const src =
    side === "right" ? "/winter/snow-corner-right.png" : "/winter/snow-corner-left.png";

  return (
    <span
      aria-hidden="true"
      data-winter-snow={`corner-${side}`}
      onPointerEnter={interactive ? handlePuff : undefined}
      onPointerDown={interactive ? handlePuff : undefined}
      className={`dm-snow-cap pointer-events-none select-none absolute top-0 z-20 overflow-hidden ${
        side === "right"
          ? "right-0 rounded-tr-[inherit]"
          : "left-0 rounded-tl-[inherit]"
      } ${className}`}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        decoding="async"
        className="w-full h-full object-cover object-top select-none"
      />
    </span>
  );
}

/**
 * Exact glyph-shaped snow deposit clipped directly onto ONE windward shoulder
 * of a display word (`TECH`, `MEETS`, `CREATIVITY`, etc.).
 * Follows every single curve and serif of the typography with zero floating bar.
 */
export function WordSnowGlyph({
  text,
  side = "right",
  className = "",
}: {
  text: string;
  side?: SnowSide;
  className?: string;
}) {
  const winterActive = useWinterSeasonActive();
  if (!winterActive) return null;

  const anchorX = side === "right" ? "84%" : "16%";
  const gradAngle = side === "right" ? "204deg" : "156deg";

  return (
    <span
      aria-hidden="true"
      data-winter-snow={`word-${side}`}
      className={`pointer-events-none select-none absolute inset-0 z-20 ${className}`}
      style={{
        backgroundImage: `linear-gradient(${gradAngle}, #ffffff 0%, #f2f7ff 24%, #b6d1f5 52%, rgba(126,162,216,0.58) 72%, transparent 90%), url("/winter/snow-grain-tile.png")`,
        backgroundSize: "100% 100%, 80px 80px",
        backgroundBlendMode: "normal, soft-light",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitMaskImage: `radial-gradient(ellipse 62% 72% at ${anchorX} 6%, #000 0%, rgba(0,0,0,0.92) 34%, rgba(0,0,0,0.52) 56%, transparent 80%)`,
        maskImage: `radial-gradient(ellipse 62% 72% at ${anchorX} 6%, #000 0%, rgba(0,0,0,0.92) 34%, rgba(0,0,0,0.52) 56%, transparent 80%)`,
        filter:
          "drop-shadow(0 -1.5px 1.5px rgba(255, 255, 255, 0.55)) drop-shadow(0 1.5px 1.5px rgba(12, 22, 46, 0.45))",
      }}
    >
      {text}
    </span>
  );
}
