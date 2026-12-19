"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Monitor,
  Smartphone,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  ExternalLink,
  Lock,
  Image as ImageIcon,
  Film,
  Sparkles,
} from "lucide-react";
import { sound } from "@/lib/sound";
import { ProjectItem, getProjectAssetType, ProjectAssetType } from "@/data/projectsData";
import {
  buildShowcaseMediaKey,
  getShowcaseSafetyTimeoutMs,
  resolveShowcaseSkeletonVariant,
  shouldShowShowcaseSkeleton,
} from "@/lib/showcaseSkeletonState";
import {
  ProjectPreviewShowcaseSkeleton,
  ProjectViewportMediaSkeleton,
} from "./ProjectShowcaseSkeleton";

export { ProjectPreviewShowcaseSkeleton };

interface ProjectPreviewShowcaseProps {
  project: ProjectItem;
  initialDeviceMode?: "desktop" | "mobile";
  className?: string;
  isStandalone?: boolean; // When rendered inline in /work/[slug] page
  isLoading?: boolean; // Optional external loading state for async project data
  onClose?: () => void;
}

export function ProjectPreviewShowcase({
  project,
  initialDeviceMode = "desktop",
  className = "",
  isStandalone = false,
  isLoading = false,
  onClose,
}: ProjectPreviewShowcaseProps) {
  const assetType: ProjectAssetType = getProjectAssetType(project);

  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">(initialDeviceMode);
  const [zoomLevel, setZoomLevel] = useState<"fit" | "full">("fit");
  const [iframeKey, setIframeKey] = useState<number>(0);
  const [previewMode, setPreviewMode] = useState<"experience" | "reel">("experience");

  // Detect real mobile screen width (< 768px)
  const isRealMobile = React.useSyncExternalStore(
    () => () => {},
    () => typeof window !== "undefined" && window.innerWidth < 768,
    () => false
  );

  // Determine active view mode (if real mobile, force full mobile layout for ergonomics)
  const effectiveDeviceMode = isRealMobile && !isStandalone ? "mobile" : deviceMode;
  const hasStudioReel = Boolean(project.heroVideo) && assetType !== "video_reel";
  const showingStudioReel =
    assetType === "video_reel" || (hasStudioReel && previewMode === "reel");
  const activeVideoSrc = assetType === "video_reel" ? project.liveUrl : project.heroVideo || "";

  // Keyed readiness tracking so switching projects, devices, modes, or reloading
  // immediately restores the skeleton without synchronous setState in useEffect
  const mediaKey = buildShowcaseMediaKey({
    projectId: project.id,
    assetType,
    deviceMode: effectiveDeviceMode,
    previewMode: showingStudioReel ? "reel" : "experience",
    reloadCount: iframeKey,
  });

  const [readyKey, setReadyKey] = useState<string | null>(null);
  const [timedOutKey, setTimedOutKey] = useState<string | null>(null);

  const mediaReady = readyKey === mediaKey;
  const timedOut = timedOutKey === mediaKey;
  const showMediaSkeleton = shouldShowShowcaseSkeleton({
    isLoadingProp: isLoading,
    mediaReady,
    timedOut,
  });
  const skeletonVariant = resolveShowcaseSkeletonVariant(assetType, showingStudioReel);

  // Video & image refs for instant cache-hit detection
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  const markMediaReady = () => {
    setReadyKey(mediaKey);
  };

  const handleImageRef = (img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth > 0) {
      setReadyKey((prev) => (prev === mediaKey ? prev : mediaKey));
    }
  };

  // Safety timeout so slow external frames or buffered reels never trap the user in a skeleton
  useEffect(() => {
    if (isLoading || mediaReady) return;
    const timeoutMs = getShowcaseSafetyTimeoutMs(assetType);
    const timer = window.setTimeout(() => {
      setTimedOutKey(mediaKey);
    }, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [mediaKey, assetType, isLoading, mediaReady]);

  // If the full project payload itself is still loading, render the geometry-matched outer skeleton
  if (isLoading) {
    return (
      <ProjectPreviewShowcaseSkeleton
        deviceMode={effectiveDeviceMode}
        variant={skeletonVariant}
        isStandalone={isStandalone}
        className={className}
      />
    );
  }

  const toggleVideoPlayback = () => {
    if (!videoRef.current) return;
    sound.playPluck(150);
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleVideoMute = () => {
    if (!videoRef.current) return;
    sound.playPluck(170);
    const nextMuted = !videoRef.current.muted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const renderReelPlayer = (isMobileFrame: boolean) => (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-black ${
        isMobileFrame ? "flex-1" : ""
      }`}
    >
      <ProjectViewportMediaSkeleton
        variant="reel"
        deviceMode={isMobileFrame ? "mobile" : "desktop"}
        visible={showMediaSkeleton}
        label={`Loading ${project.client} studio motion reel`}
      />
      <video
        ref={(el) => {
          videoRef.current = el;
          if (el && el.readyState >= 2) {
            setReadyKey((prev) => (prev === mediaKey ? prev : mediaKey));
          }
        }}
        key={`${activeVideoSrc}-${isMobileFrame ? "m" : "d"}`}
        src={activeVideoSrc}
        poster={project.thumbnail}
        autoPlay
        loop
        muted={isMuted}
        playsInline
        preload="metadata"
        onLoadedData={markMediaReady}
        onCanPlay={markMediaReady}
        onError={markMediaReady}
        className={`transition-opacity duration-300 ${
          showMediaSkeleton ? "opacity-0" : "opacity-100"
        } ${isMobileFrame ? "w-full h-full object-cover" : "max-w-full max-h-full object-contain"}`}
      />
      <div
        className={`absolute ${
          isMobileFrame
            ? "bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 p-2.5 rounded-xl border-white/20"
            : "bottom-4 inset-x-4 p-3 rounded-2xl border-white/15 gap-3 text-xs"
        } bg-black/80 backdrop-blur-md border flex items-center justify-between font-mono z-30`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleVideoPlayback}
            className={`${
              isMobileFrame ? "p-1.5 rounded-lg" : "p-2 rounded-xl"
            } bg-white text-black hover:bg-zinc-200 transition-all font-bold cursor-pointer`}
            title={isPlaying ? "Pause Video" : "Play Video"}
          >
            {isPlaying ? (
              <Pause className={isMobileFrame ? "w-3.5 h-3.5" : "w-4 h-4"} />
            ) : (
              <Play className={isMobileFrame ? "w-3.5 h-3.5" : "w-4 h-4"} />
            )}
          </button>
          <button
            type="button"
            onClick={toggleVideoMute}
            className={`${
              isMobileFrame ? "p-1.5 rounded-lg" : "p-2 rounded-xl"
            } bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer`}
            title={isMuted ? "Unmute Audio" : "Mute Audio"}
          >
            {isMuted ? (
              <VolumeX className={isMobileFrame ? "w-3.5 h-3.5" : "w-4 h-4"} />
            ) : (
              <Volume2 className={isMobileFrame ? "w-3.5 h-3.5" : "w-4 h-4"} />
            )}
          </button>
          {!isMobileFrame && (
            <span className="text-zinc-300 font-bold ml-1 hidden sm:inline">
              {isPlaying ? "Playing Reel" : "Paused"}
            </span>
          )}
        </div>

        <div
          className={`flex items-center gap-2 ${
            isMobileFrame ? "text-[10.5px] text-[#F3E5AB] font-bold" : "text-zinc-400 text-[11px]"
          }`}
        >
          <span>{isMobileFrame ? "9:16 STUDIO REEL" : "HD STUDIO MOTION REEL"}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      data-testid="project-preview-showcase"
      data-loading={showMediaSkeleton ? "true" : "false"}
      data-device-mode={effectiveDeviceMode}
      className={`w-full h-full flex-1 flex flex-col min-h-0 ${className} relative`}
    >
      {/* Dynamic Ambient Aura Glow in Brand Accent Color */}
      <div
        className="absolute inset-0 blur-3xl opacity-20 pointer-events-none transition-all duration-700 -z-10"
        style={{ backgroundColor: project.accentColor || "#D4AF37" }}
      />

      {/* Top Controls Bar */}
      <div className="w-full px-3 py-2 shrink-0 flex flex-wrap items-center justify-between gap-2 text-xs font-mono bg-[#260812]/92 border-b border-[#F1C5C9]/16 z-20">
        {/* Left Side: Asset Type Pill */}
        <div className="flex items-center gap-2">
          {assetType === "video_reel" ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-zinc-200 font-medium text-[11px]">
              <Film className="w-3 h-3 text-[#D4AF37]" />
              <span>Motion Reel</span>
            </div>
          ) : assetType === "canva_deck" ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-zinc-200 font-medium text-[11px]">
              <Sparkles className="w-3 h-3 text-[#D4AF37]" />
              <span>Slide Showcase</span>
            </div>
          ) : assetType === "visual_showcase" ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-zinc-200 font-medium text-[11px]">
              <ImageIcon className="w-3 h-3 text-[#D4AF37]" />
              <span>Master Artwork</span>
            </div>
          ) : hasStudioReel ? (
            <div className="inline-flex items-center p-0.5 rounded-full bg-black/60 border border-white/15 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  sound.playPluck(150);
                  setPreviewMode("experience");
                  setIsPlaying(true);
                }}
                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  previewMode === "experience"
                    ? "bg-white text-black font-bold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Storefront</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playPluck(180);
                  setPreviewMode("reel");
                  setIsPlaying(true);
                }}
                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  previewMode === "reel"
                    ? "bg-[#D4AF37] text-black font-bold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Film className="w-3 h-3" />
                <span>Motion Reel</span>
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-zinc-200 font-medium text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Interactive Storefront</span>
            </div>
          )}

          {/* Zoom Level Control (Only in Visual Showcase mode) */}
          {assetType === "visual_showcase" && (
            <button
              type="button"
              onClick={() => {
                sound.playPluck(130);
                setZoomLevel((z) => (z === "fit" ? "full" : "fit"));
              }}
              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-zinc-300 hover:text-white flex items-center gap-1 transition-all cursor-pointer text-[11px]"
              title={zoomLevel === "fit" ? "Inspect 100% Full Resolution" : "Fit Image to Viewport"}
            >
              {zoomLevel === "fit" ? (
                <>
                  <ZoomIn className="w-3 h-3 text-zinc-400" />
                  <span>100% Zoom</span>
                </>
              ) : (
                <>
                  <ZoomOut className="w-3 h-3 text-zinc-400" />
                  <span>Fit Viewport</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Right Side: Device Switcher (Desktop vs Mobile) & Actions */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Device Viewport Toggle (Active on desktop monitors) */}
          {!isRealMobile && (
            <div className="flex items-center p-0.5 rounded-xl bg-black/60 border border-white/15">
              <button
                type="button"
                onClick={() => {
                  sound.playPluck(140);
                  setDeviceMode("desktop");
                }}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  deviceMode === "desktop"
                    ? "bg-white/20 text-white font-bold"
                    : "text-zinc-500 hover:text-white"
                }`}
                title="Desktop Studio View"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="text-[11px]">Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playPluck(160);
                  setDeviceMode("mobile");
                }}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  deviceMode === "mobile"
                    ? "bg-white/20 text-white font-bold"
                    : "text-zinc-500 hover:text-white"
                }`}
                title="iPhone 16 Pro View"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="text-[11px]">iPhone 16</span>
              </button>
            </div>
          )}

          {/* Frame Reload Button (For embeddable iframes) */}
          {(assetType === "internal_app" || assetType === "external_app") &&
            !project.iframeBlocked && (
              <button
                type="button"
                onClick={() => {
                  sound.playPluck(150);
                  setIframeKey((k) => k + 1);
                }}
                aria-label="Reload Frame"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Reload Frame"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}

          {/* Direct External Link */}
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sound.playChime()}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#FFF6F7] to-[#F1C5C9] hover:from-[#D7F338] hover:to-[#C8E61C] text-[#240711] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-md shrink-0 cursor-pointer"
            title="Launch Full Experience in New Window"
          >
            <span>Launch</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Main Viewport Container (Fixed standalone height prevents CLS across Desktop/Mobile & Loading/Ready) */}
      <div
        className={`relative w-full min-h-0 flex items-center justify-center overflow-hidden p-2 sm:p-4 ${
          isStandalone ? "shrink-0 h-[540px] sm:h-[680px]" : "flex-1 h-full"
        }`}
      >
        {effectiveDeviceMode === "desktop" ? (
          /* =========================================================================
             DESKTOP STUDIO MONITOR SHELL (Expanded full-width macOS Window Chrome)
             ========================================================================= */
          <div className="w-full h-full flex-1 min-h-0 rounded-2xl overflow-hidden border border-[#F1C5C9]/22 bg-[#16040b] shadow-[0_25px_70px_rgba(10,1,5,0.92)] relative flex flex-col">
            {/* macOS Chrome Header Bar */}
            <div className="px-4 py-2 bg-[#2b0915] border-b border-[#F1C5C9]/14 flex items-center justify-between text-xs font-mono text-[#F1C5C9]/75 shrink-0 z-20">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-6 h-6 -m-1.5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                    aria-label="Close Preview"
                    title="Close Preview"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] border border-red-400/40" />
                  </button>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] border border-amber-400/40" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] border border-green-400/40" />
                </div>
                <span className="text-white font-bold tracking-tight uppercase truncate max-w-[180px] sm:max-w-xs text-xs">
                  {project.client}
                </span>
                <span className="text-zinc-600 hidden sm:inline">•</span>
                <span className="text-zinc-400 text-[10px] hidden sm:inline">
                  {project.category}
                </span>
              </div>

              {/* Minimal Address Bar */}
              <div className="hidden md:flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono text-zinc-400 max-w-sm truncate">
                <Lock className="w-3 h-3 text-zinc-400 shrink-0" />
                <span className="truncate">
                  {project.liveUrl.startsWith("/")
                    ? `https://desimuchads.in${project.liveUrl}`
                    : project.liveUrl.replace("https://", "")}
                </span>
                <span className="ml-auto text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold shrink-0">
                  LIVE
                </span>
              </div>

              {/* Top Right Metric Badge */}
              <div className="flex items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 font-metric text-[10px] font-black">
                  {project.heroStat}
                </span>
              </div>
            </div>

            {/* Desktop Viewport Body (Flex-1 fills entire remaining height!) */}
            <div className="relative flex-1 w-full h-full min-h-0 overflow-hidden bg-black flex items-center justify-center">
              {/* 1. VIDEO REEL MODE */}
              {showingStudioReel && renderReelPlayer(false)}

              {/* 2. VISUAL SHOWCASE (Artwork / Posters) */}
              {!showingStudioReel && assetType === "visual_showcase" && (
                <div className="relative w-full h-full overflow-y-auto overscroll-contain bg-[#16040b] flex flex-col items-center">
                  <ProjectViewportMediaSkeleton
                    variant="artwork"
                    deviceMode="desktop"
                    visible={showMediaSkeleton}
                    label={`Loading ${project.client} master artwork`}
                  />
                  <div className="w-full flex-1 flex items-center justify-center p-3 sm:p-6">
                    <img
                      ref={handleImageRef}
                      src={project.liveUrl}
                      alt={`${project.client} High-Resolution Master Artwork`}
                      onLoad={markMediaReady}
                      onError={markMediaReady}
                      className={`transition-all duration-500 rounded-lg shadow-2xl ${
                        showMediaSkeleton ? "opacity-0" : "opacity-100"
                      } ${
                        zoomLevel === "fit"
                          ? "max-w-full max-h-[70vh] object-contain"
                          : "w-auto max-w-none object-cover"
                      }`}
                      loading="eager"
                    />
                  </div>
                </div>
              )}

              {/* 3. CANVA DECK SHOWCASE */}
              {!showingStudioReel && assetType === "canva_deck" && (
                <div className="relative w-full h-full flex flex-col items-center justify-between bg-[#16040b] p-4 sm:p-6 overflow-hidden">
                  <ProjectViewportMediaSkeleton
                    variant="deck"
                    deviceMode="desktop"
                    visible={showMediaSkeleton}
                    label={`Loading ${project.client} slide deck`}
                  />
                  <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-black">
                    <img
                      ref={handleImageRef}
                      src={project.thumbnail}
                      alt={`${project.client} Slide Deck Preview`}
                      onLoad={markMediaReady}
                      onError={markMediaReady}
                      className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
                        showMediaSkeleton ? "opacity-0" : "opacity-100"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

                    <div className="absolute bottom-6 inset-x-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 font-mono text-xs font-bold uppercase mb-2">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Enterprise Pitch Architecture</span>
                        </div>
                        <h4 className="font-display font-black text-xl sm:text-2xl text-white uppercase">
                          {project.client}
                        </h4>
                      </div>

                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sound.playChime()}
                        className="px-6 py-3.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-display text-xs font-black tracking-wider uppercase transition-all shadow-xl hover:scale-105 active:scale-95 flex items-center gap-2 shrink-0"
                      >
                        <span>Launch Interactive Slides</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. LIVE INTERACTIVE WEB PLATFORM & DEMO STOREFRONT (Internal Next.js & External Production Apps) */}
              {!showingStudioReel &&
                (assetType === "internal_app" || assetType === "external_app") &&
                (project.iframeBlocked ? (
                  <div className="relative w-full h-full bg-[#16040b] overflow-y-auto overscroll-contain">
                    <ProjectViewportMediaSkeleton
                      variant="storefront"
                      deviceMode="desktop"
                      visible={showMediaSkeleton}
                      label={`Loading ${project.client} website preview`}
                    />
                    <img
                      ref={handleImageRef}
                      src={project.fullImage || project.thumbnail}
                      alt={`${project.client} Full Website Preview`}
                      onLoad={markMediaReady}
                      onError={markMediaReady}
                      className={`w-full h-auto block transition-opacity duration-300 ${
                        showMediaSkeleton ? "opacity-0" : "opacity-100"
                      }`}
                    />
                    <div className="sticky bottom-4 inset-x-0 flex justify-center px-4 pointer-events-none">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sound.playChime()}
                        className="pointer-events-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black/85 hover:bg-white text-white hover:text-black border border-white/25 backdrop-blur-md font-display font-bold text-xs uppercase tracking-wider shadow-[0_12px_36px_rgba(0,0,0,0.75)] transition-all"
                      >
                        <span>Open Interactive Live Site</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full h-full bg-[#16040b]">
                    <ProjectViewportMediaSkeleton
                      variant="storefront"
                      deviceMode="desktop"
                      visible={showMediaSkeleton}
                      label={`Loading ${project.client} live storefront`}
                    />
                    <iframe
                      key={`${project.id}-${iframeKey}-desktop`}
                      src={project.liveUrl}
                      onLoad={markMediaReady}
                      onError={markMediaReady}
                      className={`w-full h-full border-0 transition-opacity duration-300 ${
                        showMediaSkeleton ? "opacity-0" : "opacity-100"
                      }`}
                      title={`${project.client} Live Showcase`}
                      allow="accelerometer; gyroscope; autoplay; fullscreen; clipboard-write"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-top-navigation allow-top-navigation-by-user-activation"
                      loading="eager"
                    />
                  </div>
                ))}
            </div>
          </div>
        ) : (
          /* =========================================================================
             MOBILE VIEW (Optimized for both real phones & simulated iPhone 16 Pro)
             ========================================================================= */
          <div
            className={`relative flex flex-col overflow-hidden ${
              isRealMobile
                ? "w-full h-full flex-1 rounded-none border-0 bg-black"
                : "w-[360px] sm:w-[380px] h-full max-h-[648px] rounded-[48px] border-[10px] border-[#380e1d] shadow-[0_25px_80px_rgba(10,1,5,0.96)] bg-[#16040b] ring-1 ring-[#F1C5C9]/28"
            }`}
          >
            {/* Dynamic Island / Status Bar (Only in desktop simulated iPhone view) */}
            {!isRealMobile && (
              <div className="absolute top-0 inset-x-0 h-8 px-6 flex items-center justify-between text-[11px] font-mono text-white/90 z-30 pointer-events-none bg-gradient-to-b from-black/80 to-transparent">
                <span className="font-bold tracking-tight">9:41</span>
                <div className="w-24 h-4 bg-black rounded-full border border-white/15 flex items-center justify-between px-2 shadow">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                  <span className="w-2 h-2 rounded-full bg-[#D4AF37]/80" />
                </div>
                <div className="flex items-center gap-1.5 text-[10px]">
                  <span>5G</span>
                  <div className="w-4 h-2 rounded-xs border border-white/60 p-0.5 flex items-center">
                    <div className="w-full h-full bg-white rounded-xs" />
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Viewport Body */}
            <div
              className={`relative flex-1 w-full h-full min-h-0 bg-black flex flex-col overflow-hidden ${
                !isRealMobile ? "pt-8 pb-2" : ""
              }`}
            >
              {/* Internal Demo Storefront & External Production Platform in Mobile */}
              {!showingStudioReel &&
                (assetType === "internal_app" || assetType === "external_app") &&
                (project.iframeBlocked ? (
                  <div className="relative flex-1 w-full h-full bg-[#16040b] overflow-y-auto overscroll-contain scrollbar-none">
                    <ProjectViewportMediaSkeleton
                      variant="storefront"
                      deviceMode="mobile"
                      visible={showMediaSkeleton}
                      label={`Loading ${project.client} mobile preview`}
                    />
                    <img
                      ref={handleImageRef}
                      src={project.fullImage || project.thumbnail}
                      alt={`${project.client} Mobile Preview`}
                      onLoad={markMediaReady}
                      onError={markMediaReady}
                      className={`w-full h-auto block transition-opacity duration-300 ${
                        showMediaSkeleton ? "opacity-0" : "opacity-100"
                      }`}
                    />
                    <div className="sticky bottom-3 inset-x-0 flex justify-center px-3 pointer-events-none">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sound.playChime()}
                        className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/85 hover:bg-white text-white hover:text-black border border-white/25 backdrop-blur-md font-display font-bold text-[11px] uppercase tracking-wider shadow-xl transition-all"
                      >
                        <span>Open Live Site</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="relative flex-1 w-full h-full bg-[#16040b]">
                    <ProjectViewportMediaSkeleton
                      variant="storefront"
                      deviceMode="mobile"
                      visible={showMediaSkeleton}
                      label={`Loading ${project.client} mobile storefront`}
                    />
                    <iframe
                      key={`${project.id}-${iframeKey}-mobile`}
                      src={project.liveUrl}
                      onLoad={markMediaReady}
                      onError={markMediaReady}
                      className={`w-full h-full border-0 transition-opacity duration-300 ${
                        showMediaSkeleton ? "opacity-0" : "opacity-100"
                      }`}
                      title={`${project.client} Mobile Showcase`}
                      allow="accelerometer; gyroscope; autoplay; fullscreen; clipboard-write"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-top-navigation allow-top-navigation-by-user-activation"
                      loading="eager"
                    />
                  </div>
                ))}

              {/* Video Reel in Mobile */}
              {showingStudioReel && renderReelPlayer(true)}

              {/* Visual Showcase in Mobile */}
              {!showingStudioReel && assetType === "visual_showcase" && (
                <div className="relative flex-1 w-full h-full overflow-y-auto overscroll-contain bg-[#16040b] p-2 scrollbar-none flex flex-col items-center justify-center">
                  <ProjectViewportMediaSkeleton
                    variant="artwork"
                    deviceMode="mobile"
                    visible={showMediaSkeleton}
                    label={`Loading ${project.client} mobile visual showcase`}
                  />
                  <img
                    ref={handleImageRef}
                    src={project.liveUrl}
                    alt={`${project.client} Mobile Visual Showcase`}
                    onLoad={markMediaReady}
                    onError={markMediaReady}
                    className={`w-full h-auto object-contain rounded-lg shadow transition-opacity duration-300 ${
                      showMediaSkeleton ? "opacity-0" : "opacity-100"
                    }`}
                    loading="eager"
                  />
                </div>
              )}

              {/* Canva Deck in Mobile */}
              {!showingStudioReel && assetType === "canva_deck" && (
                <div className="relative flex-1 w-full h-full flex flex-col justify-between p-3 bg-[#16040b]">
                  <ProjectViewportMediaSkeleton
                    variant="deck"
                    deviceMode="mobile"
                    visible={showMediaSkeleton}
                    label={`Loading ${project.client} mobile slide deck`}
                  />
                  <div className="relative flex-1 w-full rounded-xl overflow-hidden border border-white/10 bg-black">
                    <img
                      ref={handleImageRef}
                      src={project.thumbnail}
                      alt={`${project.client} Canva Presentation`}
                      onLoad={markMediaReady}
                      onError={markMediaReady}
                      className={`w-full h-full object-cover transition-opacity duration-300 ${
                        showMediaSkeleton ? "opacity-0" : "opacity-100"
                      }`}
                    />
                  </div>
                  <div className="mt-2 text-center">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider block shadow"
                    >
                      Open Slides ↗
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Simulated iPhone Home Indicator Bar */}
            {!isRealMobile && (
              <div className="w-32 h-1 bg-white/40 rounded-full mx-auto my-1.5 shrink-0" />
            )}
            {isRealMobile && (
              <div className="h-[env(safe-area-inset-bottom,0px)] w-full shrink-0 bg-black" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

