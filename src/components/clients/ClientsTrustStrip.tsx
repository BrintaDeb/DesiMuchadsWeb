"use client";

import React, { useEffect, useRef } from "react";
import { sound } from "@/lib/sound";
import { BreydaqsButton } from "../common/BreydaqsButton";

export function ClientsTrustStrip() {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);
  const targetSkew = useRef(0);
  const currentSkew = useRef(0);
  const animFrame = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ticking = false;
    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;
      lastScrollY.current = currentY;

      // Limit skew between -7deg and 7deg based on scroll velocity
      targetSkew.current = Math.max(-7, Math.min(7, delta * 0.12));

      if (!ticking) {
        ticking = true;
        const tick = () => {
          currentSkew.current += (targetSkew.current - currentSkew.current) * 0.08;
          targetSkew.current *= 0.92; // smooth decay to 0

          if (marqueeRef.current) {
            marqueeRef.current.style.transform = `skewX(${currentSkew.current.toFixed(2)}deg)`;
          }

          if (Math.abs(currentSkew.current) > 0.02 || Math.abs(targetSkew.current) > 0.02) {
            animFrame.current = requestAnimationFrame(tick);
          } else {
            if (marqueeRef.current) marqueeRef.current.style.transform = "skewX(0deg)";
            ticking = false;
          }
        };
        animFrame.current = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (animFrame.current) cancelAnimationFrame(animFrame.current);
    };
  }, []);

  const clients = [
    { name: "PET-FIRST", category: "Wellness & Pet Care" },
    { name: "YOU & ME", category: "Cinematic Photography" },
    { name: "LIONELP", category: "Gourmet & Hospitality" },
    { name: "FRESHEATS", category: "Organic Storefront" },
    { name: "NESTSERVICES", category: "Concierge Hub" },
    { name: "VEDAROOTS", category: "Single-Estate Ayurveda" },
    { name: "FROSCH", category: "Eco-Friendly Living" },
    { name: "ATEA", category: "Enterprise IT & Cloud" },
    { name: "TRANSFERGO", category: "Fintech & Payments" },
    { name: "DARBAR", category: "Fine Horology" },
    { name: "DESI D2C", category: "Direct-to-Consumer" },
    { name: "ROYAL MASALA", category: "Heritage Spices" },
  ];

  return (
    <section
      id="clients"
      className="relative py-12 sm:py-24 lg:py-28 bg-transparent text-white overflow-hidden select-none font-display border-t border-white/10"
    >
      {/* Subtle obsidian vignette backdrop for editorial typography contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(9,9,11,0.82)_0%,transparent_72%)]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Minimal Section Header */}
        <div className="max-w-2xl mb-8 sm:mb-14 text-left">
          <h2 className="font-display font-bold text-3xl sm:text-5xl md:text-6xl tracking-[-0.03em] uppercase leading-[0.98] text-balance">
            <span className="dm-display-heading">Trusted by Category</span>{" "}
            <span className="font-editorial text-[#F3E5AB]/95 font-normal lowercase tracking-normal">→ leaders.</span>
          </h2>
        </div>

        {/* Velocity Marquee with Soft Wide Edge Feathering & Monochrome-to-Champagne Hover */}
        <div className="relative w-full max-w-full overflow-hidden contain-paint py-3.5 my-2 sm:my-4 [mask-image:linear-gradient(to_right,transparent_0%,black_14%,black_86%,transparent_100%)]">
          <div
            ref={marqueeRef}
            className="transition-transform will-change-transform flex items-center gap-6 sm:gap-10 animate-marquee motion-reduce:animate-none whitespace-nowrap"
          >
            {[...clients, ...clients].map((c, idx) => (
              <div
                key={idx}
                onMouseEnter={() => sound.playPluck(150 + (idx % 8) * 15)}
                className="inline-flex items-center gap-6 sm:gap-10 py-1.5 cursor-pointer group shrink-0"
              >
                <span className="font-display font-bold text-sm sm:text-base tracking-[0.12em] [word-spacing:0.08em] text-zinc-400 group-hover:text-[#F3E5AB] transition-colors duration-200 uppercase">
                  {c.name}
                </span>
                <span
                  aria-hidden="true"
                  className="font-mono text-xs text-[#D4AF37]/35 select-none"
                >
                  /
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Architectural Hairline 6-Column Partner Archive Wall */}
        <div className="dm-surface-panel rounded-2xl overflow-hidden mt-7 sm:mt-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 -mr-px -mb-px">
            {clients.map((c, idx) => (
              <div
                key={idx}
                onMouseEnter={() => sound.playPluck(140 + idx * 10)}
                className="p-4 sm:p-6 border-r border-b border-white/[0.08] bg-transparent hover:bg-gradient-to-b hover:from-[#D4AF37]/[0.08] hover:to-transparent flex flex-col items-center justify-center text-center aspect-[5/3] cursor-pointer transition-colors duration-200 active:scale-[0.98] group touch-manipulation"
              >
                <span className="font-display font-bold text-xs sm:text-sm tracking-[0.1em] [word-spacing:0.08em] text-zinc-300 group-hover:text-[#F3E5AB] uppercase leading-none transition-colors duration-200">
                  {c.name}
                </span>
                <span className="mt-2 text-[9.5px] font-mono tracking-wider text-zinc-500 group-hover:text-zinc-200 uppercase transition-colors duration-200">
                  {c.category}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 sm:mt-14 text-center">
          <BreydaqsButton href="/work" variant="white">
            VIEW ALL WORK
          </BreydaqsButton>
        </div>
      </div>
    </section>
  );
}
