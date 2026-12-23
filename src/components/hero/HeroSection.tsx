"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";
import { BreydaqsButton } from "../common/BreydaqsButton";
import { CornerSnowDrift, LogoSnowOverlay, WordSnowGlyph } from "../common/SnowDeposit";
import { AGENCY_PROJECTS, ProjectItem } from "@/data/projectsData";

interface HeroSectionProps {
  onOpenKundli: () => void;
  onSelectProject?: (project: ProjectItem) => void;
  heroReady?: boolean;
}

const TECH_LETTERS = ["T", "E", "C", "H"];
const CIPHER_GLYPHS = "01<>/{}_;#=";

const STACK_FRAME_STYLES = [
  { rot: -6, accent: "border-[#D4AF37]/55 bg-[#2d0a16]" },
  { rot: 8, accent: "border-[#C8E61C]/55 bg-[#260913]" },
  { rot: -3, accent: "border-[#F1C5C9]/50 bg-[#350d1b]" },
  { rot: 10, accent: "border-[#F3E5AB]/40 bg-[#2a0914]" },
  { rot: 2, accent: "border-[#D4AF37]/45 bg-[#240711]" },
];

/**
 * Elastic Spring-Damper Physics (`ressort()` engine)
 * Gives pointer-velocity trail + rubber-band drag/fling physics for stacked project cards
 * and the interactive KA Bengaluru starburst badge.
 */
