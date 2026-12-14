"use client";

import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from "react";
import * as THREE from "three";
import {
  computeDrumSlideMetrics,
  computePointerParallax3D,
  computeCoverflow3DTransform,
} from "@/lib/workCarousel3D";
import {
  getBrowserPerformanceTier,
  getAdaptiveCarouselConfig,
  PerformanceTier,
} from "@/lib/devicePerformance";

export interface CurvedSlideItem {
  id: string | number;
  title: string;
  subtitle?: string;
  badge?: string;
  image: string;
  accentHex?: string;
  alignTop?: boolean;
}

export interface WeichieCurvedCarouselHandle {
  scrollToItem: (index: number) => void;
  step: (delta: number) => void;
}

interface WeichieCurvedCarousel3DProps {
  items: CurvedSlideItem[];
  activeIndex: number;
  onActiveChange?: (index: number) => void;
  onCardClick?: (index: number) => void;
  planeWidth?: number;
  planeHeight?: number;
  borderRadius?: number;
  bendAmount?: number;
  carouselRadius?: number;
  carouselTiltDeg?: number;
  autoRotateSpeed?: number;
  autoRotatePaused?: boolean;
  heightClassName?: string;
  ariaLabel?: string;
  showCaptionOnCard?: boolean;
}

const SLOT_COUNT = 15; // Exact 5 * N(=3) = 15 slots around 2π cylinder
const TAU = Math.PI * 2;
const SLOT_ANGLE = TAU / SLOT_COUNT;

