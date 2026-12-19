import React from "react";
import type {
  ShowcaseDeviceMode,
  ShowcaseSkeletonVariant,
} from "@/lib/showcaseSkeletonState";

interface ProjectViewportMediaSkeletonProps {
  variant?: ShowcaseSkeletonVariant;
  deviceMode?: ShowcaseDeviceMode;
  visible?: boolean;
  label?: string;
}

/**
 * Geometry-matched wireframe skeleton rendered inside the ProjectPreviewShowcase
 * viewport while an iframe, studio motion reel, or high-resolution image loads.
 * Fades out smoothly via compositor-only opacity without altering container size.
 */
export function ProjectViewportMediaSkeleton({
  variant = "storefront",
  deviceMode = "desktop",
  visible = true,
  label = "Loading project preview",
}: ProjectViewportMediaSkeletonProps) {
  const isMobile = deviceMode === "mobile";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={visible}
      aria-label={label}
      data-testid="project-showcase-viewport-skeleton"
      data-variant={variant}
      data-visible={visible ? "true" : "false"}
      className={`absolute inset-0 z-20 flex flex-col bg-[#16040b] transition-opacity duration-300 ease-out ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Top 1px subtle gilded progress sweep */}
      <div className="relative h-[2px] w-full overflow-hidden bg-white/[0.06] shrink-0">
        <div className="dm-loader-sweep absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F3E5AB]/85 to-transparent" />
      </div>

      {variant === "reel" ? (
        <div className="flex-1 w-full h-full flex flex-col items-center justify-between p-4 sm:p-6">
          <div className="w-full flex items-center justify-between">
            <div className="h-3 w-24 rounded-md dm-skeleton-block" />
            <div className="h-3 w-16 rounded-md dm-skeleton-block" />
          </div>

          <div
            className={`relative flex items-center justify-center rounded-2xl border border-white/[0.08] dm-skeleton-block ${
              isMobile ? "w-full flex-1 my-4" : "w-full max-w-2xl aspect-video my-auto"
            }`}
          >
            <div className="w-12 h-12 rounded-full border border-[#F3E5AB]/25 bg-black/40 flex items-center justify-center">
              <div className="w-0 h-0 ml-1 border-y-[6px] border-y-transparent border-l-[10px] border-l-[#F3E5AB]/55" />
            </div>
          </div>

          <div className="w-full p-3 rounded-2xl border border-white/10 bg-white/[0.02] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg dm-skeleton-block" />
              <div className="w-8 h-8 rounded-lg dm-skeleton-block" />
              {!isMobile && <div className="w-24 h-3 rounded-md dm-skeleton-block ml-1" />}
            </div>
            <div className="w-28 h-3 rounded-md dm-skeleton-block" />
          </div>
        </div>
      ) : variant === "artwork" ? (
        <div className="flex-1 w-full h-full flex flex-col items-center justify-center p-5 sm:p-8 gap-5">
          <div
            className={`rounded-xl border border-white/10 dm-skeleton-block ${
              isMobile ? "w-full aspect-[4/5]" : "w-full max-w-xl aspect-[4/3]"
            }`}
          />
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-28 rounded-md dm-skeleton-block" />
            <div className="h-2.5 w-16 rounded-md dm-skeleton-block" />
          </div>
        </div>
      ) : variant === "deck" ? (
        <div className="flex-1 w-full h-full flex flex-col p-4 sm:p-6 gap-4">
          <div className="relative flex-1 w-full rounded-xl border border-white/10 dm-skeleton-block overflow-hidden flex flex-col justify-end p-5 sm:p-6">
            <div className="space-y-2.5 max-w-md">
              <div className="h-3.5 w-36 rounded-md bg-white/[0.08]" />
              <div className="h-7 w-64 rounded-lg bg-white/[0.09]" />
            </div>
          </div>
          {isMobile && <div className="h-10 w-full rounded-xl dm-skeleton-block shrink-0" />}
        </div>
      ) : (
        /* Default: Storefront / Web Platform Wireframe Skeleton */
        <div className="flex-1 w-full h-full flex flex-col p-4 sm:p-6 gap-5 overflow-hidden">
          {/* Simulated inner site navbar */}
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/[0.07] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg dm-skeleton-block" />
              <div className="h-3.5 w-24 sm:w-32 rounded-md dm-skeleton-block" />
            </div>
            {!isMobile && (
              <div className="hidden sm:flex items-center gap-4">
                <div className="h-2.5 w-14 rounded-md dm-skeleton-block" />
                <div className="h-2.5 w-16 rounded-md dm-skeleton-block" />
                <div className="h-2.5 w-14 rounded-md dm-skeleton-block" />
                <div className="h-2.5 w-16 rounded-md dm-skeleton-block" />
              </div>
            )}
            <div className="h-7 w-20 rounded-lg dm-skeleton-block" />
          </div>

          {/* Simulated hero banner split */}
          <div
            className={`grid gap-4 shrink-0 ${
              isMobile ? "grid-cols-1" : "grid-cols-12 items-center"
            }`}
          >
            <div className={`${isMobile ? "" : "col-span-6"} space-y-3 py-1`}>
              <div className="h-2.5 w-28 rounded-md dm-skeleton-block" />
              <div className="h-7 sm:h-9 w-11/12 rounded-lg dm-skeleton-block" />
              <div className="h-7 sm:h-9 w-3/4 rounded-lg dm-skeleton-block" />
              <div className="h-3 w-full max-w-sm rounded-md dm-skeleton-block mt-2" />
              <div className="flex items-center gap-2.5 pt-2">
                <div className="h-9 w-28 rounded-lg dm-skeleton-block" />
                <div className="h-9 w-24 rounded-lg dm-skeleton-block" />
              </div>
            </div>
            <div
              className={`${
                isMobile ? "h-40" : "col-span-6 h-48 sm:h-56"
              } rounded-xl border border-white/[0.08] dm-skeleton-block`}
            />
          </div>

          {/* Simulated secondary metric / card grid */}
          <div
            className={`grid gap-3 flex-1 min-h-0 ${
              isMobile ? "grid-cols-2" : "grid-cols-3"
            }`}
          >
            {(isMobile ? [0, 1] : [0, 1, 2]).map((idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="h-2.5 w-16 rounded-md dm-skeleton-block" />
                  <div className="h-5 w-2/3 rounded-md dm-skeleton-block" />
                </div>
                <div className="h-2.5 w-full rounded-md dm-skeleton-block" />
              </div>
            ))}
          </div>
        </div>
      )}

      <span className="sr-only">{label}</span>
    </div>
  );
}

interface ProjectPreviewShowcaseSkeletonProps {
  deviceMode?: ShowcaseDeviceMode;
  variant?: ShowcaseSkeletonVariant;
  isStandalone?: boolean;
  className?: string;
}

/**
 * Full-shell skeleton mirror of ProjectPreviewShowcase.
 * Locks the exact outer dimensions, top control bar height, and macOS / iPhone 16
 * frame geometry so swapping from skeleton -> live showcase causes 0px layout shift.
 */
export function ProjectPreviewShowcaseSkeleton({
  deviceMode = "desktop",
  variant = "storefront",
  isStandalone = false,
  className = "",
}: ProjectPreviewShowcaseSkeletonProps) {
  const isMobile = deviceMode === "mobile";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading interactive project showcase"
      data-testid="project-showcase-skeleton"
      className={`w-full h-full flex-1 flex flex-col min-h-0 relative ${className}`}
    >
      {/* Top Controls Bar Skeleton (exact height parity with ProjectPreviewShowcase toolbar) */}
      <div className="w-full px-3 py-2 shrink-0 flex flex-wrap items-center justify-between gap-2 bg-black/40 border-b border-white/10">
        <div className="h-7 w-40 rounded-full dm-skeleton-block" />
        <div className="flex items-center gap-2 ml-auto">
          <div className="h-7 w-40 rounded-xl dm-skeleton-block hidden sm:block" />
          <div className="h-7 w-7 rounded-lg dm-skeleton-block" />
          <div className="h-7 w-20 rounded-lg dm-skeleton-block" />
        </div>
      </div>

      {/* Main Viewport Container Skeleton */}
      <div
        className={`relative w-full min-h-0 flex items-center justify-center overflow-hidden p-2 sm:p-4 ${
          isStandalone ? "shrink-0 h-[540px] sm:h-[680px]" : "flex-1 h-full"
        }`}
      >
        {!isMobile ? (
          <div className="w-full h-full flex-1 min-h-0 rounded-2xl overflow-hidden border border-[#F1C5C9]/20 bg-[#16040b] shadow-[0_25px_70px_rgba(12,1,6,0.92)] relative flex flex-col">
            {/* macOS Chrome Bar Skeleton */}
            <div className="px-4 py-2 bg-[#260812] border-b border-[#F1C5C9]/15 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F1C5C9]/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F1C5C9]/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F1C5C9]/20" />
                </div>
                <div className="h-3.5 w-32 rounded-md dm-skeleton-block" />
              </div>
              <div className="hidden md:block h-5 w-64 rounded-full dm-skeleton-block" />
              <div className="h-5 w-20 rounded-full dm-skeleton-block" />
            </div>

            <div className="relative flex-1 w-full h-full min-h-0 overflow-hidden bg-[#16040b]">
              <ProjectViewportMediaSkeleton
                variant={variant}
                deviceMode="desktop"
                visible={true}
              />
            </div>
          </div>
        ) : (
          <div className="relative flex flex-col overflow-hidden w-[360px] sm:w-[380px] h-[92%] max-h-[740px] rounded-[48px] border-[10px] border-[#380e1d] shadow-[0_25px_80px_rgba(10,1,5,0.96)] bg-[#16040b] ring-1 ring-[#F1C5C9]/28">
            <div className="relative flex-1 w-full h-full min-h-0 pt-8 pb-2">
              <ProjectViewportMediaSkeleton
                variant={variant}
                deviceMode="mobile"
                visible={true}
              />
            </div>
            <div className="w-32 h-1 bg-[#F1C5C9]/30 rounded-full mx-auto my-1.5 shrink-0" />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Full-page Suspense skeleton for /work/[slug] case study routes so streaming
 * navigation preserves hero + standalone ProjectPreviewShowcase + 3-pillar geometry.
 */
export function WorkDetailPageSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading case study"
      data-testid="work-detail-skeleton"
      className="min-h-screen bg-transparent text-white relative overflow-hidden pt-24 sm:pt-32 pb-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Hero Card Skeleton */}
        <div className="space-y-4">
          <div className="rounded-3xl p-6 sm:p-12 border border-white/10 bg-[#210610]/80 space-y-6">
            <div className="h-3.5 w-64 rounded-md dm-skeleton-block" />
            <div className="h-12 sm:h-16 w-3/4 max-w-2xl rounded-xl dm-skeleton-block" />
            <div className="space-y-2.5 max-w-3xl">
              <div className="h-5 w-full rounded-md dm-skeleton-block" />
              <div className="h-5 w-4/5 rounded-md dm-skeleton-block" />
            </div>
            <div className="flex flex-wrap gap-4 pt-2">
              <div className="h-12 w-56 rounded-xl dm-skeleton-block" />
              <div className="h-12 w-48 rounded-xl dm-skeleton-block" />
            </div>
          </div>

          {/* 4-Column Executive Spec Strip Skeleton */}
          <div className="rounded-2xl border border-white/10 bg-[#210610]/80 grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="p-4 sm:p-6 border-r border-b border-white/[0.08] space-y-2">
                <div className="h-2.5 w-24 rounded-md dm-skeleton-block" />
                <div className="h-5 w-3/4 rounded-md dm-skeleton-block" />
                <div className="h-3 w-2/3 rounded-md dm-skeleton-block" />
              </div>
            ))}
          </div>
        </div>

        {/* Standalone ProjectPreviewShowcase Container Skeleton */}
        <div className="rounded-3xl p-6 sm:p-10 border border-white/10 bg-[#210610]/80 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="h-8 w-72 rounded-lg dm-skeleton-block" />
            <div className="h-7 w-40 rounded-full dm-skeleton-block hidden sm:block" />
          </div>
          <ProjectPreviewShowcaseSkeleton isStandalone={true} deviceMode="desktop" />
        </div>

        {/* 3 Pillars Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-3xl p-8 border border-white/10 bg-[#210610]/80 space-y-4"
            >
              <div className="w-10 h-10 rounded-xl dm-skeleton-block" />
              <div className="h-3.5 w-36 rounded-md dm-skeleton-block" />
              <div className="space-y-2">
                <div className="h-3.5 w-full rounded-md dm-skeleton-block" />
                <div className="h-3.5 w-11/12 rounded-md dm-skeleton-block" />
                <div className="h-3.5 w-3/4 rounded-md dm-skeleton-block" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
