import test from "node:test";
import assert from "node:assert/strict";
import {
  computeCircularOffset,
  computeDrumSlideMetrics,
  computePointerParallax3D,
  computeCoverflow3DTransform,
} from "./workCarousel3D";

test("computeCircularOffset picks shortest signed wrap-around path", () => {
  assert.equal(computeCircularOffset(0, 0, 10), 0);
  assert.equal(computeCircularOffset(1, 0, 10), 1);
  assert.equal(computeCircularOffset(9, 0, 10), -1);
  assert.equal(computeCircularOffset(0, 9, 10), 1);
  assert.equal(computeCircularOffset(0, 0, 1), 0);
});

test("computeDrumSlideMetrics elevates center slide and fades rear slides", () => {
  const center = computeDrumSlideMetrics(1);
  const side = computeDrumSlideMetrics(0.6);
  const rear = computeDrumSlideMetrics(-0.8);

  assert.equal(center.frontFactor, 1);
  assert.ok(center.scale > 1.04, "Center slide pops forward subtly");
  assert.ok(center.radialPop > 0.15, "Center slide gets radial Z-pop");
  assert.ok(center.borderGlow > 0.8, "Center slide highlights gilded rim");
  assert.equal(center.opacity, 1);

  assert.equal(side.frontFactor, 0);
  assert.equal(side.opacity, 1);

  assert.ok(rear.opacity < 0.25, "Rear slides fade smoothly for depth separation");
  assert.ok(rear.opacity >= 0.06, "Rear slides never drop to harsh zero pop-in");
});

test("computePointerParallax3D clamps extreme pointer values safely", () => {
  const neutral = computePointerParallax3D(0, 0);
  assert.deepEqual(neutral, { camX: 0, camY: 0, tiltDeltaDeg: 0 });

  const clampedRight = computePointerParallax3D(5, -5);
  assert.equal(clampedRight.camX, 0.34);
  assert.equal(clampedRight.camY, 0.22);
  assert.equal(clampedRight.tiltDeltaDeg, -3.2);
});

test("computeCoverflow3DTransform preserves 3D perspective depth for non-WebGL fallback", () => {
  const center = computeCoverflow3DTransform(2, 2, 8, false);
  const next = computeCoverflow3DTransform(3, 2, 8, false);
  const prev = computeCoverflow3DTransform(1, 2, 8, false);

  assert.equal(center.rotateYDeg, 0);
  assert.ok(center.translateZ > 0);
  assert.equal(center.scale, 1);

  assert.ok(next.rotateYDeg < 0, "Right flank angles inward in 3D");
  assert.ok(prev.rotateYDeg > 0, "Left flank angles inward symmetrically in 3D");
  assert.ok(next.translateZ < 0 && prev.translateZ < 0);
});
