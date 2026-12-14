"use client";

import React, { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Rocket,
  Share2,
  ShoppingBag,
  Zap,
  Code2,
  Package,
  Crown,
  Sparkles,
  Play,
  Pause,
} from "lucide-react";
import { ServiceItem } from "@/data/servicesData";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";
import { formatShortServiceLabel } from "@/lib/homepageShowcase";
import { computeCardTilt } from "@/lib/aboutMotion";
import {
  shouldHandleGlobalArrowKey,
  isElementInPrimaryViewport,
  hasActiveDialogInDom,
} from "@/lib/devicePerformance";

interface ServicesSlideCarouselProps {
  services: ServiceItem[];
  onOpenKundli: () => void;
}

export const SERVICE_HERO_IMAGES: Record<string, string> = {
  "meta-google-ads": "/services/meta-google-ads.jpg",
  "social-media": "/services/social-media.jpg",
  "web-development": "/services/web-development.jpg",
  branding: "/services/branding.jpg",
  "ecommerce-services": "/services/ecommerce-services.jpg",
  "quick-commerce": "/services/quick-commerce.jpg",
  "packaging-label": "/services/packaging-label.jpg",
};

function ServiceInteractiveOverlay({
  serviceId,
  isCenter,
}: {
  serviceId: string;
  isCenter: boolean;
}) {
  const baseClass = `pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${isCenter ? "opacity-65 group-hover:opacity-100" : "opacity-25"
    }`;

  switch (serviceId) {
    case "meta-google-ads":
      return (
        <svg viewBox="0 0 320 440" className={baseClass} aria-hidden="true">
          <defs>
            <linearGradient id="dm-ads-curve" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(212,175,55,0)" />
              <stop offset="55%" stopColor="rgba(243,229,171,0.55)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.85)" />
            </linearGradient>
          </defs>
          <circle
            cx="160"
            cy="148"
            r="74"
            fill="none"
            stroke="rgba(212,175,55,0.22)"
            strokeWidth="0.8"
            strokeDasharray="3 5"
          />
          <circle
            cx="160"
            cy="148"
            r="102"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="0.7"
          />
          <path
            d="M 52 248 C 110 242, 138 192, 168 148 S 226 88, 266 74"
            fill="none"
            stroke="url(#dm-ads-curve)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle
            cx="266"
            cy="74"
            r="3.5"
            fill="#F3E5AB"
            className="transition-transform duration-300 group-hover:scale-150 origin-center"
          />
        </svg>
      );
    case "social-media":
      return (
        <svg viewBox="0 0 320 440" className={baseClass} aria-hidden="true">
          {/* Precision viewfinder corner brackets */}
          <path
            d="M 46 86 L 46 66 L 66 66 M 274 86 L 274 66 L 254 66 M 46 218 L 46 238 L 66 238 M 274 218 L 274 238 L 254 238"
            fill="none"
            stroke="rgba(243,229,171,0.45)"
            strokeWidth="1"
          />
          {/* Minimalist kinetic audio bars */}
          <g stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round">
            <line x1="128" y1="226" x2="128" y2="214" />
            <line x1="138" y1="226" x2="138" y2="204" stroke="rgba(212,175,55,0.75)" />
            <line x1="148" y1="226" x2="148" y2="209" />
            <line x1="158" y1="226" x2="158" y2="196" stroke="rgba(243,229,171,0.9)" />
            <line x1="168" y1="226" x2="168" y2="208" />
            <line x1="178" y1="226" x2="178" y2="202" stroke="rgba(212,175,55,0.75)" />
            <line x1="188" y1="226" x2="188" y2="216" />
          </g>
        </svg>
      );
    case "web-development":
      return (
        <svg viewBox="0 0 320 440" className={baseClass} aria-hidden="true">
          <g stroke="rgba(255,255,255,0.14)" strokeWidth="0.6" strokeDasharray="2 6">
            <line x1="160" y1="54" x2="160" y2="254" />
            <line x1="56" y1="152" x2="264" y2="152" />
          </g>
          <polygon
            points="160,64 246,114 246,192 160,242 74,192 74,114"
            fill="none"
            stroke="rgba(212,175,55,0.28)"
            strokeWidth="0.9"
          />
          <circle cx="160" cy="64" r="2.5" fill="#F3E5AB" />
          <circle cx="246" cy="114" r="2.5" fill="rgba(255,255,255,0.7)" />
          <circle cx="74" cy="192" r="2.5" fill="rgba(255,255,255,0.7)" />
        </svg>
      );
    case "branding":
      return (
        <svg viewBox="0 0 320 440" className={baseClass} aria-hidden="true">
          <circle
            cx="160"
            cy="148"
            r="92"
            fill="none"
            stroke="rgba(212,175,55,0.3)"
            strokeWidth="0.9"
          />
          <rect
            x="95"
            y="83"
            width="130"
            height="130"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="0.7"
            transform="rotate(45 160 148)"
          />
          {/* Anchor node ticks */}
          <rect x="157" y="53" width="6" height="6" fill="#F3E5AB" />
          <rect x="249" y="145" width="6" height="6" fill="#F3E5AB" />
          <rect x="65" y="145" width="6" height="6" fill="#F3E5AB" />
        </svg>
      );
    case "ecommerce-services":
      return (
        <svg viewBox="0 0 320 440" className={baseClass} aria-hidden="true">
          <ellipse
            cx="160"
            cy="228"
            rx="106"
            ry="22"
            fill="none"
            stroke="rgba(212,175,55,0.34)"
            strokeWidth="0.9"
          />
          <ellipse
            cx="160"
            cy="228"
            rx="72"
            ry="14"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="0.7"
            strokeDasharray="4 4"
          />
          <line
            x1="160"
            y1="72"
            x2="160"
            y2="210"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="0.7"
            strokeDasharray="3 5"
          />
        </svg>
      );
    case "quick-commerce":
      return (
        <svg viewBox="0 0 320 440" className={baseClass} aria-hidden="true">
          <path
            d="M 48 214 L 122 178 L 194 196 L 274 114"
            fill="none"
            stroke="rgba(212,175,55,0.45)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <circle cx="48" cy="214" r="3" fill="rgba(255,255,255,0.75)" />
          <circle cx="122" cy="178" r="3.5" fill="#F3E5AB" />
          <circle cx="194" cy="196" r="3" fill="rgba(255,255,255,0.75)" />
          <circle cx="274" cy="114" r="4" fill="#F3E5AB" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 440" className={baseClass} aria-hidden="true">
          {/* Packaging architectural dieline folds */}
          <path
            d="M 54 96 L 160 56 L 266 96 L 266 206 L 160 246 L 54 206 Z"
            fill="none"
            stroke="rgba(212,175,55,0.28)"
            strokeWidth="0.9"
            strokeDasharray="5 4"
          />
          <line
            x1="160"
            y1="56"
            x2="160"
            y2="246"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="0.7"
          />
        </svg>
      );
  }
}

