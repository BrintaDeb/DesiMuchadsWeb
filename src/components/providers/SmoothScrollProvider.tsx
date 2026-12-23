"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Respect reduced-motion & keep native hardware 120Hz touch inertia on phones
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }

    const lenis = new Lenis({
      // Fast-paced silky momentum tuned for snappy browsing
      duration: 0.76,
      wheelMultiplier: 1.12,
      easing: (t) => 1 - Math.pow(1 - t, 3.2),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      syncTouch: false,
    });

    const win = window as unknown as { __dmLenis?: Lenis };
    win.__dmLenis = lenis;

    let animationFrameId: number;

    function raf(time: number) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (win.__dmLenis === lenis) delete win.__dmLenis;
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
