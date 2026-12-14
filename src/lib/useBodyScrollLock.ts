"use client";

import { useEffect } from "react";

interface LenisLike {
  stop?: () => void;
  start?: () => void;
}

let activeLockCount = 0;
let savedBodyOverflow: string | null = null;

function acquireScrollLock() {
  if (typeof document === "undefined") return;
  if (activeLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const lenis = (window as unknown as { __dmLenis?: LenisLike }).__dmLenis;
    lenis?.stop?.();
  }
  activeLockCount += 1;
}

function releaseScrollLock() {
  if (typeof document === "undefined") return;
  activeLockCount = Math.max(0, activeLockCount - 1);
  if (activeLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow ?? "";
    savedBodyOverflow = null;
    const lenis = (window as unknown as { __dmLenis?: LenisLike }).__dmLenis;
    lenis?.start?.();
  }
}

/**
 * Reference-counted body scroll lock that prevents stacked modals/drawers from
 * clobbering each other's overflow state and pauses Lenis smooth scroll while
 * an overlay is open.
 */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    acquireScrollLock();
    return () => {
      releaseScrollLock();
    };
  }, [locked]);
}