const subscribeViewport = (callback: () => void) => {
  if (typeof window === "undefined") return () => { };
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
};

export function ServicesSlideCarousel({
  services,
  onOpenKundli,
}: ServicesSlideCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);

  const isMobile = useSyncExternalStore(
    subscribeViewport,
    () => (typeof window !== "undefined" ? window.innerWidth < 768 : false),
    () => false
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchDeltaXRef = useRef<number>(0);

  const total = services.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;

  const navigateTo = useCallback(
    (index: number, withPluck = true) => {
      if (total === 0) return;
      const nextIndex = (index + total) % total;
      setActiveIndex(nextIndex);
      if (withPluck) {
        sound.playPluck(180);
        haptics.selection();
      } else {
        sound.playTick();
        haptics.light();
      }
    },
    [total]
  );

  const handlePrev = useCallback(() => {
    setAutoPlay(false);
    navigateTo(safeIndex - 1);
  }, [safeIndex, navigateTo]);

  const handleNext = useCallback(() => {
    setAutoPlay(false);
    navigateTo(safeIndex + 1);
  }, [safeIndex, navigateTo]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const target = e.target as HTMLElement | null;
      if (
        !shouldHandleGlobalArrowKey({
          targetTagName: target?.tagName,
          isContentEditable: target?.isContentEditable,
          hasOpenDialog: hasActiveDialogInDom(),
          sectionInView: isElementInPrimaryViewport(rootRef.current),
        })
      ) {
        return;
      }
      if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePrev, handleNext]);

  useEffect(() => {
    if (!autoPlay || isHoverPaused || total <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3600);
    return () => clearInterval(timer);
  }, [autoPlay, isHoverPaused, total]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchDeltaXRef.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartXRef.current !== null) {
      touchDeltaXRef.current = e.touches[0].clientX - touchStartXRef.current;
    }
  };

  const handleTouchEnd = () => {
    if (touchStartXRef.current !== null) {
      const delta = touchDeltaXRef.current;
      if (delta > 45) handlePrev();
      else if (delta < -45) handleNext();
      touchStartXRef.current = null;
      touchDeltaXRef.current = 0;
    }
  };

  const getServiceIcon = (iconName: string) => {
    const iconStyle = "w-4 h-4 text-zinc-200";
    switch (iconName) {
      case "Crown":
        return <Crown className={iconStyle} />;
      case "Rocket":
        return <Rocket className={iconStyle} />;
      case "Share2":
        return <Share2 className={iconStyle} />;
      case "ShoppingBag":
        return <ShoppingBag className={iconStyle} />;
      case "Zap":
        return <Zap className={iconStyle} />;
      case "Code2":
        return <Code2 className={iconStyle} />;
      case "Package":
        return <Package className={iconStyle} />;
      default:
        return <Sparkles className={iconStyle} />;
    }
  };

  if (total === 0) return null;

  const activeService = services[safeIndex] || services[0];
  const progressPct = total > 1 ? Math.round((safeIndex / (total - 1)) * 100) : 100;

  return (
    <div ref={rootRef} className="w-full max-w-full relative flex flex-col items-center overflow-x-clip">
      {/* 0. One-Click Discipline Quick-Jump Rail */}
      <div
        data-testid="services-quick-jump"
        className="w-full max-w-5xl overflow-x-auto scrollbar-none pb-2 mb-2 px-1"
      >
        <div className="flex items-center justify-start md:justify-center gap-1.5 w-max mx-auto">
          {services.map((service, idx) => {
            const isCurrent = idx === safeIndex;
            return (
              <button
                key={service.id}
                type="button"
                data-testid={`service-jump-${service.id}`}
                aria-pressed={isCurrent}
                onClick={() => {
                  setAutoPlay(false);
                  navigateTo(idx);
                }}
                className={`px-3.5 py-2 min-h-[44px] rounded-xl border font-mono text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-all active:scale-[0.98] cursor-pointer touch-manipulation ${
                  isCurrent
                    ? "bg-[#C8E61C] text-[#240711] border-[#C8E61C] font-bold shadow-[0_8px_24px_rgba(200,230,28,0.28)]"
                    : "bg-[#2c0915]/78 text-[#F1C5C9]/80 hover:text-white border-[#F1C5C9]/[0.18] hover:border-[#D4AF37]/60 backdrop-blur-md"
                }`}
              >
                <span className="opacity-65 mr-1.5 tabular-nums">0{idx + 1}</span>
                <span>{formatShortServiceLabel(service.title)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Calm 3D Monograph Gallery Stage */}
      <div
        className="relative w-full h-[375px] xs:h-[405px] sm:h-[470px] md:h-[500px] flex items-center justify-center overflow-hidden sm:overflow-visible select-none touch-pan-y my-2"
        style={{ perspective: isMobile ? "900px" : "1400px" }}
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {services.map((service, i) => {
          let offset = (i - safeIndex) % total;
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;

          const isCenter = offset === 0;
          const absOffset = Math.abs(offset);

          const xDistance = isMobile ? 174 : 315;
          const translateX = offset * xDistance;
          const rotateY = isCenter ? 0 : Math.max(-26, Math.min(26, offset * (isMobile ? -8 : -14)));
          const translateZ = isCenter ? (isMobile ? 18 : 40) : -absOffset * (isMobile ? 42 : 68);

          let scale = 1;
          let opacity = 1;
          let filter = "none";
          let zIndex = 30;

          if (isCenter) {
            scale = 1;
            opacity = 1;
            filter = "none";
            zIndex = 30;
          } else if (absOffset === 1) {
            scale = isMobile ? 0.85 : 0.86;
            opacity = 0.58;
            filter = "blur(1.4px)";
            zIndex = 20;
          } else if (absOffset === 2) {
            scale = isMobile ? 0.72 : 0.72;
            opacity = 0.24;
            filter = "blur(3px)";
            zIndex = 10;
          } else {
            scale = 0.56;
            opacity = 0;
            filter = "blur(6px)";
            zIndex = 1;
          }

          const heroImage =
            SERVICE_HERO_IMAGES[service.id] ||
            "/services/meta-google-ads.jpg";

          const handleCardPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
            if (!isCenter || isMobile) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            const normX = (px - 0.5) * 2;
            const normY = (py - 0.5) * 2;
            e.currentTarget.style.setProperty("--card-x", `${(px * 100).toFixed(1)}%`);
            e.currentTarget.style.setProperty("--card-y", `${(py * 100).toFixed(1)}%`);
            e.currentTarget.style.setProperty("--img-x", `${(-normX * 8).toFixed(1)}px`);
            e.currentTarget.style.setProperty("--img-y", `${(-normY * 8).toFixed(1)}px`);
            e.currentTarget.style.setProperty("--svg-x", `${(normX * 10).toFixed(1)}px`);
            e.currentTarget.style.setProperty("--svg-y", `${(normY * 10).toFixed(1)}px`);
          };

          const handleCardPointerLeave = (e: React.MouseEvent<HTMLDivElement>) => {
            e.currentTarget.style.setProperty("--card-x", "50%");
            e.currentTarget.style.setProperty("--card-y", "35%");
            e.currentTarget.style.setProperty("--img-x", "0px");
            e.currentTarget.style.setProperty("--img-y", "0px");
            e.currentTarget.style.setProperty("--svg-x", "0px");
            e.currentTarget.style.setProperty("--svg-y", "0px");
          };

          return (
            <div
              key={service.id}
              onClick={() => {
                if (!isCenter) {
                  setAutoPlay(false);
                  navigateTo(i);
                }
              }}
              tabIndex={isCenter ? 0 : -1}
              role="group"
              aria-label={`Service: ${service.title}`}
              className={`absolute top-1/2 left-1/2 block rounded-3xl overflow-hidden cursor-pointer group focus:outline-none ${isCenter ? "shadow-[0_24px_64px_-16px_rgba(0,0,0,0.92)]" : ""
                }`}
              style={{
                width: isMobile ? "min(74vw, 274px)" : "336px",
                height: isMobile ? "clamp(345px, 54svh, 390px)" : "456px",
                zIndex,
                opacity,
                filter,
                pointerEvents: absOffset > 2 ? "none" : "auto",
                transform: `translate(-50%, -50%) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                transition:
                  "transform 0.72s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), filter 0.65s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <div
                onMouseMove={handleCardPointerMove}
                onMouseLeave={handleCardPointerLeave}
                className={`relative w-full h-full bg-[#220610] rounded-3xl overflow-hidden transition-all duration-300 ${isCenter
                  ? "border border-[#F3E5AB]/50 hover:border-[#C8E61C]/75 shadow-[0_32px_88px_-16px_rgba(16,3,8,0.95),0_0_0_1px_rgba(241,197,201,0.16),0_0_48px_rgba(212,175,55,0.16)]"
                  : "border border-[#F1C5C9]/[0.14]"
                  }`}
              >
                {/* Parallax Depth Artwork Layer */}
                <div
                  className="absolute -inset-2 transition-transform duration-300 ease-out will-change-transform"
                  style={{
                    transform: isCenter
                      ? "translate3d(var(--img-x, 0px), var(--img-y, 0px), 0) scale(1.04)"
                      : "scale(1.02)",
                  }}
                >
                  <img
                    src={heroImage}
                    alt={service.title}
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 opacity-90"
                  />
                </div>

                {/* Pointer-Reactive Ambient Studio Rim Spotlight */}
                {isCenter && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(240px circle at var(--card-x, 50%) var(--card-y, 35%), rgba(212,175,55,0.20), transparent 72%)",
                    }}
                  />
                )}

                {/* Interactive Floating Geometric Illustration Layer */}
                <div
                  className="pointer-events-none absolute inset-0 z-10 transition-transform duration-300 ease-out will-change-transform"
                  style={{
                    transform: isCenter
                      ? "translate3d(var(--svg-x, 0px), var(--svg-y, 0px), 0)"
                      : "none",
                  }}
                >
                  <ServiceInteractiveOverlay serviceId={service.id} isCenter={isCenter} />
                </div>

                <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#1f050e] via-[#2b0915]/74 to-transparent pointer-events-none" />

                {isCenter && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 z-10 w-1/2 bg-gradient-to-r from-transparent via-[#F1C5C9]/[0.08] to-transparent dm-shimmer-sweep"
                  />
                )}

                {/* Minimal Top Row */}
                <div className="absolute top-5 inset-x-5 z-20 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#C8E61C]/95 tabular-nums tracking-widest">
                    0{i + 1}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-[#2b0915]/75 backdrop-blur-md border border-[#F1C5C9]/25 flex items-center justify-center group-hover:border-[#C8E61C]/70 transition-colors">
                    {getServiceIcon(service.iconName)}
                  </span>
                </div>

                {/* Minimal Editorial Monograph Caption (No Metric Clutter) */}
                <div className="absolute bottom-6 inset-x-6 z-20 text-left space-y-2.5">
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-white uppercase tracking-tight [word-spacing:0.06em] leading-tight">
                    {service.title}
                  </h3>

                  <p className="font-sans text-xs text-[#F1C5C9]/88 font-light leading-relaxed line-clamp-2">
                    {service.shortDesc}
                  </p>

                  <div className="pt-1">
                    <Link
                      href={`/services/${service.slug}`}
                      onClick={(e) => {
                        if (!isCenter) {
                          e.preventDefault();
                          setAutoPlay(false);
                          navigateTo(i);
                        }
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full bg-[#360d1c]/75 hover:bg-[#C8E61C] text-white hover:text-[#240711] border border-[#F1C5C9]/28 hover:border-[#C8E61C] backdrop-blur-md text-[11px] font-mono uppercase tracking-wider whitespace-nowrap transition-all touch-manipulation"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Quiet Navigation & Scrubber Rail */}
      <div className="w-full max-w-md mt-2 mb-6 px-4 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Service"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#2e0a16]/85 hover:bg-[#5E1A2E] border border-[#F1C5C9]/22 hover:border-[#C8E61C]/70 text-[#F1C5C9] hover:text-white flex items-center justify-center transition-all active:scale-[0.96] cursor-pointer touch-manipulation backdrop-blur-md"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-[#F1C5C9]/90 tabular-nums tracking-widest">
              0{safeIndex + 1} / 0{total}
            </span>

            <button
              type="button"
              onClick={() => {
                sound.playPluck(165);
                haptics.selection();
                setAutoPlay((p) => !p);
              }}
              aria-pressed={autoPlay}
              className={`px-3 py-1.5 min-h-[36px] rounded-full border font-mono text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer touch-manipulation ${autoPlay
                ? "bg-[#C8E61C]/18 border-[#C8E61C]/70 text-[#C8E61C]"
                : "bg-[#2c0915]/78 border-[#F1C5C9]/18 text-[#F1C5C9]/80 hover:text-white hover:border-[#F1C5C9]/45"
                }`}
            >
              {autoPlay ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
              <span>{autoPlay ? "Pause" : "Auto"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Service"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#2e0a16]/85 hover:bg-[#5E1A2E] border border-[#F1C5C9]/22 hover:border-[#C8E61C]/70 text-[#F1C5C9] hover:text-white flex items-center justify-center transition-all active:scale-[0.96] cursor-pointer touch-manipulation backdrop-blur-md"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {total > 1 && (
          <input
            type="range"
            aria-label="Scrub 3D service deck"
            min={0}
            max={total - 1}
            step={1}
            value={safeIndex}
            suppressHydrationWarning
            onChange={(e) => {
              const idx = Number(e.target.value);
              if (idx !== safeIndex) {
                setAutoPlay(false);
                navigateTo(idx, false);
              }
            }}
            style={{ "--dm-progress": `${progressPct}%` } as React.CSSProperties}
            className="dm-studio-range w-full touch-manipulation"
          />
        )}
      </div>

      {/* 3. Open Airy Hairline Details Strip with Pointer Brass Spotlight */}
      <div className="w-full max-w-2xl px-4 sm:px-0">
        <div
          data-testid="active-service-panel"
          data-service-id={activeService.id}
          onMouseMove={(e) => {
            if (isMobile) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const tilt = computeCardTilt(e.clientX, e.clientY, rect, 4);
            e.currentTarget.style.setProperty("--panel-x", `${tilt.spotX.toFixed(1)}%`);
            e.currentTarget.style.setProperty("--panel-y", `${tilt.spotY.toFixed(1)}%`);
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.setProperty("--panel-x", "50%");
            e.currentTarget.style.setProperty("--panel-y", "50%");
          }}
          className="group/panel relative overflow-hidden dm-surface-panel rounded-2xl p-4 sm:p-5 border border-white/[0.11] hover:border-[#D4AF37]/38 transition-colors"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 group-hover/panel:opacity-100 transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(280px circle at var(--panel-x, 50%) var(--panel-y, 50%), rgba(243,229,171,0.12), transparent 70%)",
            }}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeService.slug}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 font-mono text-[10.5px] text-zinc-300/90 tabular-nums">
                  <span className="text-[#F3E5AB] font-medium">{activeService.metric}</span>
                  <span className="text-zinc-500">&middot;</span>
                  <span className="truncate">{activeService.specs.targetKpi}</span>
                </div>
                <h3 className="font-display font-bold text-lg text-white uppercase tracking-tight [word-spacing:0.06em] truncate">
                  {activeService.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <Link
                  href={`/services/${activeService.slug}`}
                  className="flex-1 sm:flex-initial py-2.5 px-4 min-h-[44px] rounded-full bg-gradient-to-b from-[#FFF6F7] to-[#F1C5C9] hover:from-[#D7F338] hover:to-[#C8E61C] text-[#240711] text-[11px] font-display font-bold tracking-wider uppercase whitespace-nowrap text-center transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 shadow-[0_8px_24px_rgba(241,197,201,0.22)] touch-manipulation"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  onClick={() => {
                    sound.playChime();
                    onOpenKundli();
                  }}
                  type="button"
                  className="flex-1 sm:flex-initial py-2.5 px-4 min-h-[44px] rounded-full bg-[#360d1c]/70 hover:bg-[#5E1A2E] border border-[#F1C5C9]/24 hover:border-[#C8E61C]/65 text-[#FFF5F6] hover:text-white text-[11px] font-mono uppercase tracking-wider whitespace-nowrap transition-all active:scale-[0.98] text-center cursor-pointer touch-manipulation"
                >
                  Audit
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
