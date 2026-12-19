import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  detectPerformanceTier,
  getAdaptiveCarouselConfig,
  shouldHandleGlobalArrowKey,
  quantizeScrollThreshold,
} from "./devicePerformance";

describe("devicePerformance utilities", () => {
  it("classifies Save-Data or reduced-motion devices as lite", () => {
    assert.equal(
      detectPerformanceTier({
        hardwareConcurrency: 8,
        deviceMemory: 8,
        saveData: true,
        isCoarsePointer: false,
        viewportWidth: 1440,
      }),
      "lite"
    );
    assert.equal(
      detectPerformanceTier({
        hardwareConcurrency: 8,
        deviceMemory: 8,
        prefersReducedMotion: true,
        isCoarsePointer: false,
        viewportWidth: 1440,
      }),
      "lite"
    );
  });

  it("classifies simple/budget phones as lite and flagship phones as balanced", () => {
    assert.equal(
      detectPerformanceTier({
        hardwareConcurrency: 4,
        deviceMemory: 2,
        isCoarsePointer: true,
        viewportWidth: 390,
      }),
      "lite"
    );
    assert.equal(
      detectPerformanceTier({
        hardwareConcurrency: 8,
        deviceMemory: 6,
        isCoarsePointer: true,
        viewportWidth: 360,
      }),
      "lite"
    );
    assert.equal(
      detectPerformanceTier({
        hardwareConcurrency: 6,
        deviceMemory: 6,
        isCoarsePointer: true,
        viewportWidth: 390,
      }),
      "balanced"
    );
  });

  it("classifies capable desktops as full", () => {
    assert.equal(
      detectPerformanceTier({
        hardwareConcurrency: 8,
        deviceMemory: 16,
        isCoarsePointer: false,
        viewportWidth: 1440,
      }),
      "full"
    );
  });

  it("scales 3D carousel textures and CSS 3D fallback safely by tier", () => {
    const lite = getAdaptiveCarouselConfig("lite", 4, 4);
    assert.equal(lite.preferCss3D, true);
    assert.equal(lite.maxDpr, 1);
    assert.equal(lite.texW, 512);

    const balanced = getAdaptiveCarouselConfig("balanced", 4, 4);
    assert.equal(balanced.preferCss3D, false);
    assert.equal(balanced.texW, 384);
    assert.equal(balanced.maxDpr, 1);
    assert.equal(balanced.eagerImageRadius, 2);

    const full = getAdaptiveCarouselConfig("full", 4, 4);
    assert.equal(full.preferCss3D, false);
    assert.equal(full.texW, 768);
    assert.equal(full.texH, 768);
    assert.ok(full.maxDpr <= 1.75);
  });

  it("blocks carousel arrow keys when dialogs are open, section is offscreen, or typing in inputs", () => {
    assert.equal(
      shouldHandleGlobalArrowKey({
        targetTagName: "INPUT",
        hasOpenDialog: false,
        sectionInView: true,
      }),
      false
    );
    assert.equal(
      shouldHandleGlobalArrowKey({
        targetTagName: "DIV",
        isContentEditable: true,
        hasOpenDialog: false,
        sectionInView: true,
      }),
      false
    );
    assert.equal(
      shouldHandleGlobalArrowKey({
        targetTagName: "BODY",
        hasOpenDialog: true,
        sectionInView: true,
      }),
      false
    );
    assert.equal(
      shouldHandleGlobalArrowKey({
        targetTagName: "BODY",
        hasOpenDialog: false,
        sectionInView: false,
      }),
      false
    );
    assert.equal(
      shouldHandleGlobalArrowKey({
        targetTagName: "BODY",
        hasOpenDialog: false,
        sectionInView: true,
      }),
      true
    );
  });

  it("quantizes scroll position cleanly around compact threshold", () => {
    assert.equal(quantizeScrollThreshold(0, 260), 0);
    assert.equal(quantizeScrollThreshold(120, 260), 0);
    assert.equal(quantizeScrollThreshold(259, 260), 0);
    assert.equal(quantizeScrollThreshold(260, 260), 260);
    assert.equal(quantizeScrollThreshold(1450, 260), 260);
    assert.equal(quantizeScrollThreshold(-50, 260), 0);
  });
});
