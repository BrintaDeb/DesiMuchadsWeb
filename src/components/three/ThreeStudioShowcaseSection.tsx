"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import {
  CAMERA_PRESETS,
  CameraPresetId,
  FINISH_PRESETS,
  FinishPresetId,
  LIGHTING_MOOD_PRESETS,
  LightingMoodId,
  computeDampFactor,
} from "@/lib/threeSceneConfig";
import {
  detectSoftwareWebGL,
  isWebGLAvailable,
  scheduleAfterDraw,
} from "@/lib/threeWebglUtils";
import {
  buildRoyalAstrolabeSculpture,
  StudioSculptureRig,
} from "./proceduralSculpture";

const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _targetKeyColor = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _targetFogColor = new THREE.Color();

/**
 * Interactive 3D Craftsmanship & Royal Astrolabe Stage (#studio-3d)
 *
 * Full-bleed unobstructed Three.js PBR viewport featuring:
 * - Composite 10-part procedural Handlebar Moustache & Royal Astrolabe sculpture
 * - RoomEnvironment + PMREMGenerator + ACESFilmicToneMapping + Horizon FogExp2
 * - OrbitControls + frame-rate independent damped camera presets & exploded craft view
 * - Single collapsible bottom-center control dock (solid rgba surface, <=15% footprint)
 */
