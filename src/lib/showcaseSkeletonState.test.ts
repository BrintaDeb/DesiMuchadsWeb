import test from "node:test";
import assert from "node:assert/strict";
import {
  buildShowcaseMediaKey,
  getShowcaseSafetyTimeoutMs,
  resolveShowcaseSkeletonVariant,
  shouldShowShowcaseSkeleton,
} from "./showcaseSkeletonState";

test("resolveShowcaseSkeletonVariant maps each asset type and studio reel state accurately", () => {
  assert.equal(resolveShowcaseSkeletonVariant("internal_app", false), "storefront");
  assert.equal(resolveShowcaseSkeletonVariant("external_app", false), "storefront");
  assert.equal(resolveShowcaseSkeletonVariant("internal_app", true), "reel");
  assert.equal(resolveShowcaseSkeletonVariant("video_reel", false), "reel");
  assert.equal(resolveShowcaseSkeletonVariant("visual_showcase", false), "artwork");
  assert.equal(resolveShowcaseSkeletonVariant("canva_deck", false), "deck");
});

test("buildShowcaseMediaKey changes whenever project, mode, device, or reload count changes", () => {
  const base = buildShowcaseMediaKey({
    projectId: 101,
    assetType: "external_app",
    deviceMode: "desktop",
    previewMode: "experience",
    reloadCount: 0,
  });
  const reloaded = buildShowcaseMediaKey({
    projectId: 101,
    assetType: "external_app",
    deviceMode: "desktop",
    previewMode: "experience",
    reloadCount: 1,
  });
  const mobile = buildShowcaseMediaKey({
    projectId: 101,
    assetType: "external_app",
    deviceMode: "mobile",
    previewMode: "experience",
    reloadCount: 0,
  });
  const reel = buildShowcaseMediaKey({
    projectId: 101,
    assetType: "external_app",
    deviceMode: "desktop",
    previewMode: "reel",
    reloadCount: 0,
  });

  assert.equal(base, "101:external_app:desktop:experience:0");
  assert.notEqual(base, reloaded);
  assert.notEqual(base, mobile);
  assert.notEqual(base, reel);
});

test("shouldShowShowcaseSkeleton respects external loading prop, readiness, and safety timeout", () => {
  assert.equal(
    shouldShowShowcaseSkeleton({ isLoadingProp: true, mediaReady: true, timedOut: true }),
    true
  );
  assert.equal(
    shouldShowShowcaseSkeleton({ isLoadingProp: false, mediaReady: false, timedOut: false }),
    true
  );
  assert.equal(
    shouldShowShowcaseSkeleton({ isLoadingProp: false, mediaReady: true, timedOut: false }),
    false
  );
  assert.equal(
    shouldShowShowcaseSkeleton({ isLoadingProp: false, mediaReady: false, timedOut: true }),
    false
  );
});

test("getShowcaseSafetyTimeoutMs returns bounded positive fallbacks per asset class", () => {
  assert.ok(getShowcaseSafetyTimeoutMs("external_app") >= 2500);
  assert.ok(getShowcaseSafetyTimeoutMs("internal_app") >= 2000);
  assert.ok(getShowcaseSafetyTimeoutMs("visual_showcase") >= 1500);
});
