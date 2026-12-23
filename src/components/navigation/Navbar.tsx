"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Menu,
  X,
  Search,
  Rocket,
  Share2,
  ShoppingBag,
  Zap,
  Code2,
  Package,
  ShieldCheck,
  Sparkles,
  Users,
  Download,
  Crown,
  Calendar,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";
import { AGENCY_SERVICES } from "@/data/servicesData";
import { AGENCY_PROJECTS } from "@/data/projectsData";
import { SonicToggle } from "./SonicToggle";
import { CommandMenu } from "../common/CommandMenu";
import { BreydaqsButton } from "../common/BreydaqsButton";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import {
  CHRISTMAS_HOME_LOGO,
  STANDARD_HOME_LOGO,
} from "@/lib/christmasSeason";
import { useChristmasSeasonActive } from "@/lib/useChristmasSeason";
import { LogoSnowOverlay } from "../common/SnowDeposit";

interface NavbarProps {
  onOpenKundli: () => void;
}

export function Navbar({ onOpenKundli }: NavbarProps) {
  const pathname = usePathname() || "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollDir, setScrollDir] = useState<"up" | "down">("up");
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<"services" | "demos" | null>("services");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [hoveredWorkIdx, setHoveredWorkIdx] = useState<number>(0);
  const [hoveredServiceIdx, setHoveredServiceIdx] = useState<number>(0);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [headerHeight, setHeaderHeight] = useState<number>(84);
  const [trackedPathname, setTrackedPathname] = useState(pathname);
  const isChristmasLogo = useChristmasSeasonActive();
  const homeLogo = isChristmasLogo ? CHRISTMAS_HOME_LOGO : STANDARD_HOME_LOGO;

  if (trackedPathname !== pathname) {
    setTrackedPathname(pathname);
    if (activeDropdown !== null) setActiveDropdown(null);
    if (mobileMenuOpen) setMobileMenuOpen(false);
  }

  const dropdownRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollYRef = useRef<number>(0);
  const isScrolledRef = useRef<boolean>(false);
  const scrollDirRef = useRef<"up" | "down">("up");

  const activeRouteKey = pathname.startsWith("/about")
    ? "about"
    : pathname.startsWith("/services")
    ? "services"
    : pathname.startsWith("/work")
    ? "work"
    : pathname.startsWith("/contact")
    ? "contact"
    : null;

  const focusedNavKey = hoveredNav ?? activeDropdown ?? activeRouteKey;

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (dropdownRef.current) {
        setHeaderHeight(dropdownRef.current.offsetHeight);
      }
    };
    updateHeaderHeight();
    window.addEventListener("resize", updateHeaderHeight);
    return () => window.removeEventListener("resize", updateHeaderHeight);
  }, [isScrolled]);

  useEffect(() => {
    let rafId = 0;
    const syncScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const nextScrolled = y > 20;
      if (nextScrolled !== isScrolledRef.current) {
        isScrolledRef.current = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.max(0, Math.min(1, y / maxScroll));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (Math.abs(y - lastScrollYRef.current) > 12) {
        const nextDir: "up" | "down" = y > lastScrollYRef.current ? "down" : "up";
        if (nextDir !== scrollDirRef.current) {
          scrollDirRef.current = nextDir;
          setScrollDir(nextDir);
        }
        lastScrollYRef.current = y;
      }
    };
    const handleScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncScroll);
    };
    syncScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Global Shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        sound.playPluck(160);
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  // Close dropdown on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useBodyScrollLock(mobileMenuOpen);

  // Notify floating docks when mobile drawer opens/closes
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("dm_mobile_drawer_change", {
          detail: { open: mobileMenuOpen },
        })
      );
    }
  }, [mobileMenuOpen]);

  // Clear pending dropdown close timer on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleMouseEnter = (menuName: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    sound.playPluck(140);
    setActiveDropdown(menuName);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  // The exact featured works showcased in the homepage auto-slider
  const featuredHomepageWorks = AGENCY_PROJECTS.slice(0, 8);
  const previewService = AGENCY_SERVICES[hoveredServiceIdx] || AGENCY_SERVICES[0];
  const previewWork = featuredHomepageWorks[hoveredWorkIdx] || featuredHomepageWorks[0];

  const getServiceLucideIcon = (name: string) => {
    const iconStyle = "w-3.5 h-3.5 text-white";
    switch (name) {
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

  const handleHeaderPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = dropdownRef.current;
    if (!el) return;
    el.style.setProperty("--nav-x", `${e.clientX.toFixed(1)}px`);
  };

  return (
    <>
    <header
      ref={dropdownRef}
      onMouseMove={handleHeaderPointerMove}
      onMouseLeave={() => {
        setHoveredNav(null);
        dropdownRef.current?.style.setProperty("--nav-x", "-500px");
      }}
      className={`fixed top-0 inset-x-0 z-[100] transition-[background-color,border-color,box-shadow] duration-200 pt-[env(safe-area-inset-top,0px)] ${isScrolled
        ? "bg-[#2b0915]/90 backdrop-blur-lg shadow-[0_14px_40px_rgba(18,3,9,0.82),inset_0_-1px_0_rgba(241,197,201,0.16)] border-b border-[#F1C5C9]/[0.16]"
        : "bg-[#2b0915]/78 backdrop-blur-md shadow-[0_8px_28px_rgba(18,3,9,0.44)] border-b border-[#F1C5C9]/[0.12]"
        }`}
    >
      {/* Pointer-Reactive Ambient Blush & Gold Velvet Light Sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden lg:block transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(380px circle at var(--nav-x, -500px) 50%, rgba(241,197,201,0.14), rgba(200,230,28,0.04) 48%, transparent 74%)",
        }}
      />

      {/* Scroll-Reactive Metallic Progress Hairline Along Header Bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#F1C5C9]/[0.08] overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full bg-gradient-to-r from-[#D4AF37]/80 via-[#F1C5C9] to-[#C8E61C] shadow-[0_0_14px_rgba(200,230,28,0.55)] will-change-transform"
          style={{
            transform: "scaleX(0)",
            transformOrigin: "left",
          }}
        />
      </div>

      {/* Main Architectural Navigation Bar (Morphs smoothly on scroll) */}
      <div
        className={`relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 transition-[padding] duration-300 ease-out ${
          isScrolled ? (scrollDir === "down" ? "py-2" : "py-2.5") : "py-3.5"
        }`}
      >
        {/* Brand Mark with Official White Moustache Logo */}
        <Link
          href="/"
          data-slingshot-logo="true"
          onMouseEnter={() => sound.playPluck(180)}
          className="flex items-center gap-2.5 sm:gap-3 focus:outline-none group min-w-0 shrink"
        >
          {/* Home Moustache Logo (switches to cleaned Christmas edition until 30 Dec 2026 1:00 AM IST) */}
          <div
            className={`relative flex items-center justify-center shrink-0 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3 ${
              homeLogo.isChristmas
                ? "w-[44px] h-[18px] sm:w-[62px] sm:h-[24px]"
                : "w-8 h-4 sm:w-11 sm:h-6"
            }`}
          >
            <img
              src={homeLogo.src}
              srcSet={homeLogo.srcSet}
              alt={homeLogo.alt}
              data-christmas-logo={homeLogo.isChristmas ? "true" : "false"}
              className={`w-full h-full object-contain filter transition-all ${
                homeLogo.isChristmas
                  ? "drop-shadow-[0_2px_8px_rgba(0,0,0,0.72)] drop-shadow-[0_0_8px_rgba(212,175,55,0.34)] group-hover:drop-shadow-[0_0_12px_rgba(212,175,55,0.68)]"
                  : "drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)] drop-shadow-[0_0_10px_rgba(243,229,171,0.32)] group-hover:drop-shadow-[0_0_14px_rgba(243,229,171,0.75)]"
              }`}
              loading="eager"
            />
            <LogoSnowOverlay
              logoSrc={homeLogo.src}
              side="right"
            />
          </div>
          <div className="flex flex-col text-left justify-center min-w-0">
            <div className="font-display font-black text-sm sm:text-lg tracking-[0.06em] sm:tracking-[0.08em] text-white uppercase flex items-center gap-1.5 leading-none whitespace-nowrap">
              <span className="transition-colors group-hover:text-[#C8E61C]">DESI</span>
              <span className="text-[#F1C5C9]/90 transition-colors group-hover:text-white">MUCHADS</span>
            </div>
          </div>
        </Link>

        {/* Desktop Nav Items with Sliding Pill Indicator & Active Route Micro-Dot */}
        <nav
          onMouseLeave={() => setHoveredNav(null)}
          className="hidden lg:flex items-center gap-1 xl:gap-1.5 font-mono text-xs shrink-0 whitespace-nowrap"
        >
          {/* About Us */}
          <Link
            href="/about"
            onMouseEnter={() => {
              sound.playPluck(130);
              setHoveredNav("about");
            }}
            className={`relative px-3 py-1.5 rounded-[0.25rem] transition-colors flex items-center gap-1.5 uppercase tracking-wider ${
              focusedNavKey === "about" ? "text-white" : "text-zinc-400 hover:text-[#e8e8e3]"
            }`}
          >
            {focusedNavKey === "about" && (
              <motion.span
                layoutId="dm-nav-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-[0.25rem] bg-white/[0.08] border border-white/15"
              />
            )}
            {activeRouteKey === "about" && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
            )}
            <span>About</span>
          </Link>

          {/* Services */}
          <div
            className="relative"
            onMouseEnter={() => {
              handleMouseEnter("services");
              setHoveredNav("services");
            }}
            onMouseLeave={handleMouseLeave}
          >
            <div className="flex items-center">
              <Link
                href="/services"
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-[0.25rem] uppercase tracking-wider transition-colors ${
                  focusedNavKey === "services"
                    ? "text-white"
                    : "text-zinc-400 hover:text-[#e8e8e3]"
                }`}
              >
                {focusedNavKey === "services" && (
                  <motion.span
                    layoutId="dm-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-[0.25rem] bg-white/[0.08] border border-white/15"
                  />
                )}
                {activeRouteKey === "services" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                )}
                <span>Services</span>
              </Link>
              <button
                type="button"
                aria-label="Toggle Services Menu"
                aria-expanded={activeDropdown === "services"}
                onClick={() => {
                  if (timeoutRef.current) clearTimeout(timeoutRef.current);
                  sound.playPluck(155);
                  setActiveDropdown((prev) => (prev === "services" ? null : "services"));
                }}
                className="p-1.5 min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md text-zinc-400 hover:text-[#F3E5AB] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === "services" ? "rotate-180 text-[#F3E5AB]" : "opacity-70"}`}
                />
              </button>
            </div>

            {/* Interactive Split Services Menu */}
            <AnimatePresence>
              {activeDropdown === "services" && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  onMouseEnter={() => {
                    if (timeoutRef.current) clearTimeout(timeoutRef.current);
                  }}
                  onMouseLeave={handleMouseLeave}
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 w-[780px] max-w-[92vw] bg-[#2a0914]/96 backdrop-blur-2xl text-[#FFF5F6] rounded-2xl border border-[#F1C5C9]/22 p-5 z-50 shadow-[0_32px_96px_rgba(16,3,8,0.96)]"
                >
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10 font-mono text-xs">
                    <span className="text-[10px] tracking-[0.22em] text-zinc-400 uppercase font-bold">
                      CAPABILITIES &amp; DISCIPLINES · {String(AGENCY_SERVICES.length).padStart(2, "0")} TRACKS
                    </span>
                    <Link
                      href="/services"
                      onClick={() => setActiveDropdown(null)}
                      className="text-white hover:text-[#F3E5AB] inline-flex items-center gap-1 font-bold transition-colors"
                    >
                      <span>All Services</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-12 gap-4 items-stretch">
                    {/* Left Column: Interactive Discipline Index */}
                    <div className="col-span-7 grid grid-cols-1 gap-1.5">
                      {AGENCY_SERVICES.map((srv, idx) => {
                        const isHighlighted = idx === hoveredServiceIdx;
                        return (
                          <Link
                            key={srv.id}
                            href={`/services/${srv.slug}`}
                            onMouseEnter={() => {
                              if (hoveredServiceIdx !== idx) {
                                sound.playTick();
                                setHoveredServiceIdx(idx);
                              }
                            }}
                            onFocus={() => setHoveredServiceIdx(idx)}
                            onClick={() => setActiveDropdown(null)}
                            className={`relative flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border transition-colors ${
                              isHighlighted
                                ? "bg-white/[0.07] border-[#D4AF37]/40 text-white"
                                : "bg-white/[0.015] border-white/[0.06] text-zinc-300 hover:text-white"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="font-mono text-[10px] text-zinc-500 tabular-nums shrink-0">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <div className="w-7 h-7 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0">
                                {getServiceLucideIcon(srv.iconName)}
                              </div>
                              <span className="font-display font-bold text-xs uppercase tracking-wide truncate">
                                {srv.title}
                              </span>
                            </div>
                            <ArrowRight
                              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                                isHighlighted ? "translate-x-0.5 text-[#F3E5AB]" : "opacity-30"
                              }`}
                            />
                          </Link>
                        );
                      })}
                    </div>

                    {/* Right Column: Live Interactive Service Preview Stage */}
                    {previewService && (
                      <div className="col-span-5 rounded-xl bg-[#111114] border border-white/10 p-4 flex flex-col justify-between text-left relative overflow-hidden">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={previewService.slug}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.16 }}
                            className="space-y-3"
                          >
                            <div className="relative h-32 w-full rounded-lg overflow-hidden border border-white/10 bg-black">
                              <img
                                src={`/services/${previewService.slug}.jpg`}
                                alt={previewService.title}
                                className="w-full h-full object-cover opacity-90"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            </div>

                            <div>
                              <h4 className="font-display font-bold text-sm text-white uppercase tracking-tight">
                                {previewService.title}
                              </h4>
                              <p className="font-sans text-[11px] text-zinc-400 leading-relaxed mt-1 line-clamp-2">
                                {previewService.shortDesc}
                              </p>
                            </div>

                            <ul className="space-y-1.5 pt-1 border-t border-white/10">
                              {previewService.specs.deliverables.slice(0, 2).map((d, i) => (
                                <li key={i} className="text-[10.5px] font-sans text-zinc-300 leading-snug flex items-start gap-1.5">
                                  <span className="w-1 h-1 rounded-full bg-[#D4AF37] shrink-0 mt-1.5" />
                                  <span className="line-clamp-1">{d}</span>
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        </AnimatePresence>

                        <Link
                          href={`/services/${previewService.slug}`}
                          onClick={() => setActiveDropdown(null)}
                          className="mt-3 w-full py-2 px-3 rounded-lg bg-white hover:bg-zinc-200 text-black font-display font-bold text-[11px] uppercase tracking-wider flex items-center justify-between transition-colors"
                        >
                          <span>Inspect Service</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Work */}
          <div
            className="relative"
            onMouseEnter={() => {
              handleMouseEnter("work");
              setHoveredNav("work");
            }}
            onMouseLeave={handleMouseLeave}
          >
            <div className="flex items-center">
              <Link
                href="/work"
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-[0.25rem] uppercase tracking-wider transition-colors ${
                  focusedNavKey === "work"
                    ? "text-white"
                    : "text-zinc-400 hover:text-[#e8e8e3]"
                }`}
              >
                {focusedNavKey === "work" && (
                  <motion.span
                    layoutId="dm-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-[0.25rem] bg-white/[0.08] border border-white/15"
                  />
                )}
                {activeRouteKey === "work" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                )}
                <span>Work</span>
              </Link>
              <button
                type="button"
                aria-label="Toggle Work Menu"
                aria-expanded={activeDropdown === "work"}
                onClick={() => {
                  if (timeoutRef.current) clearTimeout(timeoutRef.current);
                  sound.playPluck(155);
                  setActiveDropdown((prev) => (prev === "work" ? null : "work"));
                }}
                className="p-1.5 min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md text-zinc-400 hover:text-[#F3E5AB] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === "work" ? "rotate-180 text-[#F3E5AB]" : "opacity-70"}`}
                />
              </button>
            </div>

            {/* Interactive Split Work Showcase Menu (No HeroStat Clutter) */}
            <AnimatePresence>
              {activeDropdown === "work" && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  onMouseEnter={() => {
                    if (timeoutRef.current) clearTimeout(timeoutRef.current);
                  }}
                  onMouseLeave={handleMouseLeave}
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 w-[700px] max-w-[92vw] bg-[#2a0914]/96 backdrop-blur-2xl text-[#FFF5F6] rounded-2xl border border-[#F1C5C9]/22 p-5 z-50 shadow-[0_32px_96px_rgba(16,3,8,0.96)]"
                >
                  <div className="pb-3 mb-4 border-b border-white/10 flex items-center justify-between font-mono text-xs">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300">
                        SELECTED PORTFOLIO ARCHIVE
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <Link
                        href="/#work"
                        onClick={() => setActiveDropdown(null)}
                        className="text-zinc-400 hover:text-white transition-colors text-[11px]"
                      >
                        Home Slider →
                      </Link>
                      <Link
                        href="/work"
                        onClick={() => setActiveDropdown(null)}
                        className="text-white hover:text-[#F3E5AB] transition-colors text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <span>All {AGENCY_PROJECTS.length} Works</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4 items-stretch">
                    {/* Left Column: Clean Index List Without Metric Pills */}
                    <div className="col-span-6 space-y-1 max-h-[340px] overflow-y-auto pr-1 scrollbar-none">
                      {featuredHomepageWorks.map((proj, idx) => {
                        const isHighlighted = idx === hoveredWorkIdx;
                        return (
                          <Link
                            key={proj.id}
                            href={`/work/${proj.slug}`}
                            onMouseEnter={() => {
                              if (hoveredWorkIdx !== idx) {
                                sound.playTick();
                                setHoveredWorkIdx(idx);
                              }
                            }}
                            onFocus={() => setHoveredWorkIdx(idx)}
                            onClick={() => setActiveDropdown(null)}
                            className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border transition-all ${
                              isHighlighted
                                ? "bg-white/[0.08] border-[#D4AF37]/45 text-white"
                                : "bg-white/[0.015] border-white/[0.05] text-zinc-300 hover:text-white"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <span className="font-mono text-[10px] text-zinc-500 tabular-nums shrink-0">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <div className="flex flex-col text-left min-w-0 flex-1">
                                <span className="font-display font-bold text-xs uppercase truncate">
                                  {proj.client}
                                </span>
                                <span className="font-sans text-[10.5px] text-zinc-400 truncate">
                                  {proj.tagline}
                                </span>
                              </div>
                            </div>
                            <ArrowRight
                              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                                isHighlighted ? "translate-x-0.5 text-[#F3E5AB]" : "opacity-25"
                              }`}
                            />
                          </Link>
                        );
                      })}
                    </div>

                    {/* Right Column: Live Interactive Visual Preview Card */}
                    {previewWork && (
                      <div className="col-span-6 rounded-xl bg-[#111114] border border-white/10 p-3.5 flex flex-col justify-between text-left overflow-hidden">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={previewWork.slug}
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.18 }}
                            className="space-y-3"
                          >
                            <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden border border-white/10 bg-black">
                              <img
                                src={previewWork.thumbnail}
                                alt={previewWork.client}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                            </div>

                            <div className="space-y-1">
                              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block truncate">
                                {previewWork.category}
                              </span>
                              <h4 className="font-display font-bold text-sm text-white uppercase tracking-tight truncate">
                                {previewWork.client}
                              </h4>
                              <p className="font-sans text-[11px] text-zinc-400 leading-snug line-clamp-2">
                                {previewWork.desc}
                              </p>
                            </div>
                          </motion.div>
                        </AnimatePresence>

                        <Link
                          href={`/work/${previewWork.slug}`}
                          onClick={() => setActiveDropdown(null)}
                          className="mt-3 w-full py-2.5 px-3.5 rounded-lg bg-white hover:bg-zinc-200 text-black font-display font-bold text-[11px] uppercase tracking-wider flex items-center justify-between transition-colors"
                        >
                          <span>Open Case Study</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Contact */}
          <Link
            href="/contact"
            onMouseEnter={() => {
              sound.playPluck(130);
              setHoveredNav("contact");
            }}
            className={`relative px-3 py-1.5 rounded-[0.25rem] transition-colors flex items-center gap-1.5 uppercase tracking-wider ${
              focusedNavKey === "contact" ? "text-white" : "text-zinc-400 hover:text-[#e8e8e3]"
            }`}
          >
            {focusedNavKey === "contact" && (
              <motion.span
                layoutId="dm-nav-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-[0.25rem] bg-white/[0.08] border border-white/15"
              />
            )}
            {activeRouteKey === "contact" && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
            )}
            <span>Contact</span>
          </Link>

          {/* Command Palette Shortcut (⌘K) */}
          <button
            onClick={() => setIsCommandOpen(true)}
            type="button"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-white/10 bg-transparent hover:bg-white/[0.05] hover:border-white/25 text-xs font-mono text-zinc-400 hover:text-white transition-all ml-1"
            title="Open Quick Search & Command Palette (⌘K)"
          >
            <Search className="w-3.5 h-3.5" />
            <kbd className="text-[10px] text-zinc-500 font-mono">
              ⌘K
            </kbd>
          </button>

          {/* Direct Mobile / Desktop App Installer Button */}
          <button
            type="button"
            onClick={() => {
              sound.playPluck(180);
              haptics.selection();
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("dm_open_app_installer"));
              }
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-white/10 bg-transparent hover:bg-white/[0.05] hover:border-white/25 text-[11px] font-mono text-zinc-400 hover:text-white transition-all uppercase tracking-wider cursor-pointer"
            title="Download / Install Official Desi Muchads Phone & Web App"
          >
            <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>App</span>
          </button>

          {/* Zero-Payload Procedural Sound Toggle */}
          <SonicToggle />

          {/* Breydaqs Kinetic Double-Slide Button */}
          <BreydaqsButton
            href="/contact"
            variant="white"
            className="ml-2 py-2 px-4"
          >
            START PROJECT
          </BreydaqsButton>
        </nav>

        {/* Mobile Header Controls (Compact 360px-safe layout keeping all shortcuts intact) */}
        <div className="flex items-center gap-1 sm:gap-2 lg:hidden shrink-0">
          <SonicToggle className="w-9 h-9 sm:w-10 sm:h-10" />

          <button
            type="button"
            onClick={() => {
              sound.playPluck(180);
              haptics.medium();
              setMobileMenuOpen(false);
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("dm_open_app_installer"));
              }
            }}
            style={{ minBlockSize: 0 }}
            className="touch-manipulation w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/[0.04] border border-white/12 text-zinc-300 hover:text-white flex items-center justify-center active:scale-95 transition-all relative cursor-pointer"
            aria-label="Download / Install Mobile App"
            title="Get Mobile App (iOS & Android)"
          >
            <Download className="w-4 h-4 text-[#D4AF37]" />
          </button>

          <button
            onClick={() => {
              sound.playPluck(195);
              haptics.medium();
              setMobileMenuOpen(false);
              setIsCommandOpen(true);
            }}
            type="button"
            style={{ minBlockSize: 0 }}
            className="touch-manipulation w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/[0.04] border border-white/12 text-zinc-200 hover:text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Open Command Search (⌘K)"
            title="Quick Search (⌘K)"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              sound.playPluck(mobileMenuOpen ? 120 : 170);
              haptics.medium();
              setMobileMenuOpen((prev) => !prev);
            }}
            type="button"
            style={{ minBlockSize: 0 }}
            className="touch-manipulation w-10 h-9 sm:w-11 sm:h-10 flex items-center justify-center rounded-full bg-white/[0.09] border border-white/25 text-white active:scale-95 transition-all cursor-pointer"
            aria-label={mobileMenuOpen ? "Close Menu" : "Open Menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="dm-mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
          </button>
        </div>
      </div>
    </header>

      {/* Mobile Drawer Backdrop + Animated Interactive Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="dm-mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              sound.playPluck(120);
              setMobileMenuOpen(false);
            }}
            style={{ top: `${headerHeight}px` }}
            className="fixed inset-x-0 bottom-0 bg-[#140309]/88 z-[90] lg:hidden"
            aria-hidden="true"
          />
        )}

        {mobileMenuOpen && (
          <motion.div
            key="dm-mobile-drawer"
            id="dm-mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            initial={{ opacity: 0, y: -16, clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 0, y: -12, clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            style={{
              top: `${headerHeight}px`,
              height: `calc(100dvh - ${headerHeight}px)`,
            }}
            className="fixed inset-x-0 bottom-0 z-[95] lg:hidden bg-gradient-to-b from-[#2b0915] via-[#220610] to-[#17040b] border-t border-[#F1C5C9]/22 flex flex-col overflow-y-auto overscroll-contain"
          >
          <div className="p-4 sm:p-5 space-y-4 max-w-xl mx-auto w-full flex-1 flex flex-col justify-between pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
            <div className="space-y-3.5">
              {/* Quick Studio Deck (4-column thumb grid for iOS/Android) */}
              <div className="grid grid-cols-2 xs:grid-cols-4 gap-2 font-mono text-xs">
                <Link
                  href="/contact#session"
                  onClick={() => {
                    sound.playPluck(155);
                    haptics.selection();
                    setMobileMenuOpen(false);
                  }}
                  className="p-2.5 min-h-[60px] rounded-xl bg-[#350b1a] hover:bg-white/10 active:scale-[0.98] border border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all touch-manipulation"
                >
                  <Calendar className="w-4 h-4 text-[#F3E5AB]" />
                  <span className="text-[10px] uppercase font-bold text-white leading-none">Book Call</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    sound.playChime();
                    haptics.medium();
                    setMobileMenuOpen(false);
                    onOpenKundli();
                  }}
                  className="p-2.5 min-h-[60px] rounded-xl bg-[#350b1a] hover:bg-white/10 active:scale-[0.98] border border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer touch-manipulation"
                >
                  <ShieldCheck className="w-4 h-4 text-[#F3E5AB]" />
                  <span className="text-[10px] uppercase font-bold text-white leading-none">Audit</span>
                </button>

                <Link
                  href="/about#team"
                  onClick={() => {
                    sound.playPluck(165);
                    haptics.selection();
                    setMobileMenuOpen(false);
                  }}
                  className="p-2.5 min-h-[60px] rounded-xl bg-[#350b1a] hover:bg-white/10 active:scale-[0.98] border border-white/10 flex flex-col items-center justify-center text-center gap-1.5 transition-all touch-manipulation"
                >
                  <Users className="w-4 h-4 text-[#F3E5AB]" />
                  <span className="text-[10px] uppercase font-bold text-white leading-none">Team</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    sound.playPluck(175);
                    haptics.selection();
                    setMobileMenuOpen(false);
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new CustomEvent("dm_open_app_installer"));
                    }
                  }}
                  className="p-2.5 min-h-[60px] rounded-xl bg-[#350b1a] hover:bg-white/10 active:scale-[0.98] border border-[#D4AF37]/30 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer touch-manipulation"
                >
                  <Download className="w-4 h-4 text-[#D4AF37]" />
                  <span className="text-[10px] uppercase font-bold text-[#F3E5AB] leading-none">Get App</span>
                </button>
              </div>

              {/* Dedicated Links with Active Route Indicator */}
              <div className="space-y-1.5 font-mono text-xs pt-1">
                <Link
                  href="/"
                  onClick={() => {
                    sound.playPluck(140);
                    haptics.selection();
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between px-4 py-3 min-h-[46px] rounded-xl border uppercase transition-all touch-manipulation ${pathname === "/"
                    ? "bg-white/[0.08] border-[#D4AF37]/50 text-white font-bold"
                    : "bg-[#350b1a] hover:bg-white/10 border-white/10 text-zinc-200"
                    }`}
                >
                  <span className="flex items-center gap-2">
                    {pathname === "/" && <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />}
                    <span>Home</span>
                  </span>
                </Link>

                <Link
                  href="/about"
                  onClick={() => {
                    sound.playPluck(145);
                    haptics.selection();
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between px-4 py-3 min-h-[46px] rounded-xl border uppercase transition-all touch-manipulation ${activeRouteKey === "about"
                    ? "bg-white/[0.08] border-[#D4AF37]/50 text-white font-bold"
                    : "bg-[#350b1a] hover:bg-white/10 border-white/10 text-zinc-200"
                    }`}
                >
                  <span className="flex items-center gap-2">
                    {activeRouteKey === "about" && <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />}
                    <span>About &amp; Principles</span>
                  </span>
                </Link>

                {/* Expandable Services Accordion */}
                <div className={`rounded-xl border transition-colors ${activeRouteKey === "services" ? "bg-white/[0.05] border-[#D4AF37]/45" : "bg-[#350b1a] border-white/10"}`}>
                  <div className="flex items-center justify-between px-4 min-h-[46px]">
                    <Link
                      href="/services"
                      onClick={() => {
                        sound.playPluck(150);
                        haptics.selection();
                        setMobileMenuOpen(false);
                      }}
                      className="flex-1 py-3 text-white uppercase font-semibold flex items-center gap-2"
                    >
                      {activeRouteKey === "services" && <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />}
                      <span>Services ({AGENCY_SERVICES.length})</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTick();
                        setExpandedMobileGroup((g) => (g === "services" ? null : "services"));
                      }}
                      aria-label="Toggle services quick list"
                      aria-expanded={expandedMobileGroup === "services"}
                      className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white cursor-pointer touch-manipulation"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${expandedMobileGroup === "services" ? "rotate-180 text-[#F3E5AB]" : ""}`} />
                    </button>
                  </div>

                  {expandedMobileGroup === "services" && (
                    <div className="px-3 pb-3 grid grid-cols-1 xs:grid-cols-2 gap-1.5 border-t border-white/10 pt-2.5">
                      {AGENCY_SERVICES.map((srv) => (
                        <Link
                          key={srv.id}
                          href={`/services/${srv.slug}`}
                          onClick={() => {
                            sound.playPluck(155);
                            setMobileMenuOpen(false);
                          }}
                          className="flex items-center gap-2 p-2.5 min-h-[42px] rounded-lg bg-black/45 hover:bg-white/10 border border-white/10 text-[11px] text-zinc-200 touch-manipulation"
                        >
                          <span className="shrink-0">{getServiceLucideIcon(srv.iconName)}</span>
                          <span className="truncate font-sans font-medium">{srv.title}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Expandable Selected Work & Live Demos Accordion */}
                <div className={`rounded-xl border transition-colors ${activeRouteKey === "work" ? "bg-white/[0.05] border-[#D4AF37]/45" : "bg-[#350b1a] border-white/10"}`}>
                  <div className="flex items-center justify-between px-4 min-h-[46px]">
                    <Link
                      href="/work"
                      onClick={() => {
                        sound.playPluck(155);
                        haptics.selection();
                        setMobileMenuOpen(false);
                      }}
                      className="flex-1 py-3 text-white uppercase font-semibold flex items-center gap-2"
                    >
                      {activeRouteKey === "work" && <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />}
                      <span>Work &amp; Live Demos ({AGENCY_PROJECTS.length})</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTick();
                        setExpandedMobileGroup((g) => (g === "demos" ? null : "demos"));
                      }}
                      aria-label="Toggle featured work quick list"
                      aria-expanded={expandedMobileGroup === "demos"}
                      className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white cursor-pointer touch-manipulation"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${expandedMobileGroup === "demos" ? "rotate-180 text-[#F3E5AB]" : ""}`} />
                    </button>
                  </div>

                  {expandedMobileGroup === "demos" && (
                    <div className="px-3 pb-3 space-y-2 border-t border-white/10 pt-2.5">
                      <div className="grid grid-cols-2 gap-1.5">
                        <Link
                          href="/work"
                          onClick={() => {
                            sound.playPluck(155);
                            setMobileMenuOpen(false);
                          }}
                          className="p-2.5 min-h-[40px] rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 flex items-center justify-between text-[10.5px] font-mono text-white font-bold touch-manipulation"
                        >
                          <span>All {AGENCY_PROJECTS.length} Works</span>
                          <span>↗</span>
                        </Link>
                        <Link
                          href="/#work"
                          onClick={() => {
                            sound.playPluck(165);
                            setMobileMenuOpen(false);
                          }}
                          className="p-2.5 min-h-[40px] rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 flex items-center justify-between text-[10.5px] font-mono text-[#F3E5AB] font-bold touch-manipulation"
                        >
                          <span>Home Slider</span>
                          <span>→</span>
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {featuredHomepageWorks.slice(0, 6).map((proj) => (
                          <Link
                            key={proj.id}
                            href={`/work/${proj.slug}`}
                            onClick={() => {
                              sound.playPluck(160);
                              setMobileMenuOpen(false);
                            }}
                            className="p-2.5 min-h-[42px] rounded-lg bg-black/45 hover:bg-white/10 border border-white/10 flex items-center gap-2 text-[11px] text-zinc-200 touch-manipulation"
                          >
                            <Sparkles className="w-3 h-3 text-[#D4AF37] shrink-0" />
                            <span className="truncate font-sans font-medium">{proj.client}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  href="/contact"
                  onClick={() => {
                    sound.playPluck(180);
                    haptics.selection();
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between px-4 py-3 min-h-[46px] rounded-xl border uppercase font-bold transition-all touch-manipulation ${activeRouteKey === "contact"
                    ? "bg-white/[0.08] border-[#D4AF37]/50 text-white"
                    : "bg-[#350b1a] hover:bg-white/10 border-white/20 text-white"
                    }`}
                >
                  <span className="flex items-center gap-2">
                    {activeRouteKey === "contact" && <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />}
                    <span>Contact Studio</span>
                  </span>
                </Link>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 space-y-3">
              <BreydaqsButton
                onClick={() => {
                  sound.playChime();
                  setMobileMenuOpen(false);
                  onOpenKundli();
                }}
                variant="white"
                className="w-full py-3.5 min-h-[48px] text-xs touch-manipulation"
              >
                REQUEST GROWTH AUDIT
              </BreydaqsButton>

              <div className="flex items-center justify-between px-1 text-[10px] font-mono text-zinc-500">
                <span>© 2026 DESI MUCHADS</span>
                <span>BENGALURU · DELHI · MUMBAI</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Command Search (⌘K) Modal */}
      <CommandMenu
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onOpenKundli={() => {
          setIsCommandOpen(false);
          onOpenKundli();
        }}
      />
    </>
  );
}
