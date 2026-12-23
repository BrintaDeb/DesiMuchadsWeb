"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { sound } from "@/lib/sound";

const CLIENTS = [
  { name: "PET-FIRST", category: "Wellness & Pet Care", tag: "Platform" },
  { name: "YOU & ME", category: "Cinematic Photography", tag: "Brand Web" },
  { name: "LIONELP", category: "Gourmet & Hospitality", tag: "Flagship" },
  { name: "FRESHEATS", category: "Organic Storefront", tag: "Commerce" },
  { name: "NESTSERVICES", category: "Concierge Hub", tag: "Web App" },
  { name: "VEDAROOTS", category: "Single-Estate Ayurveda", tag: "D2C Scale" },
  { name: "FROSCH", category: "Eco-Friendly Living", tag: "Campaign" },
  { name: "ATEA", category: "Enterprise IT & Cloud", tag: "Systems" },
  { name: "TRANSFERGO", category: "Fintech & Payments", tag: "Growth" },
  { name: "DARBAR", category: "Fine Horology", tag: "Editorial" },
  { name: "DESI D2C", category: "Direct-to-Consumer", tag: "Commerce" },
  { name: "ROYAL MASALA", category: "Heritage Spices", tag: "Identity" },
] as const;

export function ClientsTrustStrip() {
  const railRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  const syncRailMetrics = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const current = el.scrollLeft;
    setCanScrollLeft(current > 6);
    setCanScrollRight(maxScroll - current > 6);
    setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, current / maxScroll)) : 0);
  }, []);

  useEffect(() => {
    syncRailMetrics();
    window.addEventListener("resize", syncRailMetrics, { passive: true });
    return () => window.removeEventListener("resize", syncRailMetrics);
  }, [syncRailMetrics]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    sound.playPluck(direction > 0 ? 175 : 145);
    const step = Math.max(260, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = railRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) return;
    const el = railRef.current;
    if (!el) return;
    const deltaX = e.clientX - dragStateRef.current.startX;
    el.scrollLeft = dragStateRef.current.startScrollLeft - deltaX * 1.15;
  };

  const endDrag = () => {
    if (!dragStateRef.current.isDown) return;
    dragStateRef.current.isDown = false;
    setIsDragging(false);
  };

  return (
    <section
      id="clients"
      className="relative py-12 sm:py-24 lg:py-28 bg-transparent text-white overflow-hidden select-none font-display border-t border-[#F1C5C9]/14"
    >
      {/* Soft royal burgundy readability vignette (lets Zardozi velvet depth shine through) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(36,7,17,0.62)_0%,transparent_72%)]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Horizontal Rail Navigation Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 sm:mb-12">
          <div className="max-w-2xl text-left">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#C8E61C]/90 mb-2 tabular-nums">
              04 &middot; Partners
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl md:text-6xl tracking-[-0.03em] uppercase leading-[0.98] text-balance">
              <span className="dm-display-heading">Trusted by Category</span>{" "}
              <span className="font-editorial text-[#C8E61C] font-normal lowercase tracking-normal">
                → leaders.
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-end">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F1C5C9]/65 mr-1">
              Swipe or Scroll →
            </span>
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              disabled={!canScrollLeft}
              aria-label="Scroll partners left"
              className="w-10 h-10 rounded-full border border-[#F1C5C9]/22 bg-[#2a0814]/85 hover:bg-[#3e0e20] hover:border-[#C8E61C]/65 text-[#FFF5F6] hover:text-[#C8E61C] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer touch-manipulation"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              disabled={!canScrollRight}
              aria-label="Scroll partners right"
              className="w-10 h-10 rounded-full border border-[#F1C5C9]/22 bg-[#2a0814]/85 hover:bg-[#3e0e20] hover:border-[#C8E61C]/65 text-[#FFF5F6] hover:text-[#C8E61C] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer touch-manipulation"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Horizontal Scroll Partner Showcase Rail */}
        <div className="relative">
          <div
            ref={railRef}
            data-testid="partners-horizontal-scroll"
            onScroll={syncRailMetrics}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
            className={`flex gap-4 sm:gap-5 overflow-x-auto pb-3 pt-1 px-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden touch-pan-x [mask-image:linear-gradient(to_right,black_0%,black_93%,transparent_100%)] ${
              isDragging ? "cursor-grabbing scroll-auto" : "cursor-grab scroll-smooth"
            }`}
          >
            {CLIENTS.map((client, idx) => (
              <article
                key={client.name}
                onMouseEnter={() => sound.playPluck(140 + idx * 10)}
                className="relative overflow-hidden snap-start shrink-0 w-[232px] sm:w-[272px] rounded-2xl p-5 sm:p-6 flex flex-col justify-between min-h-[158px] sm:min-h-[176px] border border-[#F1C5C9]/18 hover:border-[#C8E61C]/55 bg-[#20050f]/82 backdrop-blur-md shadow-[0_14px_34px_rgba(12,2,6,0.52),inset_0_1px_0_rgba(241,197,201,0.14)] hover:bg-gradient-to-b hover:from-[#5E1A2E]/78 hover:via-[#340a1a]/88 hover:to-[#1e050d]/92 transition-[border-color,background-color,transform] duration-200 group"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="text-[#F1C5C9]/75 tabular-nums font-semibold">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[#F3E5AB]/90 group-hover:text-[#C8E61C] transition-colors">
                    {client.tag}
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="font-display font-bold text-lg sm:text-xl tracking-[0.06em] text-white group-hover:text-[#C8E61C] uppercase leading-tight transition-colors duration-200">
                    {client.name}
                  </h3>
                  <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F1C5C9]/78 group-hover:text-[#FFF5F6] transition-colors duration-200">
                    {client.category}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Minimal Scroll Progress Track */}
          <div className="mt-5 h-[2px] w-full rounded-full bg-[#F1C5C9]/16 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F1C5C9] to-[#C8E61C] transition-[width] duration-150 ease-out"
              style={{ width: `${Math.max(12, Math.round(scrollProgress * 100))}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
