"use client";

import React, { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";
import { useTheme } from "@/context/ThemeContext";
import {
  CURTAIN_EXIT_MS,
  SETTLED_HOLD_MS,
  computeLoaderProgress,
  formatLoaderPercent,
  getLoaderPhase,
  LoaderPhase,
} from "./preloaderTimeline";
import { getBrowserPerformanceTier } from "@/lib/devicePerformance";
import { LogoSnowOverlay } from "@/components/common/SnowDeposit";
import { FooterSnowPile } from "@/components/common/FooterSnowPile";

interface PreloaderProps {
  onComplete: () => void;
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const MOUSTACHE_MAIN_PATH =
  "M 11.6,40.9 L 13.0,48.6 L 17.2,57.7 L 21.5,63.2 L 26.7,68.2 L 35.6,74.1 L 46.5,78.1 L 55.9,80.0 L 70.5,80.0 L 80.9,78.1 L 90.3,75.0 L 96.0,72.2 L 104.0,67.3 L 112.5,59.5 L 117.2,53.2 L 120.9,45.5 L 122.4,39.6 L 122.8,33.2 L 124.7,27.7 L 126.1,25.5 L 131.3,20.0 L 137.0,16.8 L 141.2,15.5 L 144.5,15.0 L 151.6,15.5 L 156.8,16.8 L 161.5,19.1 L 166.2,22.3 L 175.6,31.4 L 183.2,39.6 L 189.8,44.5 L 194.5,46.8 L 201.6,48.6 L 206.7,48.6 L 212.9,47.3 L 220.4,43.6 L 219.5,46.4 L 217.6,49.1 L 211.9,54.1 L 204.9,56.8 L 196.4,57.3 L 189.3,55.4 L 182.2,51.8 L 178.5,49.1 L 160.5,31.4 L 155.4,27.7 L 151.6,25.9 L 147.3,25.0 L 141.7,25.0 L 135.6,27.3 L 131.8,30.9 L 129.9,35.5 L 132.3,33.2 L 137.4,30.9 L 146.4,30.5 L 149.7,31.4 L 154.9,34.1 L 176.1,54.5 L 185.5,60.0 L 190.7,61.8 L 195.4,62.7 L 203.4,62.7 L 212.9,60.4 L 209.1,64.1 L 205.3,66.8 L 198.3,70.4 L 192.1,72.7 L 182.7,74.5 L 170.4,74.5 L 166.7,74.1 L 154.4,70.9 L 145.5,66.8 L 134.6,59.1 L 129.0,52.7 L 126.6,48.6 L 123.8,54.1 L 123.8,55.4 L 127.5,60.0 L 137.0,68.2 L 146.4,73.6 L 153.0,76.3 L 161.0,78.6 L 169.0,80.0 L 184.1,80.0 L 193.5,78.1 L 201.1,75.4 L 205.8,73.2 L 211.5,69.5 L 219.5,61.8 L 225.1,52.7 L 226.5,49.1 L 228.0,41.8 L 228.0,35.9 L 227.0,30.9 L 224.2,24.6 L 222.3,22.3 L 222.8,23.2 L 221.4,31.8 L 219.0,35.9 L 215.2,39.6 L 211.5,41.8 L 208.2,42.7 L 203.0,43.2 L 195.9,41.4 L 189.3,37.3 L 172.3,20.0 L 164.8,14.6 L 159.1,11.9 L 149.7,9.6 L 140.3,10.0 L 134.1,11.9 L 127.5,15.5 L 122.8,20.0 L 119.1,26.4 L 117.6,30.5 L 116.7,35.0 L 116.7,38.2 L 114.8,45.5 L 112.5,50.0 L 109.2,54.5 L 101.6,61.8 L 92.7,67.7 L 86.5,70.4 L 79.5,72.7 L 69.6,74.5 L 57.3,74.5 L 49.3,73.2 L 40.3,70.0 L 33.7,66.3 L 27.1,60.4 L 28.1,60.0 L 29.5,60.9 L 36.6,62.7 L 44.6,62.7 L 52.1,60.9 L 58.7,57.7 L 63.4,54.5 L 84.2,34.6 L 88.9,31.8 L 93.6,30.5 L 100.2,30.5 L 105.9,32.3 L 108.7,34.1 L 109.6,35.5 L 108.7,32.3 L 106.3,29.1 L 104.0,27.3 L 97.8,25.0 L 92.2,25.0 L 86.1,26.8 L 82.8,28.7 L 76.6,33.6 L 69.6,41.4 L 60.1,50.0 L 55.4,53.2 L 50.7,55.4 L 46.0,56.8 L 37.0,57.3 L 31.8,55.9 L 28.1,54.1 L 21.9,48.6 L 19.6,44.5 L 20.1,43.2 L 23.8,45.9 L 30.4,48.2 L 38.4,48.6 L 42.7,47.7 L 47.4,45.9 L 53.1,42.3 L 62.0,34.1 L 64.8,30.5 L 72.9,22.7 L 78.0,19.1 L 81.8,17.3 L 91.2,15.0 L 98.3,15.5 L 106.3,18.7 L 110.6,21.8 L 112.9,24.6 L 115.3,20.0 L 115.3,19.1 L 112.5,15.9 L 105.4,11.9 L 99.3,10.0 L 89.8,9.6 L 80.4,11.9 L 74.7,14.6 L 69.6,18.2 L 60.1,27.3 L 55.4,32.7 L 49.3,38.2 L 42.7,41.8 L 36.6,43.2 L 30.9,42.7 L 28.1,41.8 L 24.3,39.6 L 20.5,35.9 L 17.7,30.0 L 17.2,22.3 L 13.5,28.7 L 12.0,33.2 Z";

const MOUSTACHE_LEFT_QUILL =
  "M 104.0,40.5 L 102.6,39.1 L 99.7,39.1 L 94.1,45.9 L 88.4,51.4 L 83.2,55.4 L 77.6,59.1 L 69.6,63.2 L 63.9,65.4 L 60.1,66.3 L 68.1,65.9 L 74.7,64.5 L 80.9,62.3 L 87.0,59.1 L 91.7,55.9 L 100.2,47.7 L 104.0,42.7 Z";

const MOUSTACHE_RIGHT_QUILL =
  "M 136.5,39.6 L 136.0,42.7 L 137.9,45.9 L 147.3,55.4 L 153.5,59.5 L 160.1,62.7 L 165.3,64.5 L 171.9,65.9 L 179.9,66.3 L 173.3,64.5 L 162.0,59.1 L 153.5,53.2 L 147.8,48.2 L 140.3,39.1 Z";

/**
 * Editorial Craft Preloader:
 * Traces the authentic Desi Muchads handlebar moustache seal in a razor-thin
 * brushed-gold hairline stroke, resolves into the crisp metallic emblem with a
 * single studio sheen pass, pairs with a compositor-driven 1px progress rule &
 * tabular counter, and lifts cleanly upward like a velvet curtain into the Hero.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const { theme } = useTheme();
  const isLight = theme === "din";

  const [phase, setPhase] = useState<LoaderPhase>("drawing");
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const onCompleteRef = useRef(onComplete);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const percentTextRef = useRef<HTMLSpanElement>(null);
  const exitingRef = useRef(false);
  const assetsReadyRef = useRef(false);
  const progressRef = useRef(0);
  const phaseRef = useRef<LoaderPhase>("drawing");
  const rafRef = useRef<number>(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const updatePhase = useCallback((next: LoaderPhase) => {
    if (phaseRef.current !== next) {
      phaseRef.current = next;
      setPhase(next);
    }
  }, []);

  const beginExit = useCallback(
    (playCue: boolean) => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(1)";
      }
      if (percentTextRef.current) {
        percentTextRef.current.textContent = "100";
      }

      if (playCue) {
        try {
          sound.playChime();
        } catch {
          // Ignore audio errors in restricted preview frames
        }
      }
      updatePhase("exiting");

      const exitMs = reducedMotion ? 220 : CURTAIN_EXIT_MS;
      window.setTimeout(() => {
        onCompleteRef.current();
      }, exitMs);
    },
    [reducedMotion, updatePhase]
  );

  const handleSkip = useCallback(() => {
    if (exitingRef.current) return;
    haptics.selection();
    beginExit(true);
  }, [beginExit]);

  // Keyboard skip (Escape / Enter / Space)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (exitingRef.current) return;
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSkip]);

  // Real font & emblem readiness tracking
  useEffect(() => {
    let active = true;
    const fontReady =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    const logoReady = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = "/desi-muchads-cropped-logo@2x.png";
      if (img.complete) resolve();
    });

    Promise.all([fontReady, logoReady]).then(() => {
      if (active) {
        assetsReadyRef.current = true;
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Compositor-only rAF timeline loop with a guaranteed hard failsafe for throttled preview iframes
  useEffect(() => {
    const startTime = performance.now();
    const isLiteDevice = getBrowserPerformanceTier() === "lite";
    const fastMode = reducedMotion || isLiteDevice;

    const failsafeTimer = setTimeout(() => {
      beginExit(false);
    }, fastMode ? 850 : 2800);
    timersRef.current.push(failsafeTimer);

    const tick = (now: number) => {
      if (exitingRef.current) return;

      const elapsed = now - startTime;
      const nextProgress = computeLoaderProgress(elapsed, {
        assetsReady: assetsReadyRef.current,
        reducedMotion: fastMode,
        previousProgress: progressRef.current,
      });

      progressRef.current = nextProgress;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${nextProgress.toFixed(4)})`;
      }
      if (percentTextRef.current) {
        percentTextRef.current.textContent = formatLoaderPercent(nextProgress);
      }

      const nextPhase = getLoaderPhase(nextProgress, false);
      updatePhase(nextPhase);

      if (nextProgress >= 1) {
        const holdTimer = setTimeout(
          () => beginExit(true),
          reducedMotion ? 60 : SETTLED_HOLD_MS
        );
        timersRef.current.push(holdTimer);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [beginExit, reducedMotion, updatePhase]);

  const isRevealing = phase === "revealing" || phase === "settled" || phase === "exiting";
  const isExiting = phase === "exiting";

  return (
    <motion.div
      key="dm-editorial-preloader"
      data-testid="preloader"
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-label="Loading Desi Muchads"
      onClick={handleSkip}
      initial={{ y: "0%", opacity: 1 }}
      animate={
        isExiting
          ? reducedMotion
            ? { opacity: 0 }
            : { y: "-100%" }
          : { y: "0%", opacity: 1 }
      }
      transition={{
        duration: reducedMotion ? 0.22 : CURTAIN_EXIT_MS / 1000,
        ease: [0.76, 0, 0.24, 1],
      }}
      className={`fixed inset-0 z-[999] overflow-hidden select-none min-h-[100dvh] flex flex-col items-center justify-center px-6 cursor-pointer ${
        isLight ? "bg-[#f7f6f0] text-[#121215]" : "bg-[#240711] text-[#FFF5F6]"
      }`}
    >
      {/* Subtle studio key-light vignette */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isLight
            ? "bg-[radial-gradient(ellipse_48%_38%_at_50%_46%,rgba(154,118,40,0.06)_0%,transparent_72%)]"
            : "bg-[radial-gradient(ellipse_56%_44%_at_50%_46%,rgba(94,26,46,0.48)_0%,rgba(241,197,201,0.06)_48%,transparent_76%)]"
        }`}
      />

      {/* Centered Editorial Lockup */}
      <motion.div
        animate={
          isExiting
            ? { y: reducedMotion ? 0 : -22, opacity: 0 }
            : { y: 0, opacity: 1 }
        }
        transition={{
          duration: reducedMotion ? 0.16 : 0.42,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative z-10 flex flex-col items-center w-full max-w-[260px] sm:max-w-[288px]"
      >
        {/* Emblem Stage: Vector Engraving Stroke -> Official Chrome Moustache */}
        <div className="relative w-44 sm:w-56 aspect-[240/90] flex items-center justify-center">
          {/* Layer 1: Instant-paint Hairline Brass Engraving Trace (dissolves cleanly once emblem resolves) */}
          <svg
            viewBox="0 0 240 90"
            fill="none"
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full overflow-visible pointer-events-none transition-opacity duration-500 ease-out ${
              isRevealing ? "opacity-0" : "opacity-100"
            }`}
          >
            {/* Whisper-subtle engraving guide visible from 0ms */}
            <path
              d={MOUSTACHE_MAIN_PATH}
              stroke={isLight ? "#8f6d24" : "#D4AF37"}
              strokeWidth={0.85}
              strokeOpacity={0.18}
              vectorEffect="non-scaling-stroke"
            />
            {/* Active calligraphic gold stroke trace */}
            <path
              d={MOUSTACHE_MAIN_PATH}
              pathLength={1}
              stroke={isLight ? "#8f6d24" : "#D4AF37"}
              strokeWidth={1.25}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="dm-preloader-stroke"
            />
            <path
              d={MOUSTACHE_LEFT_QUILL}
              pathLength={1}
              stroke={isLight ? "#8f6d24" : "#F3E5AB"}
              strokeWidth={1}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="dm-preloader-stroke-quill"
            />
            <path
              d={MOUSTACHE_RIGHT_QUILL}
              pathLength={1}
              stroke={isLight ? "#8f6d24" : "#F3E5AB"}
              strokeWidth={1}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="dm-preloader-stroke-quill"
            />
          </svg>

          {/* Layer 2: Official Metallic Moustache Emblem */}
          <motion.div
            initial={false}
            animate={
              isRevealing || reducedMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.985 }
            }
            transition={{
              duration: reducedMotion ? 0.15 : 0.54,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative w-full h-full flex items-center justify-center overflow-hidden"
          >
            <img
              src="/desi-muchads-cropped-logo@2x.png"
              srcSet="/desi-muchads-cropped-logo.png 1x, /desi-muchads-cropped-logo@2x.png 2x"
              alt="Desi Muchads"
              draggable={false}
              className={`relative z-10 w-[91%] h-auto object-contain ${
                isLight
                  ? "brightness-[0.22] contrast-125 drop-shadow-[0_6px_16px_rgba(18,18,21,0.16)]"
                  : "drop-shadow-[0_10px_28px_rgba(0,0,0,0.68)] drop-shadow-[0_0_16px_rgba(243,229,171,0.14)]"
              }`}
            />
            {isRevealing && (
              <LogoSnowOverlay
                logoSrc="/desi-muchads-cropped-logo@2x.png"
                side="right"
                className="inset-x-[4.5%]"
              />
            )}

            {/* Single restrained studio specular sheen sweep once emblem resolves */}
            {!reducedMotion && isRevealing && (
              <motion.span
                aria-hidden="true"
                initial={{ x: "-120%", opacity: 0 }}
                animate={{ x: "220%", opacity: [0, 0.55, 0] }}
                transition={{
                  duration: 0.82,
                  delay: 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`pointer-events-none absolute inset-y-0 -left-1/4 w-1/3 z-20 skew-x-[-20deg] ${
                  isLight
                    ? "bg-gradient-to-r from-transparent via-white/50 to-transparent"
                    : "bg-gradient-to-r from-transparent via-[#F3E5AB]/30 to-transparent mix-blend-screen"
                }`}
              />
            )}
          </motion.div>
        </div>

        {/* Masked Editorial Wordmark (animates immediately via CSS from first paint) */}
        <div className="mt-8 overflow-hidden">
          <p
            className={`dm-preloader-wordmark font-royal font-semibold text-xs sm:text-[13px] tracking-[0.34em] pl-[0.34em] uppercase whitespace-nowrap ${
              isLight ? "text-[#121215]" : "text-[#f4f4f0]"
            }`}
          >
            DESI MUCHADS
          </p>
        </div>

        {/* Hairline 1px Compositor Progress Rule + Quiet Tabular Readout */}
        <div className="relative mt-6 w-full">
          <div
            className={`relative h-[1px] w-full overflow-hidden ${
              isLight ? "bg-black/10" : "bg-white/[0.12]"
            }`}
          >
            <div
              ref={progressBarRef}
              style={{ transform: "scaleX(0)" }}
              className={`h-full w-full origin-left will-change-transform ${
                isLight
                  ? "bg-gradient-to-r from-[#8f6d24]/70 via-[#121215] to-[#121215]"
                  : "bg-gradient-to-r from-[#D4AF37]/75 via-[#F3E5AB] to-white"
              }`}
            />
          </div>

          <div
            className={`mt-2.5 flex items-center justify-between text-[11px] leading-none ${
              isLight ? "text-zinc-600" : "text-zinc-400"
            }`}
          >
            <span className="font-sans tracking-[0.14em] whitespace-nowrap">
              Bengaluru
            </span>
            <span
              ref={percentTextRef}
              data-testid="preloader-percent"
              className={`font-mono tabular-nums tracking-[0.08em] ${
                isLight ? "text-zinc-900" : "text-zinc-200"
              }`}
            >
              00
            </span>
          </div>
        </div>
      </motion.div>

      {/* Quiet Accessible Skip Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleSkip();
        }}
        className={`absolute bottom-7 sm:bottom-9 z-10 min-h-[44px] px-4 inline-flex items-center justify-center font-sans text-[11px] tracking-[0.18em] uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 ${
          isLight
            ? "text-zinc-500 hover:text-[#121215] focus-visible:outline-[#121215]"
            : "text-zinc-400 hover:text-zinc-100 focus-visible:outline-[#F3E5AB]"
        }`}
      >
        Skip
      </button>

      {/* Photorealistic Winter Snowbank Pile resting along bottom edge of loading screen */}
      <FooterSnowPile
        staticMode
        heightClassName="h-[88px] sm:h-[124px] lg:h-[150px]"
      />

      {/* Hairline Trailing Brass Edge as Curtain Lifts */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1px] z-30 ${
          isLight
            ? "bg-gradient-to-r from-transparent via-[#8f6d24]/35 to-transparent"
            : "bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-transparent"
        }`}
      />
    </motion.div>
  );
}
