"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MapPin, Download } from "lucide-react";
import { BreydaqsButton } from "@/components/common/BreydaqsButton";
import { MoustacheClock } from "@/components/common/MoustacheClock";
import { MoustacheSlingshot } from "@/components/easteregg/MoustacheSlingshot";
import { BengaluruStudioMap } from "@/components/footer/BengaluruStudioMap";
import { FooterSnowPile } from "@/components/common/FooterSnowPile";
import { LogoSnowOverlay } from "@/components/common/SnowDeposit";

interface FooterProps {
  onOpenKundli?: () => void;
  showStudioMap?: boolean;
}

function IstLiveClock() {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const updateTime = () => {
      if (document.hidden) return;
      setCurrentTime(formatter.format(new Date()));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="font-mono font-semibold text-sm text-white tabular-nums">
      {currentTime || "10:10:30 AM"}
    </span>
  );
}

export function Footer({ onOpenKundli, showStudioMap = true }: FooterProps) {

  return (
    <footer id="footer" className="relative bg-gradient-to-b from-transparent via-[#2b0915]/78 to-[#1c050d]/95 text-[#FFF5F6] pt-14 sm:pt-20 lg:pt-24 pb-[calc(11.5rem+env(safe-area-inset-bottom,0px))] sm:pb-[calc(13.5rem+env(safe-area-inset-bottom,0px))] overflow-x-clip select-none font-display border-t border-[#F1C5C9]/18">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Colossal Minimal Footer Callout */}
        <div className="mb-12 sm:mb-16 pb-10 sm:pb-14 border-b border-[#F1C5C9]/14 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="font-display font-bold text-4xl sm:text-6xl md:text-7xl tracking-[-0.035em] uppercase leading-[0.96]">
              <span className="dm-display-heading">LET&apos;S BUILD SOMETHING PEOPLE</span>{" "}
              <span className="font-editorial text-[#C8E61C] font-normal lowercase tracking-normal">→ remember.</span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full sm:w-auto">
            <BreydaqsButton
              href="tel:+919180252831"
              variant="white"
              snowSide="right"
              className="py-3.5 px-7 text-xs sm:text-sm min-h-[46px]"
            >
              +91 91802 52831
            </BreydaqsButton>

            <BreydaqsButton
              href="https://wa.me/919180252831?text=Hello%20Desi%20Muchads!%20We%20would%20like%20to%20discuss%20our%20growth%20proposal."
              target="_blank"
              rel="noopener noreferrer"
              variant="dark"
              snowSide="right"
              className="py-3.5 px-7 text-xs sm:text-sm min-h-[46px]"
            >
              WHATSAPP
            </BreydaqsButton>
          </div>
        </div>

        {/* Minimal 4-Column Architectural Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#F1C5C9]/14 font-mono text-xs">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5 text-left">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-6 flex items-center justify-center shrink-0">
                <img
                  src="/desi-muchads-cropped-logo.png"
                  alt="Desi Muchads Logo"
                  className="w-full h-full object-contain opacity-95"
                />
                <LogoSnowOverlay
                  logoSrc="/desi-muchads-cropped-logo.png"
                  side="right"
                />
              </div>
              <div className="flex flex-col text-left">
                <div className="font-display font-bold text-lg tracking-wider text-white uppercase flex items-center gap-1.5 leading-none">
                  <span>DESI</span>
                  <span className="text-[#F1C5C9]">MUCHADS</span>
                </div>
                <span className="text-[10px] tracking-widest text-[#F1C5C9]/65 uppercase mt-1">
                  DIGITAL STUDIO
                </span>
              </div>
            </div>

            {/* Official Agency Socials */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.instagram.com/the_desi_muchads/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-[0.35rem] bg-[#360d1c]/85 hover:bg-[#C8E61C] hover:text-[#240711] border border-[#F1C5C9]/22 hover:border-[#C8E61C] flex items-center justify-center text-[#F1C5C9] transition-all shadow-sm touch-manipulation"
                title="Instagram (@the_desi_muchads)"
                aria-label="Instagram (@the_desi_muchads)"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/desi-muchads"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-[0.35rem] bg-[#360d1c]/85 hover:bg-[#C8E61C] hover:text-[#240711] border border-[#F1C5C9]/22 hover:border-[#C8E61C] flex items-center justify-center text-[#F1C5C9] transition-all shadow-sm touch-manipulation"
                title="LinkedIn (Desi Muchads)"
                aria-label="LinkedIn (Desi Muchads)"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24Z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61596454145422"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-[0.35rem] bg-[#360d1c]/85 hover:bg-[#C8E61C] hover:text-[#240711] border border-[#F1C5C9]/22 hover:border-[#C8E61C] flex items-center justify-center text-[#F1C5C9] transition-all shadow-sm touch-manipulation"
                title="Facebook (Desi Muchads)"
                aria-label="Facebook (Desi Muchads)"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2 space-y-3 font-mono text-xs">
            <p className="text-[10px] uppercase tracking-widest text-[#F1C5C9]/65">
              Company
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  About
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/work" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  Work
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  Contact
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new CustomEvent("dm_open_app_installer"));
                    }
                  }}
                  className="text-[#F3E5AB]/92 hover:text-[#C8E61C] transition-colors flex items-center gap-1.5 cursor-pointer min-h-[38px] touch-manipulation"
                  title="Install Web App"
                >
                  <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Install App</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Capabilities Links */}
          <div className="lg:col-span-3 space-y-3 font-mono text-xs">
            <p className="text-[10px] uppercase tracking-widest text-[#F1C5C9]/65">
              Services
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/services/meta-google-ads" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  Meta &amp; Google Ads
                </Link>
              </li>
              <li>
                <Link href="/services/branding" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  Branding &amp; Identity
                </Link>
              </li>
              <li>
                <Link href="/services/quick-commerce" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  Quick Commerce
                </Link>
              </li>
              <li>
                <Link href="/services/ecommerce-services" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  E-Commerce CRO
                </Link>
              </li>
              <li>
                <Link href="/services/web-development" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  Web Development
                </Link>
              </li>
              <li>
                <Link href="/services/social-media" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                  Social Media
                </Link>
              </li>
            </ul>
          </div>

          {/* Contacts Column */}
          <div className="lg:col-span-3 space-y-3 font-mono text-xs">
            <p className="text-[10px] uppercase tracking-widest text-[#F1C5C9]/65">
              Contact
            </p>
            <div className="space-y-2 text-[#F1C5C9]/82">
              <a href="mailto:thedesimuchads@gmail.com" className="text-[#FFF5F6] hover:text-[#C8E61C] transition-colors block whitespace-nowrap">
                thedesimuchads@gmail.com
              </a>
              <a href="tel:+919180252831" className="text-[#F1C5C9]/82 hover:text-white transition-colors block">
                +91 9180252831
              </a>
              <div className="pt-2 border-t border-[#F1C5C9]/14 space-y-1">
                <a
                  href="https://maps.app.goo.gl/qNmRs1e5AeqprpuL8?g_st=iw"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F1C5C9]/82 hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <MapPin className="w-3 h-3 text-[#D4AF37]" />
                  <span>Bengaluru 560068 ↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Studio Horology (Analog Watch with Logo + Digital Time) across all pages */}
        <div className="py-10 border-b border-[#F1C5C9]/14">
          <div className={`grid grid-cols-1 ${showStudioMap ? "lg:grid-cols-12" : ""} gap-8 items-center`}>
            <div className={`${showStudioMap ? "lg:col-span-5" : "w-full flex flex-col md:flex-row md:items-center justify-between gap-6"} space-y-4 ${showStudioMap ? "" : "md:space-y-0"} text-left`}>
              <div className="space-y-2">
                <span className="text-[10.5px] font-mono tracking-widest text-[#C8E61C]/88 uppercase block">
                  STUDIO
                </span>
                <h3 className="dm-display-heading font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-tight">
                  Bengaluru HQ
                </h3>
                <p className="text-sm text-[#F1C5C9]/80 font-light font-sans">
                  Hosapalaya, Bengaluru 560068
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="dm-surface-panel flex items-center gap-4 p-3.5 rounded-xl">
                  <MoustacheClock size={64} showDigital={false} />
                  <div className="flex flex-col text-left pr-1">
                    <IstLiveClock />
                    <span className="text-[10.5px] font-mono text-[#F1C5C9]/75 mt-0.5">
                      Asia/Kolkata IST
                    </span>
                  </div>
                </div>

                {showStudioMap && (
                  <BreydaqsButton
                    href="https://maps.app.goo.gl/qNmRs1e5AeqprpuL8?g_st=iw"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="white"
                    className="py-2.5 px-5 text-xs"
                  >
                    DIRECTIONS ↗
                  </BreydaqsButton>
                )}
              </div>
            </div>

            {showStudioMap && (
              <div className="lg:col-span-7">
                <div className="rounded-2xl overflow-hidden border border-[#F1C5C9]/22 shadow-[0_24px_60px_rgba(18,3,9,0.72)]">
                  <BengaluruStudioMap heightClass="h-64 sm:h-72" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Minimal Interactive Slingshot Stage (Feature intact, no instructional text) */}
        <div className="relative py-8 sm:py-10 border-b border-[#F1C5C9]/14">
          <div className="dm-surface-panel relative rounded-2xl sm:rounded-3xl px-3 sm:px-8 py-2 sm:py-4 text-center select-none flex flex-col items-center justify-center overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(90vw,640px)] h-44 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(241,197,201,0.12)_0%,rgba(200,230,28,0.06)_48%,transparent_74%)] blur-2xl"
            />
            <MoustacheSlingshot onOpenKundli={onOpenKundli} />
          </div>
        </div>

        {/* Bottom Credits & Copyright */}
        <div className="relative z-30 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#F1C5C9]/82 pt-8 gap-4">
          <div>
            <span>© 2026 DESI MUCHADS. ALL RIGHTS RESERVED.</span>
          </div>
          <div>
            <span>BENGALURU (HQ) · NEW DELHI · MUMBAI</span>
          </div>
        </div>
      </div>

      {/* Colossal Interactive Photorealistic Winter Snowbank Pile (until late Feb 2027) */}
      <FooterSnowPile heightClassName="h-[116px] sm:h-[154px] lg:h-[188px]" />
    </footer>
  );
}
