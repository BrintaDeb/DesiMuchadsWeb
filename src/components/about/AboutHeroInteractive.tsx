"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  computeCardTilt,
  formatAnimatedMetric,
  type MetricDescriptor,
} from "@/lib/aboutMotion";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";

export const ABOUT_HERO_METRICS: MetricDescriptor[] = [
  {
    id: "roas",
    label: "Blended ROAS",
    target: 5.8,
    decimals: 1,
    suffix: "X",
    accent: true,
    gaugeRatio: 0.88,
  },
  {
    id: "works",
    label: "Works",
    target: 33,
    decimals: 0,
    suffix: "+",
    gaugeRatio: 0.82,
  },
  {
    id: "craft",
    label: "Craft",
    target: 100,
    decimals: 0,
    suffix: "%",
    gaugeRatio: 1,
  },
  {
    id: "pagespeed",
    label: "PageSpeed",
    target: 99,
    decimals: 0,
    suffix: "",
    gaugeRatio: 0.99,
  },
];

const FACET_NODES = [
  { id: "BLR", x: 150, y: 242, label: "BLR", tx: 150, ty: 258, anchor: "middle" as const },
  { id: "DEL", x: 150, y: 58, label: "DEL", tx: 150, ty: 46, anchor: "middle" as const },
  { id: "BOM", x: 64, y: 186, label: "BOM", tx: 48, ty: 190, anchor: "end" as const },
];

const COMPASS_TICKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30 * Math.PI) / 180;
  return {
    i,
    major: i % 3 === 0,
    x1: Number((150 + Math.cos(angle) * 124).toFixed(2)),
    y1: Number((150 + Math.sin(angle) * 124).toFixed(2)),
    x2: Number((150 + Math.cos(angle) * 133).toFixed(2)),
    y2: Number((150 + Math.sin(angle) * 133).toFixed(2)),
  };
});

export function AboutHeroMedallion() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLButtonElement>(null);
  const rippleIdRef = useRef(0);
  const [impulseCount, setImpulseCount] = useState(0);
  const [ripples, setRipples] = useState<number[]>([]);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 20, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 20, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const tilt = computeCardTilt(e.clientX, e.clientY, rect, 11);
    rawRotateX.set(tilt.rotateX);
    rawRotateY.set(tilt.rotateY);
    setSpot({ x: tilt.spotX, y: tilt.spotY, active: true });
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    setSpot((prev) => ({ ...prev, active: false }));
  };

  const triggerImpulse = () => {
    const nextRippleId = ++rippleIdRef.current;
    setImpulseCount((prev) => prev + 1);
    setRipples((existing) => [...existing.slice(-2), nextRippleId]);
    sound.playPluck(240 + (nextRippleId % 4) * 32);
    haptics.selection();
  };

  const activeCityIndex = impulseCount % FACET_NODES.length;

  return (
    <div
      className="relative flex items-center justify-center lg:justify-end"
      style={{ perspective: "1100px" }}
    >
      <motion.button
        ref={containerRef}
        type="button"
        onClick={triggerImpulse}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        data-testid="about-hero-medallion"
        data-impulse-count={impulseCount}
        aria-label="Interact with Desi Muchads studio seal"
        style={prefersReducedMotion ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.965 }}
        className="group relative w-[250px] h-[250px] sm:w-[300px] sm:h-[300px] rounded-full dm-surface-panel border border-white/15 hover:border-[#F3E5AB]/45 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] transition-[border-color,box-shadow] duration-300 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)] overflow-hidden touch-manipulation"
      >
        {/* Dynamic pointer-tracked specular brass reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0.35,
            background: `radial-gradient(circle 140px at ${spot.x}% ${spot.y}%, rgba(243, 229, 171, 0.22), rgba(212, 175, 55, 0.06) 46%, transparent 74%)`,
          }}
        />

        {/* Expanding brass vector ripples on tap/click */}
        <AnimatePresence>
          {!prefersReducedMotion &&
            ripples.map((rippleId) => (
              <motion.span
                key={rippleId}
                aria-hidden="true"
                initial={{ scale: 0.36, opacity: 0.72 }}
                animate={{ scale: 1.18, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-3 rounded-full border border-[#F3E5AB]/60"
              />
            ))}
        </AnimatePresence>

        {/* Architectural Calibration SVG Geometry */}
        <svg
          viewBox="0 0 300 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Outer hairline compass ticks */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { rotate: impulseCount * 45 }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            style={{ transformOrigin: "150px 150px" }}
          >
            <circle
              cx="150"
              cy="150"
              r="134"
              fill="none"
              stroke="rgba(243,229,171,0.22)"
              strokeWidth="1"
              strokeDasharray="2 7"
            />
            {COMPASS_TICKS.map((tick) => (
              <line
                key={tick.i}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.major ? "rgba(243,229,171,0.68)" : "rgba(255,255,255,0.18)"}
                strokeWidth={tick.major ? "1.35" : "0.8"}
              />
            ))}
          </motion.g>

          {/* Counter-rotating inner architectural ring */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { rotate: -impulseCount * 60 }}
            transition={{ type: "spring", stiffness: 135, damping: 20 }}
            style={{ transformOrigin: "150px 150px" }}
          >
            <circle
              cx="150"
              cy="150"
              r="98"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />
            <path
              d="M 150 52 A 98 98 0 0 1 248 150"
              fill="none"
              stroke="rgba(243,229,171,0.78)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M 150 248 A 98 98 0 0 1 52 150"
              fill="none"
              stroke="rgba(212,175,55,0.45)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </motion.g>

          {/* Subtle Studio Footprint Triangle (BLR · DEL · BOM) */}
          <polygon
            points="150,58 64,186 150,242"
            fill="rgba(212,175,55,0.04)"
            stroke="rgba(243,229,171,0.22)"
            strokeWidth="0.85"
          />

          {FACET_NODES.map((node, idx) => {
            const isHighlighted = idx === activeCityIndex;
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isHighlighted ? 4.5 : 2.8}
                  fill={isHighlighted ? "#F3E5AB" : "rgba(255,255,255,0.38)"}
                />
                <text
                  x={node.tx}
                  y={node.ty}
                  textAnchor={node.anchor}
                  fill={isHighlighted ? "#F3E5AB" : "rgba(161,161,170,0.75)"}
                  fontSize="8.5"
                  fontFamily="var(--font-space), monospace"
                  letterSpacing="1.2"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Elevated Obsidian Center Medallion with Authentic Moustache Emblem */}
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: impulseCount > 0 ? [1, 0.9, 1.06, 1] : 1,
                }
          }
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#09090b]/92 border border-[#D4AF37]/45 group-hover:border-[#F3E5AB]/80 flex flex-col items-center justify-center shadow-[inset_0_1px_0_rgba(243,229,171,0.35),0_12px_32px_rgba(0,0,0,0.85)] transition-colors duration-300"
          style={prefersReducedMotion ? undefined : { transform: "translateZ(26px)" }}
        >
          <img
            src="/desi-muchads-cropped-logo.png"
            alt="Desi Muchads Emblem"
            className="w-16 sm:w-20 h-auto object-contain select-none transition-transform duration-300 group-hover:scale-105"
          />
          <span className="mt-1.5 text-[9px] font-mono tracking-[0.22em] uppercase text-[#F3E5AB]/85 tabular-nums">
            EST. 2024
          </span>
        </motion.div>
      </motion.button>
    </div>
  );
}

