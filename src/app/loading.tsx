import React from "react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="fixed inset-0 z-[998] flex flex-col items-center justify-center bg-[#09090b] text-[#f4f4f0] select-none px-6"
    >
      {/* Subtle studio key-light vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_48%_38%_at_50%_46%,rgba(212,175,55,0.055)_0%,transparent_72%)]"
      />

      <div className="relative z-10 flex flex-col items-center w-full max-w-[240px]">
        <img
          src="/desi-muchads-cropped-logo@2x.png"
          srcSet="/desi-muchads-cropped-logo.png 1x, /desi-muchads-cropped-logo@2x.png 2x"
          alt="Desi Muchads"
          className="w-36 sm:w-44 h-auto object-contain opacity-95 drop-shadow-[0_10px_24px_rgba(0,0,0,0.68)]"
        />

        <p className="mt-7 font-royal font-semibold text-xs tracking-[0.34em] pl-[0.34em] uppercase text-[#f4f4f0] whitespace-nowrap">
          DESI MUCHADS
        </p>

        {/* Hairline 1px sweeping progress rule */}
        <div className="mt-5 relative h-[1px] w-full overflow-hidden bg-white/[0.12]">
          <div className="dm-loader-sweep absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F3E5AB] to-transparent" />
        </div>

        <p className="mt-2.5 font-sans text-[11px] tracking-[0.14em] text-zinc-500">
          Bengaluru
        </p>
      </div>
    </div>
  );
}
