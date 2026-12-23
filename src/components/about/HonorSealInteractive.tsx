"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import {
  appendSealImprint,
  computeCardTilt,
  type SealImprint,
} from "@/lib/aboutMotion";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";

export function HonorSealInteractive() {
  const prefersReducedMotion = useReducedMotion();
  const plateRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);
  const [imprints, setImprints] = useState<SealImprint[]>([]);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const stampAt = (xPercent: number, yPercent: number) => {
    const id = nextIdRef.current++;
    setImprints((prev) => appendSealImprint(prev, xPercent, yPercent, id, 6));
    sound.playChime();
    haptics.heavy();
  };

  const handlePlatePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !plateRef.current) return;
    const rect = plateRef.current.getBoundingClientRect();
    const tilt = computeCardTilt(e.clientX, e.clientY, rect, 6);
    setSpot({ x: tilt.spotX, y: tilt.spotY, active: true });
  };

  const handlePlateClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!plateRef.current) return;
    const rect = plateRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    stampAt(xPercent, yPercent);
  };

  const handleReset = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setImprints([]);
    sound.playTick();
    haptics.selection();
  };

  return (
    <div className="relative flex flex-col gap-2.5">
      <div
        ref={plateRef}
        onClick={handlePlateClick}
        onPointerMove={handlePlatePointerMove}
        onPointerLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
        data-testid="honor-seal-plate"
        data-imprint-count={imprints.length}
        className="dm-snow-box group relative h-[220px] sm:h-[250px] rounded-2xl bg-[#09090b]/85 border border-white/12 hover:border-[#F3E5AB]/40 overflow-hidden select-none cursor-crosshair transition-colors duration-300 shadow-[inset_0_1px_0_rgba(243,229,171,0.16)]"
      >
        {/* Subtle engraved architectural grid lines */}
        <svg
          viewBox="0 0 360 240"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
          aria-hidden="true"
        >
          <line x1="0" y1="120" x2="360" y2="120" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          <line x1="180" y1="0" x2="180" y2="240" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          <circle cx="180" cy="120" r="68" fill="none" stroke="rgba(243,229,171,0.14)" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="180" cy="120" r="96" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        </svg>

        {/* Pointer-tracked brass glint across plate */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-250"
          style={{
            opacity: spot.active ? 1 : 0.3,
            background: `radial-gradient(circle 140px at ${spot.x}% ${spot.y}%, rgba(243, 229, 171, 0.16), transparent 72%)`,
          }}
        />

        {/* Center resting emblem guide when no imprints yet */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300 ${
            imprints.length > 0 ? "opacity-20" : "opacity-80"
          }`}
        >
          <div className="w-20 h-20 rounded-full border border-[#D4AF37]/35 flex items-center justify-center">
            <img
              src="/desi-muchads-cropped-logo.png"
              alt=""
              className="w-12 h-auto object-contain opacity-75"
            />
          </div>
        </div>

        {/* Stamped Brass Seal Imprints */}
        <AnimatePresence>
          {imprints.map((imprint) => (
            <motion.div
              key={imprint.id}
              aria-hidden="true"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 1.55, rotate: imprint.rotationDeg - 8 }
              }
              animate={{ opacity: 1, scale: 1, rotate: imprint.rotationDeg }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 360, damping: 22 }}
              style={{
                left: `${imprint.xPercent}%`,
                top: `${imprint.yPercent}%`,
              }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            >
              {/* Expanding hairline brass shockwave */}
              {!prefersReducedMotion && (
                <motion.span
                  initial={{ scale: 0.7, opacity: 0.85 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-full border border-[#F3E5AB]/70"
                />
              )}

              <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full bg-[#0c0c0f]/95 border border-[#F3E5AB]/65 shadow-[0_0_24px_rgba(212,175,55,0.22),inset_0_1px_0_rgba(243,229,171,0.45)] flex items-center justify-center">
                <div className="w-[54px] h-[54px] sm:w-[62px] sm:h-[62px] rounded-full border border-dashed border-[#D4AF37]/50 flex items-center justify-center">
                  <img
                    src="/desi-muchads-cropped-logo.png"
                    alt=""
                    className="w-9 sm:w-11 h-auto object-contain"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Quiet corner interactive affordance controls */}
        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const spreadX = 28 + ((nextIdRef.current * 23) % 46);
              const spreadY = 30 + ((nextIdRef.current * 19) % 40);
              stampAt(spreadX, spreadY);
            }}
            data-testid="honor-seal-stamp-btn"
            className="pointer-events-auto px-3 py-1.5 min-h-[36px] rounded-lg bg-white/[0.06] hover:bg-[#F3E5AB]/15 border border-white/15 hover:border-[#F3E5AB]/45 text-[11px] font-mono uppercase tracking-wider text-zinc-200 hover:text-[#F3E5AB] transition-colors cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] touch-manipulation"
          >
            Stamp Seal
          </button>

          {imprints.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              data-testid="honor-seal-reset"
              aria-label="Clear stamped seals"
              className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-black/70 hover:bg-white/10 border border-white/12 text-[11px] font-mono uppercase tracking-wider text-zinc-400 hover:text-white transition-colors cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] touch-manipulation"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span className="tabular-nums">{imprints.length}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
