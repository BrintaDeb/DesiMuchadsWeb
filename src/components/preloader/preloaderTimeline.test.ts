import test from "node:test";
import assert from "node:assert/strict";
import {
  computeLoaderProgress,
  formatLoaderPercent,
  getLoaderPhase,
  shouldBypassPreloader,
  DEFAULT_DURATION_MS,
  REDUCED_MOTION_DURATION_MS,
} from "./preloaderTimeline";

test("computeLoaderProgress starts at 0 and reaches 1 when assets are ready", () => {
  assert.equal(computeLoaderProgress(0, { assetsReady: true }), 0);
  const mid = computeLoaderProgress(DEFAULT_DURATION_MS * 0.5, { assetsReady: true });
  assert.ok(mid > 0.5 && mid < 0.95, `expected realistic mid progress, got ${mid}`);
  assert.equal(computeLoaderProgress(DEFAULT_DURATION_MS, { assetsReady: true }), 1);
  assert.equal(computeLoaderProgress(DEFAULT_DURATION_MS + 500, { assetsReady: true }), 1);
});

test("computeLoaderProgress holds at 0.94 when assets are pending until maxWaitMs", () => {
  const held = computeLoaderProgress(DEFAULT_DURATION_MS, {
    assetsReady: false,
    maxWaitMs: 2600,
  });
  assert.equal(held, 0.94);

  const released = computeLoaderProgress(2600, {
    assetsReady: false,
    maxWaitMs: 2600,
  });
  assert.equal(released, 1);
});

test("computeLoaderProgress never moves backwards (monotonic)", () => {
  const progressed = computeLoaderProgress(400, {
    assetsReady: true,
    previousProgress: 0.72,
  });
  assert.equal(progressed, 0.72);
});

test("computeLoaderProgress compresses cleanly under reducedMotion", () => {
  assert.equal(
    computeLoaderProgress(REDUCED_MOTION_DURATION_MS, {
      reducedMotion: true,
      assetsReady: true,
    }),
    1
  );
});

test("getLoaderPhase transitions cleanly across drawing -> revealing -> settled -> exiting", () => {
  assert.equal(getLoaderPhase(0.1, false), "drawing");
  assert.equal(getLoaderPhase(0.6, false), "revealing");
  assert.equal(getLoaderPhase(1, false), "settled");
  assert.equal(getLoaderPhase(0.2, true), "exiting");
});

test("formatLoaderPercent returns crisp zero-padded tabular figures", () => {
  assert.equal(formatLoaderPercent(0), "00");
  assert.equal(formatLoaderPercent(0.07), "07");
  assert.equal(formatLoaderPercent(0.584), "58");
  assert.equal(formatLoaderPercent(1), "100");
  assert.equal(formatLoaderPercent(-0.4), "00");
  assert.equal(formatLoaderPercent(1.4), "100");
});

test("shouldBypassPreloader detects autostart query and section hashes", () => {
  assert.equal(shouldBypassPreloader("", ""), false);
  assert.equal(shouldBypassPreloader("?foo=bar", ""), false);
  assert.equal(shouldBypassPreloader("?autostart=1", ""), true);
  assert.equal(shouldBypassPreloader("?skipIntro=1", ""), true);
  assert.equal(shouldBypassPreloader("", "#work"), true);
  assert.equal(shouldBypassPreloader("", "#"), false);
});
