import test from "node:test";
import assert from "node:assert/strict";
import { AGENCY_PROJECTS } from "../data/projectsData";
import {
  buildDossierHighlights,
  computeModalNavState,
  shouldHandleModalArrowKey,
  wrapProjectIndex,
} from "./projectModalNav";

test("wrapProjectIndex wraps negative and overflowing indices cleanly", () => {
  assert.equal(wrapProjectIndex(-1, 10), 9);
  assert.equal(wrapProjectIndex(10, 10), 0);
  assert.equal(wrapProjectIndex(12, 5), 2);
  assert.equal(wrapProjectIndex(3, 0), 0);
  assert.equal(wrapProjectIndex(Number.NaN, 4), 0);
});

test("computeModalNavState produces accurate counters and wrap-around neighbors", () => {
  const subset = AGENCY_PROJECTS.slice(0, 4);
  const first = computeModalNavState(subset, subset[0]);
  assert.equal(first.currentIndex, 0);
  assert.equal(first.total, 4);
  assert.equal(first.positionLabel, "01 / 04");
  assert.equal(first.hasMultiple, true);
  assert.equal(first.prevIndex, 3);
  assert.equal(first.nextIndex, 1);

  const empty = computeModalNavState([], null);
  assert.equal(empty.hasMultiple, false);
  assert.equal(empty.positionLabel, "00 / 00");
});

test("shouldHandleModalArrowKey allows arrows globally in modal and ignores form inputs", () => {
  assert.equal(shouldHandleModalArrowKey("ArrowLeft", "DIV", false), "prev");
  assert.equal(shouldHandleModalArrowKey("ArrowRight", "BUTTON", false), "next");
  assert.equal(shouldHandleModalArrowKey("ArrowLeft", "INPUT", false), null);
  assert.equal(shouldHandleModalArrowKey("ArrowRight", "TEXTAREA", false), null);
  assert.equal(shouldHandleModalArrowKey("ArrowRight", "DIV", true), null);
  assert.equal(shouldHandleModalArrowKey("Enter", "DIV", false), null);
});

test("buildDossierHighlights returns 4 structured executive highlight metrics", () => {
  const sample = AGENCY_PROJECTS[0];
  const highlights = buildDossierHighlights(sample);
  assert.equal(highlights.length, 4);
  assert.equal(highlights[0].label, "Headline Lift");
  assert.equal(highlights[0].value, sample.heroStat || "Verified Launch");
  assert.equal(highlights[3].value, `${sample.techStack.length} Technologies`);
});
