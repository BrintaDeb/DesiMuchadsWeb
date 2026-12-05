"use client";

import * as THREE from "three";
import {
  MOUSTACHE_3D_BODY,
  MOUSTACHE_3D_LEFT_QUILL,
  MOUSTACHE_3D_RIGHT_QUILL,
} from "@/components/hero/moustache3DData";
import {
  FinishPreset,
  FINISH_PRESETS,
  computeExplodedOffsets,
} from "@/lib/threeSceneConfig";
import {
  createBrushedMetalTexture,
  createContactShadowTexture,
  createObsidianGrainTexture,
} from "@/lib/threeWebglUtils";

function createShapeFromPoints(pts: [number, number][]): THREE.Shape {
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => {
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  return shape;
}

export interface OrbitalParticleSeed {
  radius: number;
  angle: number;
  speed: number;
  yBase: number;
  yAmp: number;
  scale: number;
  phase: number;
}

export interface StudioSculptureRig {
  root: THREE.Group;
  astrolabePivot: THREE.Group;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  orbitalDust: THREE.InstancedMesh;
  orbitalSeeds: OrbitalParticleSeed[];
  applyFinish: (preset: FinishPreset) => void;
  applyExploded: (progress: number) => void;
  updateOrbitalDust: (elapsed: number) => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

/**
 * Builds the 10-part composite Desi Muchads Royal Astrolabe & Moustache Crest sculpture.
 * Pivoted at bottom-center (y = 0) sitting flush on the architectural plinth with
 * soft radial contact shadow and >= 0.25 roughness contrast across adjacent parts.
 */
export function buildRoyalAstrolabeSculpture(
  maxAnisotropy: number,
  castShadows: boolean
): StudioSculptureRig {
  const disposablesGeo: THREE.BufferGeometry[] = [];
  const disposablesMat: THREE.Material[] = [];
  const disposablesTex: THREE.Texture[] = [];

  const brushedMap = createBrushedMetalTexture(maxAnisotropy);
  const obsidianMap = createObsidianGrainTexture(maxAnisotropy);
  const contactShadowTex = createContactShadowTexture();
  disposablesTex.push(brushedMap, obsidianMap, contactShadowTex);

  const initial = FINISH_PRESETS.gold;

  // Materials with deliberate roughness/metalness contrast across adjacent parts
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x151519,
    roughness: 0.78,
    metalness: 0.14,
    bumpMap: obsidianMap,
    bumpScale: 0.015,
  });

  const primaryMetalMat = new THREE.MeshPhysicalMaterial({
    color: initial.primaryColor,
    metalness: initial.primaryMetalness,
    roughness: initial.primaryRoughness,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
    anisotropy: 0.65,
    anisotropyRotation: Math.PI / 6,
    bumpMap: brushedMap,
    bumpScale: 0.008,
  });

  const quillMirrorMat = new THREE.MeshPhysicalMaterial({
    color: initial.quillColor,
    metalness: initial.quillMetalness,
    roughness: initial.quillRoughness,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });

  const satinRingMat = new THREE.MeshStandardMaterial({
    color: initial.ringColor,
    metalness: initial.ringMetalness,
    roughness: initial.ringRoughness,
    bumpMap: brushedMap,
    bumpScale: 0.012,
  });

  const coreStoneMat = new THREE.MeshStandardMaterial({
    color: initial.coreColor,
    metalness: 0.15,
    roughness: initial.coreRoughness,
    bumpMap: obsidianMap,
    bumpScale: 0.018,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  const gemLacquerMat = new THREE.MeshPhysicalMaterial({
    color: initial.gemColor,
    emissive: initial.gemEmissive,
    emissiveIntensity: 0.65,
    metalness: 0.18,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const shadowDiscMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  const dustMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.88,
    roughness: 0.22,
    emissive: 0x3b2a08,
    emissiveIntensity: 0.35,
  });

  disposablesMat.push(
    plinthMat,
    primaryMetalMat,
    quillMirrorMat,
    satinRingMat,
    coreStoneMat,
    gemLacquerMat,
    shadowDiscMat,
    dustMat
  );

  const root = new THREE.Group();
  root.name = "DesiMuchadsRoyalAstrolabe";

  // Grounding Contact Shadow Disc (offset +0.015 above floor y=0 to prevent Z-fighting)
  const shadowGeo = new THREE.CircleGeometry(2.15, 48);
  shadowGeo.rotateX(-Math.PI / 2);
  disposablesGeo.push(shadowGeo);
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowDiscMat);
  shadowDisc.position.y = 0.015;
  shadowDisc.renderOrder = 1;
  root.add(shadowDisc);

  // PART 1: Stepped Architectural Plinth Base (LatheGeometry, pivoted at y = 0)
  const plinthPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.48, 0.0),
    new THREE.Vector2(1.48, 0.12),
    new THREE.Vector2(1.36, 0.18),
    new THREE.Vector2(1.18, 0.18),
    new THREE.Vector2(1.12, 0.28),
    new THREE.Vector2(0.86, 0.34),
    new THREE.Vector2(0.0, 0.34),
  ];
  const plinthGeo = new THREE.LatheGeometry(plinthPoints, 48);
  disposablesGeo.push(plinthGeo);
  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.castShadow = castShadows;
  plinthMesh.receiveShadow = true;
  root.add(plinthMesh);

  // PART 2: Inlaid Brushed Brass Plinth Collar Ring (Torus seated cleanly on plinth step)
  const collarGeo = new THREE.TorusGeometry(1.14, 0.036, 18, 64);
  collarGeo.rotateX(Math.PI / 2);
  disposablesGeo.push(collarGeo);
  const collarMesh = new THREE.Mesh(collarGeo, primaryMetalMat);
  collarMesh.position.y = 0.24;
  collarMesh.castShadow = castShadows;
  root.add(collarMesh);

  // PART 3: Fluted Pedestal Stem & Cradle Column (LatheGeometry)
  const stemPoints = [
    new THREE.Vector2(0.0, 0.32),
    new THREE.Vector2(0.46, 0.32),
    new THREE.Vector2(0.32, 0.44),
    new THREE.Vector2(0.2, 0.62),
    new THREE.Vector2(0.24, 0.72),
    new THREE.Vector2(0.14, 0.78),
    new THREE.Vector2(0.0, 0.78),
  ];
  const stemGeo = new THREE.LatheGeometry(stemPoints, 32);
  disposablesGeo.push(stemGeo);
  const stemMesh = new THREE.Mesh(stemGeo, satinRingMat);
  stemMesh.castShadow = castShadows;
  stemMesh.receiveShadow = true;
  root.add(stemMesh);

  // Elevated Astrolabe Assembly Pivot
  const astrolabePivot = new THREE.Group();
  astrolabePivot.position.y = 1.62;
  root.add(astrolabePivot);

  // PART 4: Outer Meridian Gimbal Ring (Beveled ExtrudeGeometry ring)
  const outerRingShape = new THREE.Shape();
  outerRingShape.absarc(0, 0, 1.38, 0, Math.PI * 2, false);
  const outerRingHole = new THREE.Path();
  outerRingHole.absarc(0, 0, 1.24, 0, Math.PI * 2, true);
  outerRingShape.holes.push(outerRingHole);

  const outerRingGeo = new THREE.ExtrudeGeometry(outerRingShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.024,
    bevelThickness: 0.024,
    curveSegments: 56,
  });
  outerRingGeo.center();
  disposablesGeo.push(outerRingGeo);

  const outerRing = new THREE.Mesh(outerRingGeo, primaryMetalMat);
  outerRing.castShadow = castShadows;
  outerRing.receiveShadow = true;
  astrolabePivot.add(outerRing);

  // PART 5: Inner Counter-Tilted Equatorial Armillary Ring
  const innerRingGeo = new THREE.TorusGeometry(1.06, 0.044, 20, 64);
  disposablesGeo.push(innerRingGeo);
  const innerRing = new THREE.Mesh(innerRingGeo, satinRingMat);
  innerRing.rotation.set(0.46, 0.24, -0.18);
  innerRing.castShadow = castShadows;
  astrolabePivot.add(innerRing);

  // PART 6: Four Cardinal Sculpted Lotus Finials (LatheGeometry around Outer Meridian)
  const finialProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.068, 0.03),
    new THREE.Vector2(0.04, 0.11),
    new THREE.Vector2(0.072, 0.17),
    new THREE.Vector2(0.028, 0.24),
    new THREE.Vector2(0.0, 0.28),
  ];
  const finialGeo = new THREE.LatheGeometry(finialProfile, 20);
  disposablesGeo.push(finialGeo);

  const finialAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  const finialBaseRadius = 1.37;
  const finials: { mesh: THREE.Mesh; angle: number }[] = finialAngles.map((angle) => {
    const mesh = new THREE.Mesh(finialGeo, quillMirrorMat);
    mesh.position.set(
      Math.cos(angle) * finialBaseRadius,
      Math.sin(angle) * finialBaseRadius,
      0
    );
    mesh.rotation.z = angle - Math.PI / 2;
    mesh.castShadow = castShadows;
    astrolabePivot.add(mesh);
    return { mesh, angle };
  });

  // PART 7: Beveled Matte Obsidian Medallion Backing Disc
  const medallionProfile = [
    new THREE.Vector2(0.0, -0.06),
    new THREE.Vector2(0.84, -0.06),
    new THREE.Vector2(0.9, -0.02),
    new THREE.Vector2(0.9, 0.02),
    new THREE.Vector2(0.84, 0.06),
    new THREE.Vector2(0.0, 0.06),
  ];
  const medallionGeo = new THREE.LatheGeometry(medallionProfile, 48);
  medallionGeo.rotateX(Math.PI / 2);
  disposablesGeo.push(medallionGeo);
  const medallionMesh = new THREE.Mesh(medallionGeo, coreStoneMat);
  medallionMesh.position.z = -0.14;
  medallionMesh.receiveShadow = true;
  astrolabePivot.add(medallionMesh);

  // PART 8 & 9: Extruded Handlebar Moustache Crest + Twin Raised Mirror Quills
  const crestGroup = new THREE.Group();
  const quillsGroup = new THREE.Group();

  const extrudeSettings = {
    depth: 0.2,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.036,
    bevelThickness: 0.036,
  };

  const bodyGeo = new THREE.ExtrudeGeometry(
    createShapeFromPoints(MOUSTACHE_3D_BODY),
    extrudeSettings
  );
  const leftQuillGeo = new THREE.ExtrudeGeometry(
    createShapeFromPoints(MOUSTACHE_3D_LEFT_QUILL),
    { ...extrudeSettings, depth: 0.16, bevelSize: 0.028, bevelThickness: 0.028 }
  );
  const rightQuillGeo = new THREE.ExtrudeGeometry(
    createShapeFromPoints(MOUSTACHE_3D_RIGHT_QUILL),
    { ...extrudeSettings, depth: 0.16, bevelSize: 0.028, bevelThickness: 0.028 }
  );
  disposablesGeo.push(bodyGeo, leftQuillGeo, rightQuillGeo);

  const bodyMesh = new THREE.Mesh(bodyGeo, primaryMetalMat);
  const leftQuillMesh = new THREE.Mesh(leftQuillGeo, quillMirrorMat);
  const rightQuillMesh = new THREE.Mesh(rightQuillGeo, quillMirrorMat);

  bodyMesh.castShadow = castShadows;
  bodyMesh.receiveShadow = true;
  leftQuillMesh.castShadow = castShadows;
  rightQuillMesh.castShadow = castShadows;

  // Center moustache geometry precisely around local origin
  const measureGroup = new THREE.Group();
  measureGroup.add(bodyMesh, leftQuillMesh, rightQuillMesh);
  const bbox = new THREE.Box3().setFromObject(measureGroup);
  const center = new THREE.Vector3();
  bbox.getCenter(center);

  bodyMesh.position.sub(center);
  leftQuillMesh.position.sub(center);
  rightQuillMesh.position.sub(center);
  leftQuillMesh.position.z += 0.065;
  rightQuillMesh.position.z += 0.065;

  crestGroup.add(bodyMesh);
  quillsGroup.add(leftQuillMesh, rightQuillMesh);

  const emblemScale = 0.56;
  crestGroup.scale.setScalar(emblemScale);
  quillsGroup.scale.setScalar(emblemScale);
  crestGroup.position.z = 0.08;
  quillsGroup.position.z = 0.08;

  astrolabePivot.add(crestGroup);
  astrolabePivot.add(quillsGroup);

  // PART 10: Faceted Vermilion Enamel Crown Jewel Accent at Top Apex
  const gemGeo = new THREE.OctahedronGeometry(0.115, 0);
  gemGeo.scale(1.0, 1.38, 0.72);
  disposablesGeo.push(gemGeo);
  const gemMesh = new THREE.Mesh(gemGeo, gemLacquerMat);
  gemMesh.position.set(0, 1.31, 0.06);
  gemMesh.castShadow = castShadows;
  astrolabePivot.add(gemMesh);

  // INSTANCED ORBITAL STARDUST HALO (72 micro-faceted gems with per-instance scale & tint)
  const dustCount = 72;
  const dustGeo = new THREE.OctahedronGeometry(0.032, 0);
  disposablesGeo.push(dustGeo);
  const orbitalDust = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
  orbitalDust.frustumCulled = false;

  const palette = [0xf3e5ab, 0xd4af37, 0xffffff, 0xee5520];
  const orbitalSeeds: OrbitalParticleSeed[] = [];
  for (let i = 0; i < dustCount; i++) {
    const t = i / dustCount;
    const radius = 1.75 + ((i * 37) % 100) / 100 * 1.45;
    const angle = t * Math.PI * 2 + (i % 5) * 0.14;
    const speed = (i % 2 === 0 ? 1 : -1) * (0.08 + ((i * 19) % 10) * 0.012);
    const yBase = 0.55 + ((i * 29) % 100) / 100 * 2.25;
    const yAmp = 0.08 + ((i * 13) % 10) * 0.014;
    // Per-instance scale variation (±15% around base)
    const scale = 0.85 + ((i * 41) % 30) / 100;
    const phase = i * 0.73;

    orbitalSeeds.push({ radius, angle, speed, yBase, yAmp, scale, phase });
    _tempColor.setHex(palette[i % palette.length]);
    orbitalDust.setColorAt(i, _tempColor);
  }
  if (orbitalDust.instanceColor) {
    orbitalDust.instanceColor.needsUpdate = true;
  }
  root.add(orbitalDust);

  const updateOrbitalDust = (elapsed: number) => {
    for (let i = 0; i < dustCount; i++) {
      const s = orbitalSeeds[i];
      const a = s.angle + elapsed * s.speed;
      _dummy.position.set(
        Math.cos(a) * s.radius,
        s.yBase + Math.sin(elapsed * 0.9 + s.phase) * s.yAmp,
        Math.sin(a) * s.radius
      );
      _dummy.rotation.set(elapsed * 0.7 + s.phase, elapsed * 0.9 + s.phase, 0);
      _dummy.scale.setScalar(s.scale);
      _dummy.updateMatrix();
      orbitalDust.setMatrixAt(i, _dummy.matrix);
    }
    orbitalDust.instanceMatrix.needsUpdate = true;
  };
  updateOrbitalDust(0);
  orbitalDust.computeBoundingSphere();

  const applyFinish = (preset: FinishPreset) => {
    primaryMetalMat.color.setHex(preset.primaryColor);
    primaryMetalMat.metalness = preset.primaryMetalness;
    primaryMetalMat.roughness = preset.primaryRoughness;

    quillMirrorMat.color.setHex(preset.quillColor);
    quillMirrorMat.metalness = preset.quillMetalness;
    quillMirrorMat.roughness = preset.quillRoughness;

    satinRingMat.color.setHex(preset.ringColor);
    satinRingMat.metalness = preset.ringMetalness;
    satinRingMat.roughness = preset.ringRoughness;

    coreStoneMat.color.setHex(preset.coreColor);
    coreStoneMat.roughness = preset.coreRoughness;

    gemLacquerMat.color.setHex(preset.gemColor);
    gemLacquerMat.emissive.setHex(preset.gemEmissive);
  };

  const applyExploded = (progress: number) => {
    const o = computeExplodedOffsets(progress);
    plinthMesh.position.y = o.plinthY;
    collarMesh.position.y = 0.24 + o.collarY;
    stemMesh.position.y = o.stemY;
    outerRing.scale.setScalar(o.outerRingScale);
    innerRing.rotation.x = 0.46 + o.innerRingRotOffset;
    medallionMesh.position.z = -0.14 + o.medallionZ;
    crestGroup.position.z = 0.08 + o.crestZ;
    quillsGroup.position.z = 0.08 + o.quillsZ;
    gemMesh.position.y = 1.31 + o.gemY;

    const r = finialBaseRadius + o.finialRadiusOffset;
    for (let i = 0; i < finials.length; i++) {
      const f = finials[i];
      f.mesh.position.x = Math.cos(f.angle) * r;
      f.mesh.position.y = Math.sin(f.angle) * r;
    }
  };

  const dispose = () => {
    disposablesGeo.forEach((g) => g.dispose());
    disposablesMat.forEach((m) => m.dispose());
    disposablesTex.forEach((t) => t.dispose());
  };

  return {
    root,
    astrolabePivot,
    outerRing,
    innerRing,
    orbitalDust,
    orbitalSeeds,
    applyFinish,
    applyExploded,
    updateOrbitalDust,
    dispose,
  };
}
