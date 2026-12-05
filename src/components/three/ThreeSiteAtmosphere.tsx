"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  computeDampFactor,
  getRouteAtmospherePreset,
  RouteAtmospherePreset,
} from "@/lib/threeSceneConfig";
import {
  createBrushedMetalTexture,
  detectSoftwareWebGL,
  isWebGLAvailable,
  scheduleAfterDraw,
} from "@/lib/threeWebglUtils";

const _dummy = new THREE.Object3D();
const _targetRingColor = new THREE.Color();
const _targetAccentColor = new THREE.Color();
const _targetKeyColor = new THREE.Color();
const _targetFogColor = new THREE.Color();

/**
 * Full-Viewport Ambient Three.js 3D Spatial Atmosphere rendered harmoniously
 * across the homepage and every website page (/work, /services, /about, /contact).
 *
 * - Composite 5-part architectural gimbal rings + 64 instanced gilded micro-facets
 * - Studio PBR lighting with RoomEnvironment + ACESFilmicToneMapping + FogExp2
 * - Route-aware mood transitions, damped pointer parallax, and scroll-depth motion
 * - Software-WebGL guarded with fenceSync afterDraw pacing for smooth headless/VDI performance
 */
export function ThreeSiteAtmosphere() {
  const mountRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const routePresetRef = useRef<RouteAtmospherePreset>(getRouteAtmospherePreset(pathname));

  useEffect(() => {
    routePresetRef.current = getRouteAtmospherePreset(pathname);
  }, [pathname]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === "undefined") return;
    if (!isWebGLAvailable()) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const initialPreset = routePresetRef.current;
    scene.fog = new THREE.FogExp2(initialPreset.fogColorHex, initialPreset.fogDensity);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0.35, initialPreset.cameraZ);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    // Studio IBL reflections via zero-dependency RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm/cool studio lighting contrast
    const hemiLight = new THREE.HemisphereLight(
      initialPreset.hemiSkyHex,
      initialPreset.hemiGroundHex,
      0.75
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      initialPreset.keyLightHex,
      initialPreset.keyIntensity
    );
    keyLight.position.set(6, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialPreset.accentColorHex, 1.65);
    rimLight.position.set(-7, -4, -5);
    scene.add(rimLight);

    // Procedural brushed-metal bump map
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const brushedTex = createBrushedMetalTexture(maxAniso);

    // Materials (contrasting brushed brass vs. dark satin obsidian)
    const outerRingMat = new THREE.MeshPhysicalMaterial({
      color: initialPreset.ringColorHex,
      metalness: 0.94,
      roughness: 0.22,
      clearcoat: 0.4,
      bumpMap: brushedTex,
      bumpScale: 0.008,
      transparent: true,
      opacity: 0.32,
    });

    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x222026,
      metalness: 0.55,
      roughness: 0.54,
      transparent: true,
      opacity: 0.38,
    });

    const accentNodeMat = new THREE.MeshPhysicalMaterial({
      color: initialPreset.accentColorHex,
      emissive: initialPreset.accentColorHex,
      emissiveIntensity: 0.38,
      metalness: 0.4,
      roughness: 0.16,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.62,
    });

    const facetMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.86,
      roughness: 0.26,
      emissive: 0x241906,
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.46,
    });

    // Composite 5-Part Celestial Gimbal Architecture
    const rigGroup = new THREE.Group();
    scene.add(rigGroup);

    const outerTorusGeo = new THREE.TorusGeometry(4.45, 0.024, 14, 96);
    const outerTorus = new THREE.Mesh(outerTorusGeo, outerRingMat);
    rigGroup.add(outerTorus);

    const midTorusGeo = new THREE.TorusGeometry(3.45, 0.018, 12, 84);
    const midTorus = new THREE.Mesh(midTorusGeo, innerRingMat);
    midTorus.rotation.set(0.55, 0.35, 0.12);
    rigGroup.add(midTorus);

    const fineArcGeo = new THREE.TorusGeometry(5.35, 0.012, 10, 96, Math.PI * 1.45);
    const fineArc = new THREE.Mesh(fineArcGeo, outerRingMat);
    fineArc.rotation.set(-0.32, 0.22, 0.4);
    rigGroup.add(fineArc);

    // Sculpted Lathe cardinal nodes mounted around outer gimbal ring
    const nodeProfile = [
      new THREE.Vector2(0.0, -0.1),
      new THREE.Vector2(0.065, -0.02),
      new THREE.Vector2(0.065, 0.02),
      new THREE.Vector2(0.0, 0.1),
    ];
    const nodeGeo = new THREE.LatheGeometry(nodeProfile, 16);
    const nodeAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    nodeAngles.forEach((a) => {
      const nodeMesh = new THREE.Mesh(nodeGeo, accentNodeMat);
      nodeMesh.position.set(Math.cos(a) * 4.45, Math.sin(a) * 4.45, 0);
      outerTorus.add(nodeMesh);
    });

    // InstancedMesh of 64 fine gilded micro-faceted polyhedra drifting in 3D peripheral space
    const facetCount = 64;
    const facetGeo = new THREE.OctahedronGeometry(0.028, 0);
    const facetInstanced = new THREE.InstancedMesh(facetGeo, facetMat, facetCount);
    facetInstanced.frustumCulled = false;

    const facetSeeds = Array.from({ length: facetCount }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / facetCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 4.2 + ((i * 43) % 100) / 100 * 4.8;
      return {
        x: Math.sin(phi) * Math.cos(theta) * radius * 1.35,
        y: Math.cos(phi) * radius * 0.72,
        z: Math.sin(phi) * Math.sin(theta) * radius * 0.65 - 1.4,
        speed: 0.2 + ((i * 17) % 10) * 0.035,
        phase: i * 0.61,
        scale: 0.85 + ((i * 23) % 30) / 100,
      };
    });

    const colorPalette = [0xf3e5ab, 0xd4af37, 0xe4e4e7, 0xee5520];
    const cScratch = new THREE.Color();
    for (let i = 0; i < facetCount; i++) {
      cScratch.setHex(colorPalette[i % colorPalette.length]);
      facetInstanced.setColorAt(i, cScratch);
    }
    if (facetInstanced.instanceColor) facetInstanced.instanceColor.needsUpdate = true;
    scene.add(facetInstanced);

    const updateFacets = (t: number, scrollYNorm: number) => {
      for (let i = 0; i < facetCount; i++) {
        const s = facetSeeds[i];
        _dummy.position.set(
          s.x + Math.cos(t * s.speed + s.phase) * 0.22,
          s.y + Math.sin(t * s.speed + s.phase) * 0.25 + scrollYNorm * 0.85,
          s.z
        );
        _dummy.rotation.set(t * 0.35 + s.phase, t * 0.45 + s.phase, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        facetInstanced.setMatrixAt(i, _dummy.matrix);
      }
      facetInstanced.instanceMatrix.needsUpdate = true;
    };
    updateFacets(0, 0);
    facetInstanced.computeBoundingSphere();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Input & scroll tracking (kept strictly in mutable refs/locals — zero React re-renders)
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    let scrollNormTarget = 0;
    let scrollNormSmooth = 0;
    let contextLost = false;

    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNormTarget = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };

    const onContextRestored = () => {
      contextLost = false;
      scheduleNext();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    let frameId = 0;
    let timeoutId = 0;
    let disposed = false;
    let isTabVisible = !document.hidden;
    let lastNow = performance.now();
    let elapsed = 0;

    const scheduleNext = () => {
      if (disposed || contextLost || !isTabVisible || reducedMotion) return;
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

    const tick = () => {
      if (disposed || contextLost || !isTabVisible) return;
      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      elapsed += dt;

      const preset = routePresetRef.current;
      const damp = computeDampFactor(4.2, dt);
      const colorDamp = computeDampFactor(2.4, dt);

      // Smoothly transition atmosphere colors & geometry per active route
      _targetRingColor.setHex(preset.ringColorHex);
      _targetAccentColor.setHex(preset.accentColorHex);
      _targetKeyColor.setHex(preset.keyLightHex);
      _targetFogColor.setHex(preset.fogColorHex);

      outerRingMat.color.lerp(_targetRingColor, colorDamp);
      accentNodeMat.color.lerp(_targetAccentColor, colorDamp);
      accentNodeMat.emissive.lerp(_targetAccentColor, colorDamp);
      keyLight.color.lerp(_targetKeyColor, colorDamp);
      rimLight.color.lerp(_targetAccentColor, colorDamp);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetFogColor, colorDamp);
        scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, preset.fogDensity, colorDamp);
      }

      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * damp;
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * damp;
      scrollNormSmooth += (scrollNormTarget - scrollNormSmooth) * damp;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointerSmooth.x * 0.55, damp);
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        0.35 + pointerSmooth.y * 0.35 - scrollNormSmooth * 0.7,
        damp
      );
      camera.position.z = THREE.MathUtils.lerp(
        camera.position.z,
        preset.cameraZ - scrollNormSmooth * 0.9,
        damp
      );
      camera.lookAt(0, -scrollNormSmooth * 0.35, 0);

      rigGroup.rotation.x = THREE.MathUtils.lerp(
        rigGroup.rotation.x,
        preset.ringTiltX + scrollNormSmooth * 0.45 + pointerSmooth.y * 0.14,
        damp
      );
      rigGroup.rotation.z = THREE.MathUtils.lerp(
        rigGroup.rotation.z,
        preset.ringTiltZ + pointerSmooth.x * 0.12,
        damp
      );

      outerTorus.rotation.z = elapsed * preset.orbitSpeed;
      midTorus.rotation.y = -elapsed * preset.orbitSpeed * 1.35;
      fineArc.rotation.z = -elapsed * preset.orbitSpeed * 0.7;

      updateFacets(elapsed, scrollNormSmooth);

      renderer.render(scene, camera);
      scheduleNext();
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !reducedMotion) {
        lastNow = performance.now();
        scheduleNext();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Immediate first paint (even if reduced motion is enabled)
    renderer.render(scene, camera);
    if (!reducedMotion) {
      scheduleNext();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      outerTorusGeo.dispose();
      midTorusGeo.dispose();
      fineArcGeo.dispose();
      nodeGeo.dispose();
      facetGeo.dispose();
      outerRingMat.dispose();
      innerRingMat.dispose();
      accentNodeMat.dispose();
      facetMat.dispose();
      brushedTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="three-site-atmosphere"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
    />
  );
}
