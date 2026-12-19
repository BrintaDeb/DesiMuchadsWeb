import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  CURSOR_MOUSTACHES,
  MOUSTACHE_FINISHES,
  DEFAULT_SWAP_DISTANCE_PX,
  advanceMoustacheCursorState,
  computeCursorTiltDeg,
  getMoustacheFinish,
} from "./moustacheCursor";

test("CURSOR_MOUSTACHES includes all 16 authentic silhouettes with valid public files and finishes", () => {
  assert.equal(CURSOR_MOUSTACHES.length, 16);

  const ids = new Set<string>();
  const finishesUsed = new Set<string>();
  for (const item of CURSOR_MOUSTACHES) {
    assert.ok(item.id.length > 0);
    assert.ok(item.name.length > 0);
    assert.ok(item.src.startsWith("/art/cursor-moustaches/moustache-"));
    assert.ok(item.scale >= 0.8 && item.scale <= 1.15);
    assert.ok(item.finishId in MOUSTACHE_FINISHES);
    ids.add(item.id);
    finishesUsed.add(item.finishId);

    const diskPath = path.join(process.cwd(), "public", item.src.replace(/^\//, ""));
    assert.equal(fs.existsSync(diskPath), true, `Missing moustache asset: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 200, `Moustache asset should be non-empty: ${diskPath}`);
  }
  assert.equal(ids.size, 16);
  assert.ok(finishesUsed.size >= 4, "Should rotate across multiple luxury metallic finishes");
});

test("advanceMoustacheCursorState ignores tiny jitter and cycles through all 16 designs cleanly", () => {
  let state = { index: 0, distanceAccum: 0 };

  const jitter = advanceMoustacheCursorState(state, 0.5, 0.5);
  assert.equal(jitter.changed, false);
  assert.equal(jitter.index, 0);
  assert.equal(jitter.distanceAccum, 0);

  const partial = advanceMoustacheCursorState(state, 40, 0);
  assert.equal(partial.changed, false);
  assert.equal(partial.index, 0);
  assert.equal(partial.distanceAccum, 40);

  const visited: number[] = [0];
  state = { index: 0, distanceAccum: 0 };
  for (let step = 0; step < CURSOR_MOUSTACHES.length; step++) {
    const next = advanceMoustacheCursorState(state, DEFAULT_SWAP_DISTANCE_PX, 0);
    assert.equal(next.changed, true);
    state = { index: next.index, distanceAccum: next.distanceAccum };
    visited.push(next.index);
  }

  assert.deepEqual(
    visited,
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]
  );
});

test("advanceMoustacheCursorState caps large single-frame jumps to one design step so no silhouette is skipped", () => {
  const result = advanceMoustacheCursorState({ index: 2, distanceAccum: 0 }, 900, 0);
  assert.equal(result.changed, true);
  assert.equal(result.index, 3);
  assert.ok(result.distanceAccum >= 0 && result.distanceAccum < DEFAULT_SWAP_DISTANCE_PX);
});

test("computeCursorTiltDeg clamps horizontal velocity cleanly to gentle poised tilt", () => {
  assert.equal(computeCursorTiltDeg(0), 0);
  assert.equal(computeCursorTiltDeg(Number.NaN), 0);
  assert.equal(computeCursorTiltDeg(200), 8.5);
  assert.equal(computeCursorTiltDeg(-200), -8.5);
  assert.ok(computeCursorTiltDeg(10) > 0 && computeCursorTiltDeg(10) < 8.5);
});

test("getMoustacheFinish resolves gradient metadata for every design", () => {
  for (const design of CURSOR_MOUSTACHES) {
    const finish = getMoustacheFinish(design);
    assert.ok(finish.gradient.includes("linear-gradient"));
    assert.ok(finish.label.length > 0);
  }
});