function useSpringDrag(
  getLayerRefs: () => (HTMLElement | null)[],
  {
    libre = 155,
    stiffness = 245,
    damping = 14,
    stretchFactor = 1 / 2400,
    allowVerticalScrollOnTouch = false,
    onReleaseSnap,
  }: {
    libre?: number;
    stiffness?: number;
    damping?: number;
    stretchFactor?: number;
    allowVerticalScrollOnTouch?: boolean;
    onReleaseSnap?: () => void;
  } = {}
) {
  const [isGrabbing, setIsGrabbing] = useState(false);
  const movedRef = useRef(false);
  const stateRef = useRef({
    gx: 0,
    gy: 0,
    prise: null as {
      id: number;
      pointerType: string;
      x0: number;
      y0: number;
      sx: number;
      sy: number;
      captured: boolean;
      moved: boolean;
    } | null,
    layers: [] as { f: number; x: number; y: number; vx: number; vy: number }[],
    raf: 0,
    t0: 0,
  });

  const elastic = useCallback(
    (v: number) =>
      Math.abs(v) <= libre
        ? v
        : Math.sign(v) * (libre + (Math.abs(v) - libre) * 0.3),
    [libre]
  );

  const ensureLayers = useCallback((count: number) => {
    const st = stateRef.current;
    if (st.layers.length !== count) {
      st.layers = Array.from({ length: count }, (_, idx) => ({
        f: count > 1 ? 1 - idx / count : 1,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
      }));
    }
  }, []);

  const kick = useCallback(() => {
    const st = stateRef.current;
    if (st.raf) return;

    const tick = (now: number) => {
      const els = getLayerRefs();
      ensureLayers(els.length);

      const dt = st.t0
        ? Math.min(0.034, Math.max(0.004, (now - st.t0) / 1000))
        : 0.016;
      st.t0 = now;
      let active = false;

      st.layers.forEach((c, idx) => {
        const el = els[idx];
        const tx = elastic(st.gx) * c.f;
        const ty = elastic(st.gy) * c.f;

        if (st.prise) {
          const ax = tx - c.x;
          const ay = ty - c.y;
          c.vx = ax / dt;
          c.vy = ay / dt;
          c.x = tx;
          c.y = ty;
          if (Math.abs(ax) + Math.abs(ay) > 0.04) active = true;
        } else {
          const h = dt / 4;
          for (let sub = 0; sub < 4; sub++) {
            c.vx += (stiffness * (tx - c.x) - damping * c.vx) * h;
            c.vy += (stiffness * (ty - c.y) - damping * c.vy) * h;
            c.x += c.vx * h;
            c.y += c.vy * h;
          }
          if (
            Math.abs(c.x - tx) < 0.4 &&
            Math.abs(c.y - ty) < 0.4 &&
            Math.hypot(c.vx, c.vy) < 8
          ) {
            c.x = tx;
            c.y = ty;
            c.vx = 0;
            c.vy = 0;
          } else {
            active = true;
          }
        }

        if (el) {
          const hasDelta = Math.abs(c.x) + Math.abs(c.y) > 0.05;
          el.style.translate = hasDelta
            ? `${c.x.toFixed(1)}px ${c.y.toFixed(1)}px`
            : "";
          if (idx === 0 && stretchFactor > 0) {
            el.style.scale = hasDelta
              ? `${(1 + Math.min(0.06, Math.abs(c.x) * stretchFactor)).toFixed(3)} ${(1 + Math.min(0.06, Math.abs(c.y) * stretchFactor)).toFixed(3)}`
              : "";
          }
        }
      });

      if (active) {
        st.raf = requestAnimationFrame(tick);
      } else {
        st.raf = 0;
        st.t0 = 0;
      }
    };

    st.raf = requestAnimationFrame(tick);
  }, [damping, elastic, ensureLayers, getLayerRefs, stiffness, stretchFactor]);

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const st = stateRef.current;
    if (st.prise) return;
    const deferCapture = allowVerticalScrollOnTouch && e.pointerType === "touch";
    if (!deferCapture) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    movedRef.current = false;
    st.prise = {
      id: e.pointerId,
      pointerType: e.pointerType,
      x0: e.clientX - st.gx,
      y0: e.clientY - st.gy,
      sx: e.clientX,
      sy: e.clientY,
      captured: !deferCapture,
      moved: false,
    };
    if (!deferCapture) {
      setIsGrabbing(true);
      sound.playPluck(155);
      haptics.selection();
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const st = stateRef.current;
    if (!st.prise || st.prise.id !== e.pointerId) return;

    if (!st.prise.captured) {
      const adx = Math.abs(e.clientX - st.prise.sx);
      const ady = Math.abs(e.clientY - st.prise.sy);
      if (adx < 6 && ady < 6) return;
      // Preserve smooth native vertical page scrolling when a mobile thumb swipes vertically
      if (ady > adx + 3) {
        st.prise = null;
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      st.prise.captured = true;
      setIsGrabbing(true);
      sound.playPluck(155);
      haptics.selection();
    }

    const dx = e.clientX - st.prise.x0;
    const dy = e.clientY - st.prise.y0;
    if (!st.prise.moved && Math.hypot(dx - st.gx, dy - st.gy) > 5) {
      st.prise.moved = true;
      movedRef.current = true;
    }
    st.gx = dx;
    st.gy = dy;
    kick();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const st = stateRef.current;
    if (!st.prise || st.prise.id !== e.pointerId) return;
    const hadMoved = st.prise.moved;
    st.prise = null;
    setIsGrabbing(false);
    st.gx = 0;
    st.gy = 0;
    const tete = st.layers[0];
    if (hadMoved && tete) {
      const m = Math.min(1, 2600 / (Math.hypot(tete.vx, tete.vy) || 1));
      st.layers.forEach((c) => {
        c.vx *= m;
        c.vy *= m;
      });
      sound.playChime();
      onReleaseSnap?.();
    }
    kick();
  };

  useEffect(() => {
    const st = stateRef.current;
    return () => {
      if (st.raf) cancelAnimationFrame(st.raf);
    };
  }, []);

  return {
    isGrabbing,
    movedRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}

/**
 * Interactive 6-Layer Moustache Drop Stack holding ALL portfolio projects directly behind the emblem.
 * - Hover/drag fans out the stacked project thumbnails behind the Moustache Logo card
 * - Click front Moustache card or Prev/Next controls to cycle through all 32 projects behind the deck
 * - Tap "Peek" / behind card to open that project's live showcase
 */
function MoustacheDropStack({
  heroReady,
  sizeClassName,
  projectOffset,
  onCycleProject,
  onInspectProject,
}: {
  heroReady: boolean;
  sizeClassName: string;
  projectOffset: number;
  onCycleProject: (delta: number) => void;
  onInspectProject: (project: ProjectItem) => void;
}) {
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [isFanned, setIsFanned] = useState(false);

  const total = AGENCY_PROJECTS.length;
  // 5 visible project cards stacked behind front Moustache card (k=5 deepest -> k=1 closest behind)
  const behindProjects = [5, 4, 3, 2, 1].map((k, idx) => ({
    k,
    project: AGENCY_PROJECTS[(projectOffset + (k - 1)) % total],
    frame: STACK_FRAME_STYLES[idx],
  }));

  const drag = useSpringDrag(
    useCallback(() => layerRefs.current, []),
    {
      libre: 155,
      stiffness: 240,
      damping: 14,
      allowVerticalScrollOnTouch: true,
      onReleaseSnap: () => {
        onCycleProject(1);
      },
    }
  );

  return (
    <div
      onMouseEnter={() => setIsFanned(true)}
      onMouseLeave={() => setIsFanned(false)}
      className={`relative z-20 select-none ${sizeClassName}`}
    >
      {/* Delicate Architectural Crescent Halo behind Moustache Deck (echos Preloader DNA) */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[16%] w-[132%] h-[132%] text-[#D4AF37] transition-all duration-700 ease-out ${
          heroReady ? "opacity-55 scale-100" : "opacity-0 scale-75"
        } ${isFanned || drag.isGrabbing ? "rotate-12 opacity-80 scale-105" : "rotate-0"}`}
      >
        <path
          d="M 28 110 A 82 82 0 0 1 110 28"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="2 4"
        />
        <path
          d="M 192 110 A 82 82 0 0 1 110 192"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="2 4"
        />
        <circle cx="110" cy="24" r="2.4" fill="#C8E61C" opacity="0.95" />
        <circle cx="110" cy="196" r="2.2" fill="#F1C5C9" opacity="0.9" />
      </svg>
      {/* 5 Stacked Real Portfolio Project Cards Directly Behind Moustache Emblem */}
      {behindProjects.map(({ k, project, frame }, layerIdx) => {
        const fanAngle = isFanned || drag.isGrabbing ? frame.rot * 1.45 : frame.rot * 0.55;
        const fanX = (isFanned || drag.isGrabbing ? (k % 2 === 0 ? 1 : -1) * k * 4.2 : k * 2.2);
        const fanY = (isFanned || drag.isGrabbing ? k * 3.4 : k * 2.0);
        return (
          <div
            key={`${project.id}-${k}`}
            ref={(el) => {
              layerRefs.current[layerIdx + 1] = el;
            }}
            style={
              {
                "--k": k,
                left: `${fanX}%`,
                top: `${fanY}%`,
              } as React.CSSProperties
            }
            className={`absolute inset-0 transition-all duration-300 ${heroReady ? "dm-mj-drop-card" : "opacity-0"
              }`}
          >
            <button
              type="button"
              onClick={() => onInspectProject(project)}
              title={`Inspect ${project.client}`}
              style={{ transform: `rotate(${fanAngle}deg)` }}
              className={`w-full h-full rounded-2xl overflow-hidden shadow-lg relative transition-transform duration-300 cursor-pointer block ${frame.accent}`}
            >
              <img
                src={project.thumbnail}
                alt={project.client}
                loading="eager"
                decoding="async"
                draggable={false}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied) return;
                  img.dataset.fallbackApplied = "1";
                  img.src = "/projects/north-6-hero.jpg";
                }}
                className="w-full h-full object-cover opacity-85 hover:opacity-100 transition-opacity"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
            </button>
          </div>
        );
      })}

      {/* Front Interactive Moustache Emblem Card (k=0) */}
      <div
        ref={(el) => {
          layerRefs.current[0] = el;
        }}
        style={{ "--k": 0 } as React.CSSProperties}
        className={`absolute inset-0 ${heroReady ? "dm-mj-drop-card" : "opacity-0"}`}
      >
        <div
          {...drag.handlers}
          onClick={() => {
            if (!drag.movedRef.current) {
              sound.playPluck(190);
              haptics.selection();
              onCycleProject(1);
            }
          }}
          className={`w-full h-full rounded-2xl rotate-[4deg] bg-gradient-to-br from-[#5E1A2E]/95 via-[#350d1a]/96 to-[#21060f]/98 border border-[#F1C5C9]/38 ring-1 ring-inset ring-[#F1C5C9]/18 shadow-[0_28px_72px_rgba(18,3,9,0.92),0_0_38px_rgba(94,26,46,0.45)] overflow-hidden relative flex flex-col items-center justify-center p-3 sm:p-4 touch-pan-y transition-all duration-300 group/front ${drag.isGrabbing
            ? "cursor-grabbing ring-2 ring-[#C8E61C]/80 border-[#C8E61C]/85"
            : "cursor-grab hover:border-[#C8E61C]/70 hover:shadow-[0_32px_80px_rgba(18,3,9,0.95),0_0_44px_rgba(200,230,28,0.20)]"
            }`}
          title="Drag to reveal stacked projects · Click to cycle through all projects behind emblem"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_22%,rgba(241,197,201,0.22)_0%,rgba(94,26,46,0.28)_40%,rgba(28,6,14,0.90)_84%)] pointer-events-none" />
          <div className="absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#F1C5C9]/70 to-transparent pointer-events-none" />

          <img
            src="/desi-muchads-cropped-logo@2x.png"
            alt="Desi Muchads Official Handlebar Moustache Logo"
            draggable={false}
            className="relative z-10 w-[78%] h-auto object-contain filter drop-shadow-[0_8px_22px_rgba(0,0,0,0.8)] drop-shadow-[0_0_16px_rgba(243,229,171,0.34)] group-hover/front:scale-105 transition-transform duration-300"
          />
          {/* Exact silhouette snow clinging strictly to right windward curve of the moustache */}
          <LogoSnowOverlay
            logoSrc="/desi-muchads-cropped-logo@2x.png"
            side="right"
            className="inset-[11%]"
          />
          {/* Single-side curved snowdrift tucked flush inside card's top-right rounded corner */}
          <CornerSnowDrift
            side="right"
            interactive
            className="w-[46%] h-7 sm:h-9 opacity-92"
          />
        </div>
      </div>
    </div>
  );
}

export function HeroSection({
  onOpenKundli,
  onSelectProject,
  heroReady = true,
}: HeroSectionProps) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const starRef = useRef<HTMLButtonElement | null>(null);

  const [projectOffset, setProjectOffset] = useState(0);
  const [starRotation, setStarRotation] = useState(0);

  // Code-cipher decode state on "TECH"
  const [techGlyphs, setTechGlyphs] = useState<string[]>(TECH_LETTERS);
  const [techCodeFlags, setTechCodeFlags] = useState<boolean[]>([false, false, false, false]);
  const [techCursorIdx, setTechCursorIdx] = useState<number>(-1);
  const isDecodingRef = useRef(false);
  const lastDecodeAtRef = useRef(0);

  const totalProjects = AGENCY_PROJECTS.length;

  const cycleProject = useCallback(
    (delta: number) => {
      setProjectOffset((prev) => (prev + delta + totalProjects) % totalProjects);
    },
    [totalProjects]
  );

  const handleInspectProject = useCallback(
    (proj: ProjectItem) => {
      sound.playChime();
      haptics.medium();
      if (onSelectProject) {
        onSelectProject(proj);
      } else {
        router.push(`/work/${proj.slug}`);
      }
    },
    [onSelectProject, router]
  );

  const triggerTechDecode = useCallback(() => {
    const now = performance.now();
    if (isDecodingRef.current || now < lastDecodeAtRef.current) return;
    isDecodingRef.current = true;
    lastDecodeAtRef.current = now + 5000;
    sound.playPluck(210);
    haptics.light();

    let start = 0;
    const frame = (t: number) => {
      start ||= t;
      const dt = t - start;
      let activeIdx = -1;
      const nextChars = [...TECH_LETTERS];
      const nextFlags = [false, false, false, false];

      TECH_LETTERS.forEach((orig, i) => {
        if (dt < 200 + i * 140) {
          if (activeIdx < 0) activeIdx = i;
          nextFlags[i] = true;
          nextChars[i] =
            CIPHER_GLYPHS[Math.floor((dt / 45 + i * 3) % CIPHER_GLYPHS.length)];
        } else {
          nextChars[i] = orig;
        }
      });

      setTechGlyphs(nextChars);
      setTechCodeFlags(nextFlags);
      setTechCursorIdx(activeIdx < 0 ? TECH_LETTERS.length - 1 : activeIdx);

      if (activeIdx >= 0) {
        requestAnimationFrame(frame);
      } else {
        setTimeout(() => {
          setTechCursorIdx(-1);
          isDecodingRef.current = false;
        }, 700);
      }
    };
    requestAnimationFrame(frame);
  }, []);

  // Elastic spring-drag for the Interactive Bengaluru KA Starburst
  const starDrag = useSpringDrag(
    useCallback(() => [starRef.current], []),
    {
      libre: 110,
      stiffness: 280,
      damping: 12,
      stretchFactor: 0,
    }
  );

  // Subtle 3D perspective tilt on desktop pointermove
  useEffect(() => {
    const isDesktopPointer =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!isDesktopPointer) return;

    const handleMove = (e: PointerEvent) => {
      if (!headlineRef.current) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      headlineRef.current.style.transform = `perspective(1600px) rotateX(${(-ny * 4.5).toFixed(2)}deg) rotateY(${(nx * 5.5).toFixed(2)}deg)`;
    };

    const handleLeave = () => {
      if (headlineRef.current) {
        headlineRef.current.style.transform = "perspective(1600px) rotateX(0deg) rotateY(0deg)";
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-[calc(100svh-3.5rem)] lg:min-h-[92svh] pt-16 xs:pt-20 sm:pt-32 lg:pt-36 pb-14 sm:pb-18 flex flex-col items-center justify-center overflow-hidden bg-transparent text-[#e8e8e3] font-display scroll-mt-24"
    >
      {/* Soft Center Burgundy Readability Vignette (keeps velvet + golden filigree vivid while making typography razor sharp) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_68%_56%_at_50%_48%,rgba(22,4,11,0.72)_0%,rgba(36,7,17,0.38)_54%,transparent_84%)]"
      />

      {/* Architectural Poster Corner Brackets */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-3 sm:inset-x-8 lg:inset-x-12 top-20 sm:top-24 bottom-8 sm:bottom-10 transition-opacity duration-1000 ${
          heroReady ? "opacity-65" : "opacity-0"
        }`}
      >
        {(
          [
            "top-0 left-0",
            "top-0 right-0 -scale-x-100",
            "bottom-0 left-0 -scale-y-100",
            "bottom-0 right-0 scale-x-[-1] scale-y-[-1]",
          ] as const
        ).map((pos, idx) => (
          <svg
            key={idx}
            viewBox="0 0 72 72"
            fill="none"
            className={`absolute ${pos} w-9 h-9 sm:w-14 sm:h-14 text-[#D4AF37]`}
          >
            <path d="M 1 32 L 1 1 L 32 1" stroke="currentColor" strokeWidth="1" opacity="0.62" />
            <path d="M 7 22 L 7 7 L 22 7" stroke="#F1C5C9" strokeWidth="0.65" strokeDasharray="2 3" opacity="0.55" />
            <circle cx="7" cy="7" r="1.6" fill="#C8E61C" opacity="0.92" />
          </svg>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full flex flex-col items-center text-center">
        {/* Horizontal Neo-Indian Torana Crown Filigree Accent */}
        <svg
          viewBox="0 0 420 26"
          fill="none"
          aria-hidden="true"
          className={`w-48 xs:w-56 sm:w-72 md:w-80 h-auto mb-2.5 sm:mb-4 text-[#D4AF37] transition-all duration-700 ${
            heroReady ? "opacity-85 scale-x-100" : "opacity-0 scale-x-50"
          }`}
        >
          <path d="M 10 15 Q 115 15 190 7" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 3" opacity="0.6" />
          <path d="M 410 15 Q 305 15 230 7" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 3" opacity="0.6" />
          <path d="M 168 15 C 185 4, 198 4, 210 14 C 222 4, 235 4, 252 15" stroke="currentColor" strokeWidth="1.05" opacity="0.85" />
          <circle cx="210" cy="5" r="2.3" fill="#C8E61C" opacity="0.98" />
          <circle cx="194" cy="14" r="1.3" fill="#F1C5C9" opacity="0.88" />
          <circle cx="226" cy="14" r="1.3" fill="#F1C5C9" opacity="0.88" />
        </svg>

        {/* Main Bitwip-Style Kinetic Lockup */}
        <h1
          ref={headlineRef}
          className={`w-full flex flex-col items-center justify-center select-none transition-transform duration-300 ease-out ${heroReady ? "dm-mj-title-expand" : "opacity-0 scale-50"
            }`}
          style={{ "--dm-s0": "0.44" } as React.CSSProperties}
        >
          <span className="sr-only">
            Desi Muchads Bengaluru KA, where tech meets creativity
          </span>

          {/* Eyebrow Lead */}
          <span
            aria-hidden="true"
            className={`font-sans font-medium text-xs xs:text-sm sm:text-xl md:text-2xl tracking-[-0.01em] text-[#F1C5C9] mb-3.5 sm:mb-7 ${heroReady ? "dm-mj-lead-reveal" : "opacity-0"
              }`}
          >
            The creative &amp; growth agency where
          </span>

          {/* Line 1 (Desktop: TECH [Moustache & Projects Stack] MEETS) */}
          <span
            aria-hidden="true"
            className="flex items-center justify-center gap-2.5 xs:gap-4 lg:gap-7 font-display font-black uppercase text-[clamp(1.95rem,9.8vw,4.25rem)] lg:text-[clamp(4.8rem,9.2vw,8.4rem)] leading-[0.84] tracking-[-0.03em] text-white whitespace-nowrap"
          >
            {/* Left Word: TECH (shape-conforming snow on top-left shoulder only) */}
            <span
              onMouseEnter={triggerTechDecode}
              onClick={triggerTechDecode}
              style={{ "--dm-rap": "0.52em" } as React.CSSProperties}
              className={`relative inline-flex items-baseline cursor-pointer ${heroReady ? "dm-mj-part-left" : ""
                }`}
              title="Hover to decode"
            >
              {techGlyphs.map((glyph, i) => (
                <span
                  key={i}
                  className={`dm-mj-glyph relative inline-block min-w-[0.58ch] text-center transition-colors ${techCodeFlags[i] ? "is-code" : ""
                    } ${techCursorIdx === i ? "is-cursor" : ""}`}
                >
                  {glyph}
                  {i >= techGlyphs.length - 1 && (
                    <WordSnowGlyph
                      text={glyph}
                      side="right"
                      className="opacity-95"
                    />
                  )}
                </span>
              ))}
            </span>

            {/* Desktop Center Moustache + Behind Projects Drop Stack */}
            <MoustacheDropStack
              heroReady={heroReady}
              projectOffset={projectOffset}
              onCycleProject={cycleProject}
              onInspectProject={handleInspectProject}
              sizeClassName="hidden lg:inline-flex items-center justify-center w-[1.16em] h-[0.96em] mx-1"
            />

            {/* Right Word: MEETS (shape-conforming snow on top-right shoulder only) */}
            <span
              style={{ "--dm-rap": "0.52em" } as React.CSSProperties}
              className={`relative inline-block ${heroReady ? "dm-mj-part-right" : ""}`}
            >
              <span className="inline-block bg-gradient-to-b from-white via-[#FFF2F3] to-[#F1C5C9] bg-clip-text text-transparent drop-shadow-[0_6px_24px_rgba(24,4,11,0.55)]">
                MEETS
              </span>
              <WordSnowGlyph
                text="MEETS"
                side="right"
              />
            </span>
          </span>

          {/* Line 2: CREATIVITY + Clean Burgundy KA on Interactive Chartreuse Star */}
          <span className="mt-1.5 sm:mt-4 inline-flex items-center justify-center font-expressive font-black uppercase text-[clamp(1.75rem,8.8vw,3.9rem)] lg:text-[clamp(4.5rem,8.6vw,7.8rem)] leading-[0.88] tracking-[-0.02em] text-white whitespace-nowrap">
            <span className="relative inline-block">
              <span
                aria-hidden="true"
                className="bg-gradient-to-b from-white via-[#FFF2F3] to-[#F1C5C9] bg-clip-text text-transparent drop-shadow-[0_8px_28px_rgba(24,4,11,0.55)]"
              >
                CREATIVITY
              </span>
              <WordSnowGlyph
                text="CREATIVITY"
                side="right"
              />
            </span>

            <span className="relative inline-flex items-center justify-center ml-1.5 sm:ml-4">
              <button
                ref={starRef}
                type="button"
                {...starDrag.handlers}
                onMouseEnter={() => setStarRotation((r) => r + 36)}
                onClick={(e) => {
                  if (!starDrag.movedRef.current) {
                    sound.playChime();
                    haptics.medium();
                    setStarRotation((r) => r + 144);
                    const rect = e.currentTarget.getBoundingClientRect();
                    confetti({
                      particleCount: 16,
                      spread: 55,
                      origin: {
                        x: (rect.left + rect.width / 2) / window.innerWidth,
                        y: (rect.top + rect.height / 2) / window.innerHeight,
                      },
                      colors: ["#C8E61C", "#F1C5C9", "#F3E5AB", "#5E1A2E"],
                      scalar: 0.72,
                    });
                  }
                }}
                aria-label="KA Bengaluru — Drag or click star"
                className={`relative inline-flex items-center justify-center touch-none select-none focus:outline-none ${heroReady ? "dm-hh-etoile-pop" : "opacity-0"
                  } ${starDrag.isGrabbing ? "cursor-grabbing scale-110" : "cursor-grab hover:scale-110"} transition-transform duration-300`}
              >
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  style={{ transform: `rotate(${starRotation}deg)` }}
                  className="w-[0.60em] h-[0.60em] sm:w-[0.48em] sm:h-[0.48em] lg:w-[0.46em] lg:h-[0.46em] text-[#C8E61C] fill-current drop-shadow-[0_0_20px_rgba(200,230,28,0.45)] transition-transform duration-500 ease-out"
                >
                  <polygon points="50,2 60,28 84,14 72,40 98,50 72,60 84,86 60,72 50,98 40,72 16,86 28,60 2,50 28,40 16,14 40,28" />
                </svg>

                {/* Crisp Deep Burgundy "KA" Typography on Chartreuse Star (13:1+ contrast) */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center font-display font-black text-[#240711] text-[9.5px] sm:text-[14px] lg:text-[18px] tracking-tight leading-none pointer-events-none select-none"
                >
                  KA
                </span>
              </button>
            </span>
          </span>
        </h1>

        {/* Mobile/Tablet Centerpiece Moustache + Projects Drop Stack (< 1024px) */}
        <MoustacheDropStack
          heroReady={heroReady}
          projectOffset={projectOffset}
          onCycleProject={cycleProject}
          onInspectProject={handleInspectProject}
          sizeClassName="lg:hidden mt-4 mb-1.5 w-[min(42vw,164px)] aspect-square"
        />

        {/* Subtitle, CTAs & Studio Proof Strip */}
        <div
          className={`mt-4 sm:mt-10 flex flex-col items-center space-y-4 sm:space-y-6 w-full max-w-2xl ${heroReady ? "dm-mj-cta-reveal" : "opacity-0"
            }`}
        >
          <p className="text-xs sm:text-sm md:text-base text-[#FFF5F6]/95 font-sans font-normal leading-relaxed max-w-md px-2 sm:px-0 drop-shadow-[0_2px_10px_rgba(14,2,7,0.92)]">
            Performance marketing, Next.js storefronts, and visual identity engineered in Bengaluru.
          </p>

          <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-4 w-full sm:w-auto touch-manipulation">
            <BreydaqsButton
              onClick={onOpenKundli}
              variant="white"
              snowSide="right"
              className="w-full sm:w-auto py-3.5 px-2.5 sm:px-7 gap-1.5 sm:gap-2.5 text-[10.5px] xs:text-[11px] sm:text-sm tracking-[0.05em] sm:tracking-[0.09em] min-h-[48px] touch-manipulation"
            >
              REQUEST AUDIT
            </BreydaqsButton>

            <BreydaqsButton
              href="#work"
              variant="dark"
              snowSide="right"
              className="w-full sm:w-auto py-3.5 px-2.5 sm:px-7 gap-1.5 sm:gap-2.5 text-[10.5px] xs:text-[11px] sm:text-sm tracking-[0.05em] sm:tracking-[0.09em] min-h-[48px] touch-manipulation"
            >
              SELECTED WORK
            </BreydaqsButton>
          </div>

          {/* Unboxed Hairline Studio Proof Strip */}
          <div className="w-full pt-4 sm:pt-5 border-t border-[#F1C5C9]/[0.22] grid grid-cols-2 sm:grid-cols-4 gap-y-3 sm:gap-y-0 sm:divide-x sm:divide-[#F1C5C9]/[0.18] text-center drop-shadow-[0_2px_10px_rgba(14,2,7,0.92)]">
            <div className="px-2">
              <div className="font-display font-bold text-sm sm:text-base text-[#C8E61C] tabular-nums tracking-tight">
                5.8X
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFF5F6]/88">
                Blended ROAS
              </div>
            </div>
            <div className="px-2">
              <div className="font-display font-bold text-sm sm:text-base text-white tabular-nums tracking-tight">
                {totalProjects}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFF5F6]/88">
                Flagships Shipped
              </div>
            </div>
            <div className="px-2">
              <div className="font-display font-bold text-sm sm:text-base text-[#F3E5AB] tabular-nums tracking-tight">
                99
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFF5F6]/88">
                PageSpeed Core
              </div>
            </div>
            <div className="px-2">
              <div className="font-display font-bold text-sm sm:text-base text-white tracking-[0.08em]">
                BLR &middot; DEL &middot; BOM
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFF5F6]/88">
                Pan-India Studio
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
