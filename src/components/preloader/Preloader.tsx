"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * Kinetic Logo-Only Sanctuary Loader:
 * Features the official Desi Muchads handlebar moustache logo with organic motion,
 * metallic sheen sweep, and bespoke rotating Indian astrolabe/lotus line artistry,
 * followed by the smooth bitwip-style vertical curtain wipe into Hero.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const [curtainExit, setCurtainExit] = useState(false);
  const [hasSkipped, setHasSkipped] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishIntro = useCallback(() => {
    setCurtainExit(true);
    const doneTimer = setTimeout(() => {
      onCompleteRef.current();
    }, 620);
    timersRef.current.push(doneTimer);
  }, []);

  const fastForward = useCallback(() => {
    if (curtainExit || hasSkipped) return;
    setHasSkipped(true);
    sound.playChime();
    haptics.success();
    finishIntro();
  }, [curtainExit, hasSkipped, finishIntro]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (curtainExit || hasSkipped) return;
      if (e.key === " " || e.key === "Enter" || e.key === "Escape") {
        e.preventDefault();
        fastForward();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [fastForward, curtainExit, hasSkipped]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const holdDuration = prefersReducedMotion ? 450 : 1450;
    const t = setTimeout(() => {
      sound.playChime();
      finishIntro();
    }, holdDuration);
    timersRef.current.push(t);

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [finishIntro]);

  return (
    <motion.div
      key="dm-logo-rideau"
      onClick={fastForward}
      initial={{ y: "0%" }}
      animate={curtainExit ? { y: "105%" } : { y: "0%" }}
      transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[999] bg-[#09090b] overflow-hidden select-none min-h-[100dvh] cursor-pointer"
      aria-label="Loading screen"
    >
      <motion.div
        animate={curtainExit ? { y: "-100%" } : { y: "0%" }}
        transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-0 flex items-center justify-center px-4 sm:px-6"
      >
        {/* Outer Delicate Sanctum Corner Flourishes (No text, pure geometry) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-8"
        >
          {(
            [
              "top-0 left-0",
              "top-0 right-0 -scale-x-100",
              "bottom-0 left-0 -scale-y-100",
              "bottom-0 right-0 scale-x-[-1] scale-y-[-1]",
            ] as const
          ).map((pos, idx) => (
            <motion.svg
              key={idx}
              viewBox="0 0 64 64"
              fill="none"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 0.55, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.08 * idx }}
              className={`absolute ${pos} w-10 h-10 sm:w-14 sm:h-14 text-[#D4AF37]`}
            >
              <path
                d="M 2 28 L 2 8 Q 2 2 8 2 L 28 2"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M 8 20 C 10 11, 11 10, 20 8"
                stroke="currentColor"
                strokeWidth="0.75"
                strokeDasharray="1.5 2.5"
                opacity="0.65"
              />
              <circle cx="6" cy="6" r="1.6" fill="#EE5520" opacity="0.9" />
            </motion.svg>
          ))}
        </div>

        {/* Soft Ambient Golden Glow */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: [0.4, 0.85, 0.6], scale: [0.92, 1.08, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatType: "mirror" }}
          className="pointer-events-none absolute w-64 h-64 sm:w-96 sm:h-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.16)_0%,rgba(238,85,32,0.05)_42%,transparent_72%)] blur-2xl"
        />

        {/* Rotating Bespoke Sacred Astrolabe & Lotus Petal Ring behind Logo */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative flex items-center justify-center w-64 h-64 xs:w-72 xs:h-72 sm:w-96 sm:h-96"
        >
          {/* Outer Dotted Stipple Orbital */}
          <motion.svg
            viewBox="0 0 360 360"
            fill="none"
            animate={{ rotate: 360 }}
            transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 w-full h-full text-[#D4AF37]"
          >
            <motion.circle
              cx="180"
              cy="180"
              r="164"
              stroke="currentColor"
              strokeWidth="0.85"
              strokeDasharray="2 7"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              transition={{ duration: 0.6 }}
            />
            {/* 4 Stylized Lotus Crown Buds along Perimeter */}
            {[0, 90, 180, 270].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 180 180)`}>
                <motion.path
                  d="M 180 6 C 175 16, 173 24, 180 31 C 187 24, 185 16, 180 6 Z"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  fill="currentColor"
                  fillOpacity="0.1"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.85 }}
                  transition={{ duration: 0.85, delay: 0.15 }}
                />
                <circle cx="180" cy="4" r="2" fill="#EE5520" opacity="0.9" />
              </g>
            ))}
          </motion.svg>

          {/* Inner Counter-Rotating Jaali Octagram Frame */}
          <motion.svg
            viewBox="0 0 360 360"
            fill="none"
            animate={{ rotate: -360 }}
            transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
            className="absolute inset-[11%] w-[78%] h-[78%] text-[#F3E5AB]"
          >
            <motion.circle
              cx="180"
              cy="180"
              r="142"
              stroke="currentColor"
              strokeWidth="0.7"
              strokeOpacity="0.3"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
            {[45, 135].map((deg) => (
              <rect
                key={deg}
                x="78"
                y="78"
                width="204"
                height="204"
                rx="18"
                transform={`rotate(${deg} 180 180)`}
                stroke="#D4AF37"
                strokeWidth="0.7"
                strokeOpacity="0.28"
              />
            ))}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <circle
                key={deg}
                cx="180"
                cy="38"
                r="1.8"
                transform={`rotate(${deg} 180 180)`}
                fill="#D4AF37"
                opacity="0.65"
              />
            ))}
          </motion.svg>

          {/* Kinetic Metallic Handlebar Moustache Logo (No Text, Alive Motion + Light Glint) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.42, y: 26, rotate: -10 }}
            animate={{
              opacity: 1,
              scale: [0.42, 1.06, 1],
              y: [26, -3, 0],
              rotate: [-10, 2.5, 0],
            }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex items-center justify-center"
          >
            <motion.div
              animate={{ y: [0, -4, 0], scale: [1, 1.025, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="relative overflow-hidden rounded-full px-2 py-2"
            >
              <img
                src="/desi-muchads-cropped-logo@2x.png"
                srcSet="/desi-muchads-cropped-logo.png 1x, /desi-muchads-cropped-logo@2x.png 2x"
                alt="Desi Muchads"
                className="relative z-10 w-40 xs:w-48 sm:w-56 md:w-64 h-auto object-contain filter drop-shadow-[0_0_24px_rgba(255,255,255,0.88)] drop-shadow-[0_0_48px_rgba(212,175,55,0.4)]"
              />
              {/* Specular Glint Sweep Across Metallic Chrome Logo */}
              <motion.span
                aria-hidden="true"
                initial={{ x: "-130%" }}
                animate={{ x: "220%" }}
                transition={{
                  duration: 1.05,
                  delay: 0.25,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 z-20 skew-x-[-24deg] bg-gradient-to-r from-transparent via-white/35 to-transparent mix-blend-screen"
              />
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