export function ThreeStudioShowcaseSection() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const [finishId, setFinishId] = useState<FinishPresetId>("gold");
  const [lightingId, setLightingId] = useState<LightingMoodId>("studio");
  const [cameraId, setCameraId] = useState<CameraPresetId>("hero");
  const [explodedPct, setExplodedPct] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglReady] = useState<boolean>(() =>
    typeof window === "undefined" ? true : isWebGLAvailable()
  );

  // Mutable scene command bridge so React UI state NEVER remounts the WebGL canvas
  const stateRef = useRef({
    finishId: "gold" as FinishPresetId,
    lightingId: "studio" as LightingMoodId,
    explodedTarget: 0,
    explodedCurrent: 0,
    camTransitionActive: false,
    camGoalPos: [...CAMERA_PRESETS.hero.position] as [number, number, number],
    camGoalTarget: [...CAMERA_PRESETS.hero.target] as [number, number, number],
    applyFinishFn: null as ((id: FinishPresetId) => void) | null,
    kickRenderFn: null as (() => void) | null,
  });

  const handleSelectFinish = useCallback((id: FinishPresetId) => {
    setFinishId(id);
    stateRef.current.finishId = id;
    stateRef.current.applyFinishFn?.(id);
    stateRef.current.kickRenderFn?.();
  }, []);

  const handleSelectLighting = useCallback((id: LightingMoodId) => {
    setLightingId(id);
    stateRef.current.lightingId = id;
    stateRef.current.kickRenderFn?.();
  }, []);

  const handleSelectCamera = useCallback((id: CameraPresetId) => {
    setCameraId(id);
    const preset = CAMERA_PRESETS[id];
    stateRef.current.camGoalPos = [...preset.position];
    stateRef.current.camGoalTarget = [...preset.target];
    stateRef.current.camTransitionActive = true;
    stateRef.current.kickRenderFn?.();
  }, []);

  const handleExplodedChange = useCallback((pct: number) => {
    setExplodedPct(pct);
    stateRef.current.explodedTarget = pct / 100;
    stateRef.current.kickRenderFn?.();
  }, []);

  const handleReset = useCallback(() => {
    handleSelectFinish("gold");
    handleSelectLighting("studio");
    handleSelectCamera("hero");
    handleExplodedChange(0);
  }, [handleExplodedChange, handleSelectCamera, handleSelectFinish, handleSelectLighting]);

  // Keyboard shortcut: 'H' toggles Cinema / Zen Mode control dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === "h" || e.key === "H") {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Stable one-time WebGL initialization (useEffect with empty dependency array)
  useEffect(() => {
    const container = canvasMountRef.current;
    const bridge = stateRef.current;
    if (!container || typeof window === "undefined" || !isWebGLAvailable()) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 1024;
    const height = container.clientHeight || 640;

    const initialMood = LIGHTING_MOOD_PRESETS.studio;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialMood.fogColor);
    scene.fog = new THREE.FogExp2(initialMood.fogColor, initialMood.fogDensity);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.hero.position);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initialMood.exposure;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    // Mandatory studio PBR environment reflections via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Rig (1 shadow-casting warm key + cool HemisphereLight + Rim)
    const hemiLight = new THREE.HemisphereLight(
      initialMood.hemiSky,
      initialMood.hemiGround,
      initialMood.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialMood.keyColor, initialMood.keyIntensity);
    keyLight.position.set(4.5, 6.8, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -3.6;
      keyLight.shadow.camera.right = 3.6;
      keyLight.shadow.camera.top = 3.6;
      keyLight.shadow.camera.bottom = -3.6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialMood.rimColor, initialMood.rimIntensity);
    rimLight.position.set(-4.8, 3.2, -4.6);
    scene.add(rimLight);

    // Soft elongated studio overhead softbox on hardware GPUs
    let softboxLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLight = new THREE.RectAreaLight(0xfff5e0, 2.4, 4.5, 1.4);
      softboxLight.position.set(0, 5.2, 2.2);
      softboxLight.lookAt(0, 1.4, 0);
      scene.add(softboxLight);
    }

    // Matte Obsidian Studio Floor Plane (y = 0, blends seamlessly into FogExp2 horizon)
    const floorGeo = new THREE.CircleGeometry(36, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x08080a,
      roughness: 0.94,
      metalness: 0.04,
      envMapIntensity: 0.18,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Subtle concentric brass architectural floor inlay ring (offset +0.02 on Y so zero Z-fighting)
    const floorInlayGeo = new THREE.RingGeometry(1.78, 1.815, 72);
    floorInlayGeo.rotateX(-Math.PI / 2);
    const floorInlayMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.85,
      roughness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const floorInlay = new THREE.Mesh(floorInlayGeo, floorInlayMat);
    floorInlay.position.y = 0.02;
    scene.add(floorInlay);

    // Composite 10-Part Procedural Royal Astrolabe & Moustache Crest
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const sculpture: StudioSculptureRig = buildRoyalAstrolabeSculpture(
      maxAniso,
      !isSoftwareGl
    );
    scene.add(sculpture.root);

    // Smooth OrbitControls (damped on GPU, disabled damping/autoRotate on software WebGL)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 3.2;
    controls.maxDistance = 11.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    // Cancel scripted camera preset glide immediately when user manually drags/zooms
    const onControlsStart = () => {
      bridge.camTransitionActive = false;
    };
    controls.addEventListener("start", onControlsStart);

    // Bridge finish updates directly to materials
    bridge.applyFinishFn = (id: FinishPresetId) => {
      sculpture.applyFinish(FINISH_PRESETS[id]);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let timeoutId = 0;
    let disposed = false;
    let isSectionVisible = true;
    let isTabVisible = !document.hidden;
    let contextLost = false;
    let lastNow = performance.now();
    let elapsed = 0;

    const scheduleNext = () => {
      if (disposed || contextLost || !isSectionVisible || !isTabVisible) return;
      if (isSoftwareGl) {
        scheduleAfterDraw(
          renderer,
          () => {
            if (!disposed) tick();
          },
          (id) => {
            timeoutId = id;
          }
        );
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const kickRender = () => {
      if (disposed || contextLost) return;
      if (isSectionVisible && isTabVisible && frameId === 0 && timeoutId === 0) {
        lastNow = performance.now();
        scheduleNext();
      }
    };
    bridge.kickRenderFn = kickRender;

    const tick = () => {
      frameId = 0;
      timeoutId = 0;
      if (disposed || contextLost || !isSectionVisible || !isTabVisible) return;

      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      elapsed += dt;

      const st = stateRef.current;
      const damp = computeDampFactor(5.5, dt);
      const moodDamp = computeDampFactor(3.4, dt);

      // Smoothly interpolate lighting mood & horizon fog
      const mood = LIGHTING_MOOD_PRESETS[st.lightingId];
      _targetKeyColor.setHex(mood.keyColor);
      _targetHemiSky.setHex(mood.hemiSky);
      _targetHemiGround.setHex(mood.hemiGround);
      _targetRimColor.setHex(mood.rimColor);
      _targetFogColor.setHex(mood.fogColor);

      keyLight.color.lerp(_targetKeyColor, moodDamp);
      keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, mood.keyIntensity, moodDamp);
      hemiLight.color.lerp(_targetHemiSky, moodDamp);
      hemiLight.groundColor.lerp(_targetHemiGround, moodDamp);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, mood.hemiIntensity, moodDamp);
      rimLight.color.lerp(_targetRimColor, moodDamp);
      rimLight.intensity = THREE.MathUtils.lerp(rimLight.intensity, mood.rimIntensity, moodDamp);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(
        renderer.toneMappingExposure,
        mood.exposure,
        moodDamp
      );
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetFogColor, moodDamp);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetFogColor, moodDamp);
        scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, mood.fogDensity, moodDamp);
      }

      // Smoothly damp exploded-view separation
      if (Math.abs(st.explodedTarget - st.explodedCurrent) > 0.0008) {
        st.explodedCurrent += (st.explodedTarget - st.explodedCurrent) * damp;
        sculpture.applyExploded(st.explodedCurrent);
      }

      // Smoothly glide camera preset and cancel on arrival
      if (st.camTransitionActive) {
        _targetCamPos.set(st.camGoalPos[0], st.camGoalPos[1], st.camGoalPos[2]);
        _targetLookAt.set(st.camGoalTarget[0], st.camGoalTarget[1], st.camGoalTarget[2]);
        camera.position.lerp(_targetCamPos, damp);
        controls.target.lerp(_targetLookAt, damp);
        if (
          camera.position.distanceTo(_targetCamPos) < 0.025 &&
          controls.target.distanceTo(_targetLookAt) < 0.025
        ) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetLookAt);
          st.camTransitionActive = false;
        }
      }

      // Living kinematic motion on the astrolabe gimbal rings & instanced dust halo
      sculpture.astrolabePivot.rotation.y = Math.sin(elapsed * 0.42) * 0.24;
      sculpture.innerRing.rotation.y = elapsed * 0.34;
      sculpture.innerRing.rotation.z = -0.18 + Math.sin(elapsed * 0.55) * 0.08;
      sculpture.updateOrbitalDust(elapsed);

      controls.update();
      renderer.render(scene, camera);
      scheduleNext();
    };

    const onResize = () => {
      const w = container.clientWidth || 1024;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isSectionVisible) {
        lastNow = performance.now();
        scheduleNext();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };

    const onContextRestored = () => {
      contextLost = false;
      lastNow = performance.now();
      scheduleNext();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const nextVisible = entry ? entry.isIntersecting : true;
        const wasVisible = isSectionVisible;
        isSectionVisible = nextVisible;
        if (!wasVisible && isSectionVisible) {
          lastNow = performance.now();
          scheduleNext();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    // Instant initial paint
    renderer.render(scene, camera);
    scheduleNext();

    return () => {
      disposed = true;
      bridge.applyFinishFn = null;
      bridge.kickRenderFn = null;
      cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
      observer.disconnect();
      controls.removeEventListener("start", onControlsStart);
      controls.dispose();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      sculpture.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      floorInlayGeo.dispose();
      floorInlayMat.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="studio-3d"
      aria-label="Interactive 3D Studio Emblem Showcase"
      className="relative w-full h-[78vh] min-h-[540px] max-h-[860px] overflow-hidden border-y border-white/[0.1] bg-[#09090b] select-none"
    >
      {/* Dedicated isolated WebGL canvas container (never shares DOM with React HUD updates) */}
      <div
        ref={canvasMountRef}
        data-testid="three-studio-showcase-canvas"
        data-finish={finishId}
        data-lighting={lightingId}
        data-camera={cameraId}
        data-exploded={explodedPct}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Graceful fallback if WebGL is unavailable */}
      {!webglReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#09090b] px-6 text-center">
          <img
            src="/desi-muchads-cropped-logo@2x.png"
            alt="Desi Muchads Royal Emblem"
            className="w-48 h-auto object-contain opacity-90 mb-4"
          />
          <p className="text-sm text-zinc-400 font-sans max-w-sm">
            Interactive 3D studio craft showcase requires WebGL support.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Spec Header (unobstructed center viewport, zero pulsing dots) */}
      <div className="pointer-events-none absolute top-5 left-4 sm:top-7 sm:left-8 z-10 max-w-md">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#F3E5AB]">
          Interactive 3D Craft · Drag to Orbit
        </p>
        <h2 className="mt-1 font-display font-bold text-xl sm:text-3xl tracking-[-0.02em] text-white">
          The Sovereign Crest
        </h2>
      </div>

      {/* Unified Collapsible Bottom-Center Control Dock (solid rgba surface, NO backdrop-filter over WebGL) */}
      <div className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 w-[min(860px,94vw)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          aria-expanded={!dockCollapsed}
          aria-controls="studio-3d-dock"
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-xl border border-b-0 border-white/15 bg-[#0e0e12]/95 text-[11px] font-mono uppercase tracking-wider text-zinc-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#F3E5AB]" />
              Show Controls
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#F3E5AB]" />
              Hide Controls
            </>
          )}
        </button>

        <div
          id="studio-3d-dock"
          className={`pointer-events-auto w-full rounded-2xl border border-white/15 bg-[#0d0d11]/95 shadow-[0_24px_64px_rgba(0,0,0,0.85)] transition-all duration-300 overflow-hidden ${
            dockCollapsed
              ? "max-h-0 opacity-0 border-transparent pointer-events-none"
              : "max-h-[260px] opacity-100 px-3.5 py-3 sm:px-5 sm:py-3.5"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
            {/* Material Finish Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mr-1">
                Finish
              </span>
              {(Object.keys(FINISH_PRESETS) as FinishPresetId[]).map((id) => {
                const preset = FINISH_PRESETS[id];
                const active = finishId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectFinish(id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-sans font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-white text-black"
                        : "bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12] hover:text-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full border border-black/30 shrink-0"
                      style={{ backgroundColor: preset.swatch }}
                    />
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Lighting Mood Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mr-1">
                Light
              </span>
              {(Object.keys(LIGHTING_MOOD_PRESETS) as LightingMoodId[]).map((id) => {
                const mood = LIGHTING_MOOD_PRESETS[id];
                const active = lightingId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectLighting(id)}
                    aria-pressed={active}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-sans font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-[#F3E5AB] text-black"
                        : "bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12] hover:text-white"
                    }`}
                  >
                    {mood.label}
                  </button>
                );
              })}
            </div>

            {/* Camera View Presets */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mr-1">
                View
              </span>
              {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => {
                const cam = CAMERA_PRESETS[id];
                const active = cameraId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectCamera(id)}
                    aria-pressed={active}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-sans font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-white text-black"
                        : "bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12] hover:text-white"
                    }`}
                  >
                    {cam.label}
                  </button>
                );
              })}
            </div>

            {/* Exploded View Slider + Reset */}
            <div className="flex items-center gap-2.5 flex-1 min-w-[175px] justify-end">
              <label
                htmlFor="studio-exploded-slider"
                className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 whitespace-nowrap"
              >
                Explode <span className="text-white tabular-nums">{explodedPct}%</span>
              </label>
              <input
                id="studio-exploded-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={explodedPct}
                onChange={(e) => handleExplodedChange(Number(e.target.value))}
                className="w-24 sm:w-28 accent-[#D4AF37] cursor-pointer"
              />
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset 3D view"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.06] text-zinc-300 hover:bg-white/[0.14] hover:text-white text-[11px] font-sans font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
