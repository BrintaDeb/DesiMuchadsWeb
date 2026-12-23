import React from "react";
import { LogoSnowOverlay } from "@/components/common/SnowDeposit";
import { FooterSnowPile } from "@/components/common/FooterSnowPile";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="fixed inset-0 z-[998] flex flex-col items-center justify-center bg-[#240711] text-[#FFF5F6] select-none px-6 overflow-hidden"
    >
      {/* Subtle royal burgundy key-light vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_56%_44%_at_50%_46%,rgba(94,26,46,0.48)_0%,rgba(241,197,201,0.06)_48%,transparent_76%)]"
      />

      <div className="relative z-10 flex flex-col items-center w-full max-w-[248px]">
        <div className="relative w-36 sm:w-44">
          <img
            src="/desi-muchads-cropped-logo@2x.png"
            srcSet="/desi-muchads-cropped-logo.png 1x, /desi-muchads-cropped-logo@2x.png 2x"
            alt="Desi Muchads"
            className="w-full h-auto object-contain opacity-95 drop-shadow-[0_10px_24px_rgba(0,0,0,0.68)]"
          />
          <LogoSnowOverlay
            logoSrc="/desi-muchads-cropped-logo@2x.png"
            side="right"
          />
        </div>

        <p className="mt-7 font-royal font-semibold text-xs tracking-[0.34em] pl-[0.34em] uppercase text-[#FFF5F6] whitespace-nowrap">
          DESI MUCHADS
        </p>

        {/* Hairline 1px sweeping progress rule */}
        <div className="relative mt-5 w-full">
          <div className="relative h-[1px] w-full overflow-hidden bg-white/[0.14]">
            <div className="dm-loader-sweep absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F3E5AB] to-transparent" />
          </div>
        </div>

        <p className="mt-2.5 font-sans text-[11px] tracking-[0.14em] text-[#F1C5C9]/70">
          Bengaluru
        </p>
      </div>

      {/* Realistic bottom snowbank pile on route loading screen */}
      <FooterSnowPile
        staticMode
        heightClassName="h-[88px] sm:h-[120px] lg:h-[146px]"
      />
    </div>
  );
}
