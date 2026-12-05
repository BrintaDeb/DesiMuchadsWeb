import test from "node:test";
import assert from "node:assert/strict";
import {
  CAMERA_PRESETS,
  FINISH_PRESETS,
  LIGHTING_MOOD_PRESETS,
  computeDampFactor,
  computeExplodedOffsets,
  getRouteAtmospherePreset,
  isSoftwareWebGLRendererString,
} from "./threeSceneConfig";

test("getRouteAtmospherePreset maps major website routes deterministically", () => {
  assert.equal(getRouteAtmospherePreset("/").id, "home");
  assert.equal(getRouteAtmospherePreset("/work").id, "work");
  assert.equal(getRouteAtmospherePreset("/work/north-6-agartala").id, "work");
  assert.equal(getRouteAtmospherePreset("/services/web-development").id, "services");
  assert.equal(getRouteAtmospherePreset("/about").id, "about");
  assert.equal(getRouteAtmospherePreset("/contact").id, "contact");
});

test("computeDampFactor returns bounded frame-rate independent interpolation factors", () => {
  assert.equal(computeDampFactor(6, 0), 0);
  const f16 = computeDampFactor(6, 0.016);
  const f32 = computeDampFactor(6, 0.032);
  assert.ok(f16 > 0 && f16 < f32 && f32 < 1);
  // Clamps large frame spikes cleanly
  assert.equal(computeDampFactor(6, 2.5), computeDampFactor(6, 0.1));
});

test("computeExplodedOffsets clamps input and separates sculpture assemblies monotonically", () => {
  const assembled = computeExplodedOffsets(0);
  assert.equal(assembled.plinthY, 0);
  assert.equal(assembled.crestZ, 0);
  assert.equal(assembled.quillsZ, 0);
  assert.equal(assembled.outerRingScale, 1);

  const half = computeExplodedOffsets(0.5);
  const full = computeExplodedOffsets(1);
  assert.ok(full.crestZ > half.crestZ && half.crestZ > 0);
  assert.ok(full.quillsZ > full.crestZ);
  assert.ok(full.medallionZ < 0);
  assert.deepEqual(computeExplodedOffsets(2.5), full);
  assert.deepEqual(computeExplodedOffsets(-1), assembled);
});

test("material presets maintain >= 0.25 roughness contrast between adjacent brushed metal and matte core", () => {
  for (const preset of Object.values(FINISH_PRESETS)) {
    assert.ok(
      Math.abs(preset.coreRoughness - preset.primaryRoughness) >= 0.25,
      `${preset.id} primary vs core roughness contrast too small`
    );
    assert.ok(
      Math.abs(preset.ringRoughness - preset.primaryRoughness) >= 0.25,
      `${preset.id} primary vs ring roughness contrast too small`
    );
  }
  assert.ok(LIGHTING_MOOD_PRESETS.studio.exposure >= 1.0);
  assert.equal(CAMERA_PRESETS.hero.position.length, 3);
});

test("isSoftwareWebGLRendererString detects software renderers and allows hardware GPUs", () => {
  assert.equal(isSoftwareWebGLRendererString("Google SwiftShader"), true);
  assert.equal(isSoftwareWebGLRendererString("llvmpipe (LLVM 15.0.7, 256 bits)"), true);
  assert.equal(isSoftwareWebGLRendererString("Microsoft Basic Render Driver"), true);
  assert.equal(isSoftwareWebGLRendererString("ANGLE (Apple, Apple M3 Pro, OpenGL 4.1)"), false);
  assert.equal(isSoftwareWebGLRendererString("NVIDIA GeForce RTX 4080"), false);
});
