import test from "node:test";
import assert from "node:assert/strict";
import {
  appendSealImprint,
  computeCardTilt,
  formatAnimatedMetric,
  resolveActiveTimelineChapter,
} from "./aboutMotion";

test("computeCardTilt returns centered neutral tilt at midpoint and bounded extremes at corners", () => {
  const rect = { left: 100, top: 200, width: 200, height: 100 };

  assert.deepEqual(computeCardTilt(200, 250, rect, 12), {
    rotateX: 0,
    rotateY: 0,
    spotX: 50,
    spotY: 50,
  });

  assert.deepEqual(computeCardTilt(300, 200, rect, 10), {
    rotateX: 10,
    rotateY: 10,
    spotX: 100,
    spotY: 0,
  });

  assert.deepEqual(computeCardTilt(0, 500, rect, 10), {
    rotateX: -10,
    rotateY: -10,
    spotX: 0,
    spotY: 100,
  });

  assert.deepEqual(computeCardTilt(150, 220, { left: 0, top: 0, width: 0, height: 100 }, 10), {
    rotateX: 0,
    rotateY: 0,
    spotX: 50,
    spotY: 50,
  });
});

test("resolveActiveTimelineChapter prioritizes valid manual chapter and maps scroll progress deterministically", () => {
  assert.equal(resolveActiveTimelineChapter(0.0, null, 4), 0);
  assert.equal(resolveActiveTimelineChapter(0.35, null, 4), 1);
  assert.equal(resolveActiveTimelineChapter(0.72, null, 4), 2);
  assert.equal(resolveActiveTimelineChapter(1.0, null, 4), 3);

  assert.equal(resolveActiveTimelineChapter(0.05, 2, 4), 2);
  assert.equal(resolveActiveTimelineChapter(0.05, 99, 4), 3);
  assert.equal(resolveActiveTimelineChapter(0.95, -2, 4), 0);
});

test("formatAnimatedMetric formats decimal and integer studio metrics accurately", () => {
  assert.equal(
    formatAnimatedMetric({ target: 5.8, decimals: 1, suffix: "X" }, 0),
    "0.0X"
  );
  assert.equal(
    formatAnimatedMetric({ target: 5.8, decimals: 1, suffix: "X" }, 1),
    "5.8X"
  );
  assert.equal(
    formatAnimatedMetric({ target: 33, decimals: 0, suffix: "+" }, 1),
    "33+"
  );
  assert.equal(
    formatAnimatedMetric({ target: 100, decimals: 0, suffix: "%" }, 0.5),
    "88%"
  );
  assert.equal(
    formatAnimatedMetric({ target: 99, decimals: 0, suffix: "" }, 1.2),
    "99"
  );
});

test("appendSealImprint clamps coordinates inside pad and enforces max imprint cap", () => {
  let list = appendSealImprint([], 2, 99, 1, 3);
  assert.equal(list.length, 1);
  assert.equal(list[0].xPercent, 14);
  assert.equal(list[0].yPercent, 82);

  list = appendSealImprint(list, 50, 50, 2, 3);
  list = appendSealImprint(list, 60, 40, 3, 3);
  list = appendSealImprint(list, 70, 30, 4, 3);

  assert.equal(list.length, 3);
  assert.deepEqual(
    list.map((i) => i.id),
    [2, 3, 4]
  );
});