interface MetricTileProps {
  metric: MetricDescriptor;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
}

function AboutMetricTile({ metric, index, isSelected, onSelect }: MetricTileProps) {
  const prefersReducedMotion = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [progress, setProgress] = useState(0);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId = 0;
    const durationMs = 950 + index * 110;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const nextProgress = Math.min(1, elapsed / durationMs);
      setProgress(nextProgress);
      if (nextProgress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [index, prefersReducedMotion]);

  const effectiveProgress = prefersReducedMotion ? 1 : progress;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const tilt = computeCardTilt(e.clientX, e.clientY, rect, 6);
    setSpot({ x: tilt.spotX, y: tilt.spotY, active: true });
  };

  const circumference = 2 * Math.PI * 12;
  const dashOffset = circumference * (1 - metric.gaugeRatio * effectiveProgress);

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={onSelect}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      aria-pressed={isSelected}
      data-testid={`about-metric-${metric.id}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      className={`group relative p-4 sm:p-5 rounded-2xl dm-card-luxe text-left overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] touch-manipulation ${
        isSelected ? "border-[#F3E5AB]/55" : ""
      }`}
    >
      {/* Shared animated highlight ring when focused/selected */}
      {isSelected && (
        <motion.span
          layoutId="about-metric-focus"
          aria-hidden="true"
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="pointer-events-none absolute inset-0 rounded-2xl border border-[#F3E5AB]/60 shadow-[inset_0_0_24px_rgba(212,175,55,0.12)]"
        />
      )}

      {/* Pointer-tracked radial champagne light sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-250"
        style={{
          opacity: spot.active || isSelected ? 1 : 0,
          background: `radial-gradient(circle 120px at ${spot.x}% ${spot.y}%, rgba(243, 229, 171, 0.14), transparent 72%)`,
        }}
      />

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div>
          <span className="text-zinc-400 text-[10.5px] font-mono uppercase block mb-1">
            {metric.label}
          </span>
          <div
            className={`font-display font-bold text-2xl sm:text-4xl tabular-nums transition-colors duration-200 ${
              metric.accent || isSelected ? "text-[#F3E5AB]" : "text-white"
            }`}
          >
            {formatAnimatedMetric(metric, effectiveProgress)}
          </div>
        </div>

        {/* Minimal precision progress arc visualizing the exact metric */}
        <svg
          viewBox="0 0 32 32"
          className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 -rotate-90 mt-0.5"
          aria-hidden="true"
        >
          <circle
            cx="16"
            cy="16"
            r="12"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1.6"
          />
          <circle
            cx="16"
            cy="16"
            r="12"
            fill="none"
            stroke={metric.accent || isSelected ? "#F3E5AB" : "rgba(255,255,255,0.65)"}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
      </div>
    </motion.button>
  );
}

export function AboutMetricStrip() {
  const [selectedId, setSelectedId] = useState<string>("roas");

  return (
    <div
      className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-8 sm:mt-14"
      data-testid="about-metric-strip"
    >
      {ABOUT_HERO_METRICS.map((metric, idx) => (
        <AboutMetricTile
          key={metric.id}
          metric={metric}
          index={idx}
          isSelected={selectedId === metric.id}
          onSelect={() => {
            setSelectedId(metric.id);
            sound.playTick();
            haptics.selection();
          }}
        />
      ))}
    </div>
  );
}