function detectSoftwareGl(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

// Cylindrical card bend along X axis + subtle vertical perspective crown
const VERTEX_SHADER = `
uniform float uBend;
uniform vec2 uSize;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 p = position;
  float halfW = uSize.x * 0.5;
  float distX = clamp(abs(p.x) / halfW, 0.0, 1.0);
  p.z -= uBend * distX * distX;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

// SDF rounded rectangle + anti-aliased gilded champagne rim + aspect cover fragment shader
const FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D uMap;
uniform float uHasMap;
uniform vec3 uColor;
uniform vec2 uSize;
uniform float uRadius;
uniform float uOpacity;
uniform float uImageAspect;
uniform float uBorderGlow;
varying vec2 vUv;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec2 coverUv(vec2 uv, float imgAspect, float planeAspect) {
  vec2 scale = vec2(1.0);
  if (imgAspect > planeAspect) {
    scale.x = planeAspect / imgAspect;
  } else {
    scale.y = imgAspect / planeAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  vec2 orientedUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
  vec2 uv = coverUv(orientedUv, uImageAspect, uSize.x / uSize.y);
  vec3 col = uHasMap > 0.5 ? texture2D(uMap, uv).rgb : uColor;
  vec2 p = (orientedUv - 0.5) * uSize;
  float d = sdRoundedBox(p, uSize * 0.5, uRadius);
  float aa = max(fwidth(d), 0.0015);
  float maskAlpha = 1.0 - smoothstep(-aa, aa, d);
  // Warm champagne-gold & blush studio rim highlight that intensifies on the centered 3D card
  float rim = smoothstep(-0.018, -0.002, d) * (1.0 - smoothstep(-0.002, aa, d));
  vec3 rimCol = vec3(0.953, 0.898, 0.671);
  col = mix(col, rimCol, rim * uBorderGlow);

  float alpha = maskAlpha * uOpacity;
  if (alpha <= 0.001) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

function resolveSafeTextureUrl(rawUrl: string): string {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("/") || rawUrl.startsWith("data:") || rawUrl.startsWith("blob:")) {
    return rawUrl;
  }
  if (rawUrl.includes("images.unsplash.com")) {
    return rawUrl;
  }
  return `/_next/image?url=${encodeURIComponent(rawUrl)}&w=1080&q=75`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderCardToCanvas(
  canvas: HTMLCanvasElement,
  item: CurvedSlideItem,
  img: HTMLImageElement | null,
  showCaption: boolean
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  // Royal burgundy velvet studio card backing
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#2a0814");
  bgGrad.addColorStop(1, "#140309");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle rose-silk & zari gold radial key-light behind artwork
  const studioGlow = ctx.createRadialGradient(
    W * 0.5,
    H * 0.36,
    W * 0.05,
    W * 0.5,
    H * 0.38,
    W * 0.62
  );
  studioGlow.addColorStop(0, "rgba(241, 197, 201, 0.16)");
  studioGlow.addColorStop(0.55, "rgba(212, 175, 55, 0.08)");
  studioGlow.addColorStop(1, "rgba(20, 3, 9, 0)");
  ctx.fillStyle = studioGlow;
  ctx.fillRect(0, 0, W, H);

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = W / H;
    let drawW = W;
    let drawH = H;
    let offsetX = 0;
    let offsetY = 0;

    if (imgAspect > canvasAspect) {
      drawH = H;
      drawW = H * imgAspect;
      offsetX = -(drawW - W) * 0.5;
    } else {
      drawW = W;
      drawH = W / imgAspect;
      offsetY = item.alignTop ? Math.min(0, -(drawH - H) * 0.14) : -(drawH - H) * 0.5;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  } else {
    ctx.fillStyle = "rgba(241,197,201,0.06)";
    for (let gx = 48; gx < W; gx += 72) {
      ctx.fillRect(gx, 0, 1, H);
    }
    ctx.font = `900 ${Math.round(W * 0.08)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(243,229,171,0.28)";
    ctx.fillText(item.title.slice(0, 16).toUpperCase(), W / 2, H * 0.45);
  }

  if (showCaption) {
    const scrim = ctx.createLinearGradient(0, H * 0.5, 0, H);
    scrim.addColorStop(0, "rgba(24,4,11,0)");
    scrim.addColorStop(0.54, "rgba(24,4,11,0.62)");
    scrim.addColorStop(1, "rgba(24,4,11,0.94)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, H * 0.5, W, H * 0.5);

    if (item.badge) {
      ctx.font = `700 ${Math.round(W * 0.025)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      const badgeText = item.badge.toUpperCase();
      const bw = Math.min(W * 0.58, ctx.measureText(badgeText).width + 36);
      const bh = Math.round(H * 0.052);
      const bx = W - bw - 30;
      const by = 28;
      drawRoundedRectPath(ctx, bx, by, bw, bh, bh / 2);
      ctx.fillStyle = "rgba(38,9,19,0.82)";
      ctx.fill();
      ctx.strokeStyle = "rgba(241,197,201,0.34)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#F3E5AB";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, bx + bw / 2, by + bh / 2 + 1, bw - 20);
    }

    const padX = Math.round(W * 0.058);
    if (item.subtitle) {
      ctx.font = `700 ${Math.round(W * 0.026)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = item.accentHex || "#F3E5AB";
      ctx.fillText(item.subtitle.toUpperCase(), padX, H - Math.round(H * 0.115), W - padX * 2);
    }

    ctx.font = `900 ${Math.round(W * 0.056)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "#FFF8F9";
    ctx.fillText(item.title.toUpperCase(), padX, H - Math.round(H * 0.042), W - padX * 2);
  }
}

export const WeichieCurvedCarousel3D = forwardRef<
  WeichieCurvedCarouselHandle,
  WeichieCurvedCarousel3DProps
>(function WeichieCurvedCarousel3D(
  {
    items,
    activeIndex,
    onActiveChange,
    onCardClick,
    planeWidth = 1.6,
    planeHeight = 1.6,
    borderRadius = 0.08,
    bendAmount = 0.16,
    carouselRadius = 4.3,
    carouselTiltDeg = -14,
    autoRotateSpeed = -0.12,
    autoRotatePaused = false,
    heightClassName = "h-[360px] sm:h-[430px] md:h-[500px]",
    ariaLabel = "Interactive 3D curved showcase slider",
    showCaptionOnCard = true,
  },
  ref
) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const onActiveChangeRef = useRef(onActiveChange);
  const onCardClickRef = useRef(onCardClick);
  const activeIdxRef = useRef(activeIndex);
  const autoRotatePausedRef = useRef(autoRotatePaused);

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);

  useEffect(() => {
    onCardClickRef.current = onCardClick;
  }, [onCardClick]);

  useEffect(() => {
    activeIdxRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    autoRotatePausedRef.current = autoRotatePaused;
  }, [autoRotatePaused]);

  const [webGlSupported, setWebGlSupported] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl") || c.getContext("webgl2"));
    } catch {
      return false;
    }
  });
  const [perfTier, setPerfTier] = useState<PerformanceTier>("full");
  const coverflowTouchStartXRef = useRef<number | null>(null);
  const coverflowTouchDeltaXRef = useRef<number>(0);

  useEffect(() => {
    setPerfTier(getBrowserPerformanceTier());
  }, []);

  const useCss3DMode = !webGlSupported || perfTier === "lite";

  const engineRef = useRef<{
    scrollToItem: (idx: number) => void;
    step: (delta: number) => void;
  } | null>(null);

  useImperativeHandle(ref, () => ({
    scrollToItem: (idx: number) => {
      if (engineRef.current) {
        engineRef.current.scrollToItem(idx);
      } else if (items.length > 0) {
        const next = ((idx % items.length) + items.length) % items.length;
        onActiveChangeRef.current?.(next);
      }
    },
    step: (delta: number) => {
      if (engineRef.current) {
        engineRef.current.step(delta);
      } else if (items.length > 0) {
        const next = ((activeIdxRef.current + delta) % items.length + items.length) % items.length;
        onActiveChangeRef.current?.(next);
      }
    },
  }), [items.length]);

  useEffect(() => {
    if (useCss3DMode || items.length === 0) {
      engineRef.current = null;
      return;
    }
    const stage = stageRef.current;
    const mount = canvasMountRef.current;
    if (!stage || !mount) return;

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const isSoftwareGl = detectSoftwareGl();

    const getResponsiveParams = () => {
      const w = window.innerWidth;
      if (w <= 768) {
        return {
          fov: 38,
          radius: Math.min(4.05, carouselRadius * 0.94),
        };
      }
      if (w <= 1024) {
        return {
          fov: 36,
          radius: carouselRadius,
        };
      }
      return {
        fov: 25,
        radius: carouselRadius,
      };
    };

    const initial = getResponsiveParams();
    const cameraZ = 8.6;
    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 460;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      setWebGlSupported(false);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(initial.fov, width / height, 0.1, 100);
    camera.position.set(0, 0, cameraZ);

    const adaptiveCfg = getAdaptiveCarouselConfig(perfTier, planeWidth, planeHeight);
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, adaptiveCfg.maxDpr)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    const carousel = new THREE.Group();
    scene.add(carousel);

    let currentRadius = initial.radius;
    const applyTilt = (tiltDeg: number, radius: number) => {
      const tiltRad = THREE.MathUtils.degToRad(tiltDeg);
      carousel.rotation.x = tiltRad;
      carousel.position.y = radius * Math.sin(tiltRad);
    };
    applyTilt(carouselTiltDeg, currentRadius);

    const planeSizeVec = new THREE.Vector2(planeWidth, planeHeight);
    const sharedGeo = new THREE.PlaneGeometry(planeWidth, planeHeight, 24, 1);

    const texW = adaptiveCfg.texW;
    const texH = adaptiveCfg.texH;
    const maxAniso = Math.min(adaptiveCfg.maxAniso, renderer.capabilities.getMaxAnisotropy());
    let destroyed = false;
    const deferredLoadTimers: ReturnType<typeof setTimeout>[] = [];

    const textureCache = new Map<
      number,
      { canvas: HTMLCanvasElement; tex: THREE.CanvasTexture }
    >();

    const getTextureForItem = (rawIdx: number) => {
      const idx = ((rawIdx % items.length) + items.length) % items.length;
      const existing = textureCache.get(idx);
      if (existing) return { idx, tex: existing.tex };

      const item = items[idx];
      const cvs = document.createElement("canvas");
      cvs.width = texW;
      cvs.height = texH;
      renderCardToCanvas(cvs, item, null, showCaptionOnCard);

      const tex = new THREE.CanvasTexture(cvs);
      tex.colorSpace = THREE.NoColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      textureCache.set(idx, { canvas: cvs, tex });

      if (item.image) {
        const loadTextureImage = () => {
          if (destroyed) return;
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.decoding = "async";
          img.onload = () => {
            if (destroyed) return;
            renderCardToCanvas(cvs, item, img, showCaptionOnCard);
            tex.needsUpdate = true;
          };
          img.src = resolveSafeTextureUrl(item.image);
        };

        const circularDist = Math.min(
          Math.abs(idx - activeIdxRef.current),
          items.length - Math.abs(idx - activeIdxRef.current)
        );
        if (circularDist <= adaptiveCfg.eagerImageRadius) {
          loadTextureImage();
        } else {
          const t = setTimeout(loadTextureImage, 280 + circularDist * 75);
          deferredLoadTimers.push(t);
        }
      }

      return { idx, tex };
    };

    for (let s = 0; s < Math.min(items.length, SLOT_COUNT); s++) {
      getTextureForItem(s);
    }

    interface PlaneUserData {
      slotIdx: number;
      baseAngle: number;
      sinA: number;
      cosA: number;
      itemIndex: number;
      material: THREE.ShaderMaterial;
    }

    const planes: THREE.Mesh[] = [];
    const buildRingMeshes = (radius: number) => {
      for (const p of planes) {
        carousel.remove(p);
        (p.userData as PlaneUserData).material.dispose();
      }
      planes.length = 0;

      for (let slotIdx = 0; slotIdx < SLOT_COUNT; slotIdx++) {
        const baseAngle = slotIdx * SLOT_ANGLE;
        const sinA = Math.sin(baseAngle);
        const cosA = Math.cos(baseAngle);
        const { idx, tex } = getTextureForItem(slotIdx);

        const mat = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          transparent: true,
          side: THREE.DoubleSide,
          uniforms: {
            uMap: { value: tex },
            uHasMap: { value: 1.0 },
            uColor: { value: new THREE.Color(0x2a0814) },
            uSize: { value: planeSizeVec },
            uRadius: { value: borderRadius },
            uBend: { value: bendAmount },
            uOpacity: { value: 1.0 },
            uImageAspect: { value: texW / texH },
            uBorderGlow: { value: 0.42 },
          },
        });

        const mesh = new THREE.Mesh(sharedGeo, mat);
        mesh.position.set(sinA * radius, 0, cosA * radius);
        mesh.rotation.y = baseAngle;
        mesh.userData = {
          slotIdx,
          baseAngle,
          sinA,
          cosA,
          itemIndex: idx,
          material: mat,
        } satisfies PlaneUserData;
        carousel.add(mesh);
        planes.push(mesh);
      }
    };

    buildRingMeshes(currentRadius);

    // Continuous 3D orbital motion + drag physics + pointer parallax state
    const baseSpeed = prefersReduced ? 0 : autoRotateSpeed;
    let rotation = -activeIdxRef.current * SLOT_ANGLE;
    let targetRotation = rotation;
    let spinVelocity = baseSpeed;
    let isDragging = false;
    let isStageHovered = false;
    let lastPointerX = 0;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let dragDistance = 0;
    let lastPointerTime = 0;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let isPausedHold = true;
    let hasInitialHoldCompleted = false;
    let targetParallax = { camX: 0, camY: 0, tiltDeltaDeg: 0 };
    let currentCamX = 0;
    let currentCamY = 0;
    let currentTiltDeg = carouselTiltDeg;
    let tweenState: {
      startRot: number;
      endRot: number;
      startTime: number;
      durationMs: number;
    } | null = null;

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const minOpacityThreshold = Math.cos(Math.PI / 3);

    let lastReportedIndex = activeIdxRef.current;

    const easeInOutPower2 = (t: number) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const scrollToSlot = (targetItemIndex: number) => {
      const normalizedTarget = ((targetItemIndex % items.length) + items.length) % items.length;
      const centerSlotFloat = -rotation / SLOT_ANGLE;

      const modCenter = ((Math.round(centerSlotFloat) % items.length) + items.length) % items.length;
      let deltaSlots = normalizedTarget - modCenter;
      if (deltaSlots > items.length / 2) deltaSlots -= items.length;
      if (deltaSlots < -items.length / 2) deltaSlots += items.length;

      const targetVirtualSlot = Math.round(centerSlotFloat) + deltaSlots;
      const bestTargetRot = -targetVirtualSlot * SLOT_ANGLE;

      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      isPausedHold = false;
      const distRad = Math.abs(bestTargetRot - rotation);
      const frac = Math.min(distRad / TAU, 1);
      const durationMs = THREE.MathUtils.lerp(460, 1180, frac);
      tweenState = {
        startRot: rotation,
        endRot: bestTargetRot,
        startTime: performance.now(),
        durationMs,
      };
      targetRotation = bestTargetRot;
    };

    const stepRelative = (delta: number) => {
      const next = (activeIdxRef.current + delta + items.length) % items.length;
      activeIdxRef.current = next;
      onActiveChangeRef.current?.(next);
      scrollToSlot(next);
    };

    engineRef.current = {
      scrollToItem: scrollToSlot,
      step: stepRelative,
    };

    const handleStagePointerEnter = () => {
      isStageHovered = true;
    };

    const handleStagePointerLeave = () => {
      isStageHovered = false;
      targetParallax = { camX: 0, camY: 0, tiltDeltaDeg: 0 };
    };

    const handleStagePointerHover = (e: PointerEvent) => {
      if (prefersReduced || e.pointerType === "touch") return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetParallax = computePointerParallax3D(nx, ny);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      isDragging = true;
      lastPointerX = e.clientX;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      dragDistance = 0;
      spinVelocity = 0;
      lastPointerTime = performance.now();
      tweenState = null;
      isPausedHold = false;
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      targetRotation = rotation;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      const deltaAngle = dx * 0.0052;
      targetRotation += deltaAngle;
      const now = performance.now();
      const dtSec = Math.max(now - lastPointerTime, 1) / 1000;
      lastPointerTime = now;
      const instVel = deltaAngle / dtSec;
      spinVelocity = spinVelocity * (1 - 0.35) + instVel * 0.35;
      dragDistance = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      const tapTolerance = e.pointerType === "touch" ? 14 : 6;
      if (dragDistance < tapTolerance && e.target === renderer.domElement) {
        const rect = renderer.domElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerNDC, camera);
          const hits = raycaster.intersectObjects(planes, false);
          if (hits.length > 0) {
            const data = hits[0].object.userData as PlaneUserData;
            if (data.itemIndex !== activeIdxRef.current) {
              activeIdxRef.current = data.itemIndex;
              onActiveChangeRef.current?.(data.itemIndex);
              scrollToSlot(data.itemIndex);
            } else {
              onCardClickRef.current?.(data.itemIndex);
            }
          }
        }
      }

      if (performance.now() - lastPointerTime > 100 || prefersReduced) {
        spinVelocity = baseSpeed;
        return;
      }
      spinVelocity = THREE.MathUtils.clamp(spinVelocity, -6, 6);
    };

    // Horizontal wheel/trackpad gesture spins the 3D cylinder smoothly without blocking vertical scroll
    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        tweenState = null;
        isPausedHold = false;
        const deltaAngle = -e.deltaX * 0.0022;
        rotation += deltaAngle;
        targetRotation = rotation;
        spinVelocity = THREE.MathUtils.clamp(deltaAngle * 8, -4.5, 4.5);
      }
    };

    stage.addEventListener("pointerenter", handleStagePointerEnter);
    stage.addEventListener("pointerleave", handleStagePointerLeave);
    stage.addEventListener("pointermove", handleStagePointerHover, { passive: true });
    stage.addEventListener("pointerdown", handlePointerDown);
    stage.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    const handleResize = () => {
      if (!mount) return;
      const nw = mount.clientWidth || 800;
      const nh = mount.clientHeight || 460;
      const resp = getResponsiveParams();
      camera.fov = resp.fov;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      if (Math.abs(resp.radius - currentRadius) > 0.05) {
        currentRadius = resp.radius;
        applyTilt(currentTiltDeg, currentRadius);
        buildRingMeshes(currentRadius);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    let raf = 0;
    let softTimer = 0;
    let prevTime = performance.now();
    let isStageVisible = false;
    let isPageVisible = !document.hidden;

    const scheduleAfterSoftwareDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (destroyed || !isStageVisible || !isPageVisible) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            softTimer = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            softTimer = window.setTimeout(cb, 45);
          }
        };
        softTimer = window.setTimeout(poll, 5);
      } else {
        softTimer = window.setTimeout(cb, 55);
      }
    };

    const animate = (now: number) => {
      if (destroyed || !isStageVisible || !isPageVisible) {
        raf = 0;
        return;
      }
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const activeBaseSpeed =
        autoRotatePausedRef.current || prefersReduced
          ? 0
          : isStageHovered
          ? baseSpeed * 0.28
          : baseSpeed;

      if (isDragging) {
        rotation = targetRotation;
      } else if (tweenState) {
        const elapsed = now - tweenState.startTime;
        const p = Math.min(1, elapsed / tweenState.durationMs);
        rotation = THREE.MathUtils.lerp(
          tweenState.startRot,
          tweenState.endRot,
          easeInOutPower2(p)
        );
        targetRotation = rotation;
        if (p >= 1) {
          tweenState = null;
          isPausedHold = true;
          holdTimer = setTimeout(() => {
            isPausedHold = false;
            holdTimer = null;
          }, 900);
        }
      } else if (isPausedHold) {
        spinVelocity = activeBaseSpeed;
        targetRotation = rotation;
      } else {
        const damp = Math.pow(0.94, dt * 60);
        spinVelocity = activeBaseSpeed + (spinVelocity - activeBaseSpeed) * damp;
        if (Math.abs(spinVelocity - activeBaseSpeed) < 0.001) {
          spinVelocity = activeBaseSpeed;
        }
        rotation += spinVelocity * dt;
        targetRotation = rotation;
      }

      carousel.rotation.y = rotation;

      // Smooth pointer-reactive 3D camera parallax and drum tilt
      currentCamX = THREE.MathUtils.damp(currentCamX, targetParallax.camX, 5.5, dt);
      currentCamY = THREE.MathUtils.damp(currentCamY, targetParallax.camY, 5.5, dt);
      currentTiltDeg = THREE.MathUtils.damp(
        currentTiltDeg,
        carouselTiltDeg + targetParallax.tiltDeltaDeg,
        5.5,
        dt
      );
      camera.position.set(currentCamX, currentCamY, cameraZ);
      camera.lookAt(0, 0, 0);
      applyTilt(currentTiltDeg, currentRadius);

      const centerSlotFloat = -rotation / SLOT_ANGLE;
      let frontIdx = lastReportedIndex;
      let maxCos = -Infinity;

      for (const mesh of planes) {
        const data = mesh.userData as PlaneUserData;
        const wrapK = Math.round((centerSlotFloat - data.slotIdx) / SLOT_COUNT);
        const virtualSlot = data.slotIdx + wrapK * SLOT_COUNT;
        const targetItemIdx = ((virtualSlot % items.length) + items.length) % items.length;

        if (targetItemIdx !== data.itemIndex) {
          const { idx, tex } = getTextureForItem(targetItemIdx);
          data.itemIndex = idx;
          data.material.uniforms.uMap.value = tex;
        }

        const worldAngle = data.baseAngle + rotation;
        const cosA = Math.cos(worldAngle);

        if (cosA > maxCos) {
          maxCos = cosA;
          frontIdx = data.itemIndex;
        }

        const metrics = computeDrumSlideMetrics(cosA, minOpacityThreshold);
        const effRadius = currentRadius + metrics.radialPop;
        mesh.position.set(data.sinA * effRadius, 0, data.cosA * effRadius);
        mesh.scale.setScalar(metrics.scale);
        data.material.uniforms.uOpacity.value = metrics.opacity;
        data.material.uniforms.uBorderGlow.value = metrics.borderGlow;
      }

      if (!tweenState && frontIdx !== lastReportedIndex) {
        lastReportedIndex = frontIdx;
        activeIdxRef.current = frontIdx;
        onActiveChangeRef.current?.(frontIdx);
      }

      renderer.render(scene, camera);

      if (isStageVisible && isPageVisible && !destroyed) {
        if (isSoftwareGl) {
          raf = 0;
          scheduleAfterSoftwareDraw(() => {
            if (!destroyed && isStageVisible && isPageVisible) {
              animate(performance.now());
            }
          });
        } else {
          raf = requestAnimationFrame(animate);
        }
      } else {
        raf = 0;
      }
    };

    const resumeCarousel = () => {
      if (destroyed) return;
      if (!raf && isStageVisible && isPageVisible) {
        prevTime = performance.now();
        raf = requestAnimationFrame(animate);
      }
    };

    const handleVisibility = () => {
      isPageVisible = !document.hidden;
      if (!isPageVisible) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        if (softTimer) {
          clearTimeout(softTimer);
          softTimer = 0;
        }
      } else {
        resumeCarousel();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isStageVisible = entry ? entry.isIntersecting : true;
        if (!isStageVisible) {
          if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
          }
          if (softTimer) {
            clearTimeout(softTimer);
            softTimer = 0;
          }
        } else {
          if (!hasInitialHoldCompleted && !holdTimer) {
            isPausedHold = true;
            holdTimer = setTimeout(() => {
              hasInitialHoldCompleted = true;
              isPausedHold = false;
              holdTimer = null;
            }, 420);
          }
          resumeCarousel();
        }
      },
      { rootMargin: "120px 0px", threshold: 0.02 }
    );
    visibilityObserver.observe(stage);

    renderer.render(scene, camera);

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      if (softTimer) clearTimeout(softTimer);
      if (holdTimer) clearTimeout(holdTimer);
      for (const timer of deferredLoadTimers) clearTimeout(timer);
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      resizeObserver.disconnect();
      stage.removeEventListener("pointerenter", handleStagePointerEnter);
      stage.removeEventListener("pointerleave", handleStagePointerLeave);
      stage.removeEventListener("pointermove", handleStagePointerHover);
      stage.removeEventListener("pointerdown", handlePointerDown);
      stage.removeEventListener("wheel", handleWheel);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      sharedGeo.dispose();
      for (const mesh of planes) {
        (mesh.userData as PlaneUserData).material.dispose();
      }
      for (const { tex } of textureCache.values()) {
        tex.dispose();
      }
      renderer.dispose();
    };
  }, [
    useCss3DMode,
    perfTier,
    items,
    planeWidth,
    planeHeight,
    borderRadius,
    bendAmount,
    carouselRadius,
    carouselTiltDeg,
    autoRotateSpeed,
    showCaptionOnCard,
  ]);

  // Genuine GPU-composited CSS 3D Perspective Coverflow (used on lite/simple phones & when WebGL is unavailable)
  if (useCss3DMode) {
    const isMobileFallback = typeof window !== "undefined" && window.innerWidth < 768;
    const handleCoverflowTouchStart = (e: React.TouchEvent) => {
      coverflowTouchStartXRef.current = e.touches[0].clientX;
      coverflowTouchDeltaXRef.current = 0;
    };
    const handleCoverflowTouchMove = (e: React.TouchEvent) => {
      if (coverflowTouchStartXRef.current !== null) {
        coverflowTouchDeltaXRef.current = e.touches[0].clientX - coverflowTouchStartXRef.current;
      }
    };
    const handleCoverflowTouchEnd = () => {
      if (coverflowTouchStartXRef.current !== null && items.length > 1) {
        const delta = coverflowTouchDeltaXRef.current;
        if (delta > 36) {
          onActiveChange?.((activeIndex - 1 + items.length) % items.length);
        } else if (delta < -36) {
          onActiveChange?.((activeIndex + 1) % items.length);
        }
      }
      coverflowTouchStartXRef.current = null;
      coverflowTouchDeltaXRef.current = 0;
    };

    return (
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        onTouchStart={handleCoverflowTouchStart}
        onTouchMove={handleCoverflowTouchMove}
        onTouchEnd={handleCoverflowTouchEnd}
        style={{ perspective: isMobileFallback ? "950px" : "1400px" }}
        className={`relative w-full ${heightClassName} flex items-center justify-center overflow-hidden select-none touch-pan-y`}
      >
        {items.map((item, idx) => {
          const t = computeCoverflow3DTransform(idx, activeIndex, items.length, isMobileFallback);
          const isCenter = t.offset === 0;
          const isNear = Math.abs(t.offset) <= 2;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (!isCenter) {
                  onActiveChange?.(idx);
                } else {
                  onCardClick?.(idx);
                }
              }}
              style={{
                zIndex: t.zIndex,
                opacity: t.opacity,
                pointerEvents: isNear ? "auto" : "none",
                transform: `translate(-50%, -50%) translateX(${t.translateX}px) translateZ(${t.translateZ}px) rotateY(${t.rotateYDeg}deg) scale(${t.scale})`,
                transition:
                  "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
              className={`absolute top-1/2 left-1/2 w-[250px] h-[250px] sm:w-[340px] sm:h-[340px] rounded-2xl overflow-hidden bg-[#220610] cursor-pointer ${
                isCenter
                  ? "border border-[#F3E5AB]/70 shadow-[0_28px_72px_rgba(16,3,8,0.92),0_0_40px_rgba(212,175,55,0.22)]"
                  : "border border-[#F1C5C9]/20"
              }`}
            >
              <img
                src={item.image}
                alt={item.title}
                loading={isNear ? "eager" : "lazy"}
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#1a040b] via-[#1a040b]/70 to-transparent text-left">
                {item.badge && (
                  <span className="inline-block mb-1 text-[10px] font-mono uppercase tracking-widest text-[#F3E5AB]">
                    {item.badge}
                  </span>
                )}
                <span className="block text-white font-display font-bold text-sm uppercase truncate">
                  {item.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={`relative w-full ${heightClassName} touch-pan-y select-none`}
    >
      {/* Ambient Rose-Blush & Zari Gold Studio Glow Behind 3D Curved Drum */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[74%] h-[76%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(241,197,201,0.09)_0%,rgba(212,175,55,0.06)_45%,transparent_75%)] blur-[90px]"
      />
      {/* Seamless Horizontal Edge Feathering Across Desktop & Ultrawide Displays */}
      <div
        ref={canvasMountRef}
        className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing sm:[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      />
    </div>
  );
});
