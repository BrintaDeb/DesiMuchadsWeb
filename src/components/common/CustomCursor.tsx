"use client";

import React, { useEffect, useState, useRef } from "react";
import { Eye, Flame, Coffee, MoveHorizontal } from "lucide-react";
import {
  CURSOR_MOUSTACHES,
  DEFAULT_SWAP_DISTANCE_PX,
  advanceMoustacheCursorState,
  computeCursorTiltDeg,
  getMoustacheFinish,
} from "@/lib/moustacheCursor";

export type CursorMode = "default" | "pointer" | "explore" | "view" | "flame" | "chai" | "drag";

export function CustomCursor() {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [isVisible, setIsVisible] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [morphTick, setMorphTick] = useState(0);

  const cursorRootRef = useRef<HTMLDivElement>(null);
  const moustacheTiltRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const mousePos = useRef({ x: -120, y: -120 });
  const lastMovePos = useRef<{ x: number; y: number; hasValue: boolean }>({
    x: 0,
    y: 0,
    hasValue: false,
  });
  const ringPos = useRef({ x: -120, y: -120 });
  const tiltRef = useRef({ current: 0, target: 0 });
  const cycleRef = useRef({ index: 0, distanceAccum: 0 });

  const isVisibleRef = useRef(false);
  const modeRef = useRef<CursorMode>("default");
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    // Only enable custom cursor on fine-pointer desktop devices
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Preload and eagerly decode all 16 moustache silhouettes into browser memory
    CURSOR_MOUSTACHES.forEach((item) => {
      const preloadImg = new window.Image();
      preloadImg.decoding = "sync";
      preloadImg.src = item.src;
      if (typeof preloadImg.decode === "function") {
        preloadImg.decode().catch(() => {});
      }
    });

    const rafId = requestAnimationFrame(() => {
      setMounted(true);
    });

    const rootEl = document.documentElement;
    let cursorClassApplied = false;

    const enableNativeCursorHide = () => {
      if (!cursorClassApplied) {
        rootEl.classList.add("dm-moustache-cursor-active");
        cursorClassApplied = true;
      }
    };

    const disableNativeCursorHide = () => {
      if (cursorClassApplied) {
        rootEl.classList.remove("dm-moustache-cursor-active");
        cursorClassApplied = false;
      }
    };

    let lastHoverTarget: HTMLElement | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      mousePos.current = { x, y };

      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        ringPos.current = { x, y };
        setIsVisible(true);
        enableNativeCursorHide();
      }

      if (lastMovePos.current.hasValue) {
        const dx = x - lastMovePos.current.x;
        const dy = y - lastMovePos.current.y;

        if (!reducedMotionRef.current) {
          tiltRef.current.target = computeCursorTiltDeg(dx, 8.5);
        }

        const nextCycle = advanceMoustacheCursorState(cycleRef.current, dx, dy, {
          swapDistancePx: DEFAULT_SWAP_DISTANCE_PX,
        });
        cycleRef.current = {
          index: nextCycle.index,
          distanceAccum: nextCycle.distanceAccum,
        };
        if (nextCycle.changed) {
          setActiveIndex(nextCycle.index);
          setMorphTick((t) => t + 1);
        }
      }

      lastMovePos.current = { x, y, hasValue: true };

      const target = e.target as HTMLElement | null;
      if (!target || target === lastHoverTarget) return;
      lastHoverTarget = target;

      let nextMode: CursorMode = "default";

      if (target.closest('[data-cursor="view"]')) {
        nextMode = "view";
      } else if (target.closest('[data-cursor="flame"]')) {
        nextMode = "flame";
      } else if (target.closest('[data-cursor="chai"]')) {
        nextMode = "chai";
      } else if (target.closest('[data-cursor="drag"]')) {
        nextMode = "drag";
      } else if (target.closest('[data-cursor="explore"]')) {
        nextMode = "explore";
      } else if (
        target.closest('button, a, input, select, textarea, [role="button"], [data-cursor="pointer"]')
      ) {
        nextMode = "pointer";
      }

      if (modeRef.current !== nextMode) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
    };

    const handleMouseDown = () => {
      setIsPressed(true);
      const nextIdx = (cycleRef.current.index + 1) % CURSOR_MOUSTACHES.length;
      cycleRef.current = { index: nextIdx, distanceAccum: 0 };
      setActiveIndex(nextIdx);
      setMorphTick((t) => t + 1);
    };

    const handleMouseUp = () => {
      setIsPressed(false);
    };

    const handleMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
      setIsPressed(false);
      lastHoverTarget = null;
      lastMovePos.current.hasValue = false;
      disableNativeCursorHide();
    };

    const handleMouseEnter = () => {
      isVisibleRef.current = true;
      setIsVisible(true);
      enableNativeCursorHide();
    };

    let animationFrameId = 0;
    const lerpFactor = 0.42;

    const render = () => {
      animationFrameId = 0;
      const dx = mousePos.current.x - ringPos.current.x;
      const dy = mousePos.current.y - ringPos.current.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 0.35) {
        ringPos.current.x = mousePos.current.x;
        ringPos.current.y = mousePos.current.y;
      } else {
        ringPos.current.x += dx * lerpFactor;
        ringPos.current.y += dy * lerpFactor;
      }

      // Smoothly decay gentle sway back to upright when pointer slows or stops
      tiltRef.current.target *= 0.85;
      tiltRef.current.current += (tiltRef.current.target - tiltRef.current.current) * 0.24;
      if (Math.abs(tiltRef.current.current) < 0.06 && Math.abs(tiltRef.current.target) < 0.06) {
        tiltRef.current.current = 0;
        tiltRef.current.target = 0;
      }

      if (cursorRootRef.current) {
        cursorRootRef.current.style.transform = `translate3d(${mousePos.current.x}px, ${mousePos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (moustacheTiltRef.current) {
        moustacheTiltRef.current.style.transform = `rotate(${tiltRef.current.current.toFixed(2)}deg)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      const needsMoreFrames =
        (dist >= 0.35 || Math.abs(tiltRef.current.current) >= 0.06) && isVisibleRef.current;
      if (needsMoreFrames) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const wakeCursor = () => {
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const onMoveWrapped = (e: MouseEvent) => {
      handleMouseMove(e);
      wakeCursor();
    };

    window.addEventListener("mousemove", onMoveWrapped, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    window.addEventListener("blur", handleMouseLeave);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      disableNativeCursorHide();
      window.removeEventListener("mousemove", onMoveWrapped);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("blur", handleMouseLeave);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (!mounted) return null;

  const isSpecial = mode !== "default" && mode !== "pointer";
  const isPointer = mode === "pointer";
  const activeMoustache = CURSOR_MOUSTACHES[activeIndex] ?? CURSOR_MOUSTACHES[0];
  const activeFinish = getMoustacheFinish(activeMoustache);

  // Subtle metallic gradient fill masked crisply onto each moustache silhouette
  const maskUrl = `url("${activeMoustache.src}")`;
  const effectiveGradient =
    isPointer && activeFinish.id === "gilded-chartreuse"
      ? "linear-gradient(135deg, #3D0E1F 0%, #240711 100%)"
      : activeFinish.gradient;
  const silhouetteShadow = isPointer
    ? "drop-shadow(0 0 1px rgba(24, 4, 11, 0.92)) drop-shadow(0 1.5px 4px rgba(12, 2, 6, 0.55))"
    : "drop-shadow(0 0 0.9px rgba(24, 4, 11, 0.85)) drop-shadow(0 1.5px 4px rgba(12, 2, 6, 0.62))";

  return (
    <>
      {/* Delicate Morphing Heritage Moustache Cursor (Compact ~32x18px, 0ms hotspot tracking) */}
      <div
        ref={cursorRootRef}
        aria-hidden="true"
        data-testid="moustache-cursor"
        data-cursor-mode={mode}
        data-moustache-index={activeIndex}
        data-moustache-id={activeMoustache.id}
        data-moustache-finish={activeFinish.id}
        data-morph-count={morphTick}
        className={`pointer-events-none fixed top-0 left-0 z-[100] transition-opacity duration-150 ${
          isVisible && !isSpecial ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          ref={moustacheTiltRef}
          className="relative flex items-center justify-center will-change-transform"
        >
          {/* Ultra-clean Hairline Hover Ring (transparent, never muddies button text) */}
          <span
            className={`absolute w-[38px] h-[38px] rounded-full border transition-[opacity,transform] duration-150 ease-out ${
              isPointer ? "opacity-100 scale-100" : "opacity-0 scale-75"
            }`}
            style={{
              borderColor: isPointer ? "rgba(24, 4, 11, 0.55)" : "transparent",
              boxShadow: isPointer ? `0 0 0 1px ${activeFinish.hoverRim}` : "none",
            }}
          />

          {/* Compact Masked Metallic Moustache Emblem */}
          <div
            className={`relative z-10 w-[32px] h-[18px] flex items-center justify-center transition-transform duration-150 ease-out ${
              isPressed
                ? "scale-[0.84]"
                : isPointer
                ? "scale-[1.1]"
                : "scale-100"
            }`}
            style={{ filter: silhouetteShadow }}
          >
            <div
              key={morphTick}
              data-testid="moustache-cursor-img"
              data-moustache-slot={activeMoustache.id}
              data-moustache-src={activeMoustache.src}
              className="w-full h-full dm-moustache-morph"
              style={{
                backgroundImage: effectiveGradient,
                WebkitMaskImage: maskUrl,
                maskImage: maskUrl,
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
                WebkitMaskSize: "contain",
                maskSize: "contain",
                transform: `scale(${activeMoustache.scale})`,
                ["--dm-morph-dir" as string]: morphTick % 2 === 0 ? "1" : "-1",
              }}
            />
          </div>

          {/* Tiny Precision Hotspot Center Pin */}
          <span
            className={`absolute w-[2.5px] h-[2.5px] rounded-full z-20 transition-all duration-150 ${
              isPointer
                ? "bg-[#FFFDF5] opacity-90 scale-100 shadow-[0_0_2px_#240711]"
                : "bg-[#FFFDF5] opacity-55 scale-90 shadow-[0_0_2px_#240711]"
            }`}
          />
        </div>
      </div>

      {/* Contextual Special Action Badges (refined compact sizing for explore|view|flame|chai|drag) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[99] transition-opacity duration-200 ${
          isVisible && isSpecial ? "opacity-100" : "opacity-0"
        }`}
      >
        {mode === "explore" && (
          <div className="relative w-[84px] h-[84px] flex items-center justify-center animate-spin-slow">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full text-white drop-shadow-[0_0_8px_rgba(243,229,171,0.3)]"
            >
              <path
                id="dekhoCirclePath"
                d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                fill="none"
              />
              <text className="font-mono text-[9.5px] uppercase tracking-[0.22em] fill-[#F3E5AB] font-bold">
                <textPath href="#dekhoCirclePath" startOffset="0%">
                  ✦ INSPECT • EXPLORE ✦ INSPECT • EXPLORE
                </textPath>
              </text>
            </svg>
            <div className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-[#240711]/95 border border-[#F3E5AB]/55 flex items-center justify-center shadow-[0_4px_14px_rgba(14,2,7,0.75)]">
              <div
                className="w-5 h-3.5"
                style={{
                  backgroundImage: activeFinish.gradient,
                  WebkitMaskImage: maskUrl,
                  maskImage: maskUrl,
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                  WebkitMaskSize: "contain",
                  maskSize: "contain",
                }}
              />
            </div>
          </div>
        )}

        {mode === "view" && (
          <div className="px-2.5 py-1 rounded-full bg-[#240711]/95 border border-[#F3E5AB]/55 text-[#FFF5F6] flex items-center gap-1.5 shadow-[0_6px_18px_rgba(14,2,7,0.8)] animate-in zoom-in-75 duration-150">
            <Eye className="w-3 h-3 text-[#C8E61C]" />
            <span className="font-mono text-[9.5px] font-black uppercase tracking-wider">INSPECT</span>
          </div>
        )}

        {mode === "flame" && (
          <div className="px-2.5 py-1 rounded-full bg-[#C8E61C] text-[#240711] flex items-center gap-1.5 shadow-[0_6px_18px_rgba(14,2,7,0.72)] animate-in zoom-in-75 duration-150">
            <Flame className="w-3 h-3 text-[#240711]" />
            <span className="font-mono text-[9.5px] font-black uppercase tracking-wider">ROAS</span>
          </div>
        )}

        {mode === "chai" && (
          <div className="px-2.5 py-1 rounded-full bg-[#F3E5AB] text-[#240711] flex items-center gap-1.5 shadow-[0_6px_18px_rgba(14,2,7,0.72)] animate-in zoom-in-75 duration-150">
            <Coffee className="w-3 h-3 text-[#240711]" />
            <span className="font-mono text-[9.5px] font-black uppercase tracking-wider">SESSION</span>
          </div>
        )}

        {mode === "drag" && (
          <div className="px-2.5 py-1 rounded-full bg-[#240711]/95 border border-[#C8E61C]/65 text-[#FFF5F6] flex items-center gap-1 shadow-[0_6px_18px_rgba(14,2,7,0.8)] animate-in zoom-in-75 duration-150">
            <MoveHorizontal className="w-3 h-3 text-[#C8E61C]" />
            <span className="font-mono text-[9px] font-bold uppercase">DRAG</span>
          </div>
        )}
      </div>
    </>
  );
}
