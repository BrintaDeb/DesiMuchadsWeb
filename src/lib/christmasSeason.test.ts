import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  CHRISTMAS_HOME_LOGO,
  CHRISTMAS_LOGO_END_ISO,
  CHRISTMAS_LOGO_END_MS,
  STANDARD_HOME_LOGO,
  WINTER_END_ISO,
  WINTER_END_MS,
  computeBrushStrength,
  computeSnowfallConfig,
  getRemainingChristmasMs,
  getRemainingWinterMs,
  isChristmasSeasonActive,
  isWinterSeasonActive,
  resolveHomeLogoAsset,
  stepSnowPuff,
  stepSnowflake,
  type SnowPuffParticle,
  type SnowflakeParticle,
} from "./christmasSeason";

test("Christmas logo ends 30 Dec 2026 01:00 AM IST while winter snow continues until 20 Feb 2027", () => {
  assert.equal(CHRISTMAS_LOGO_END_ISO, "2026-12-30T01:00:00+05:30");
  assert.equal(
    new Date(CHRISTMAS_LOGO_END_MS).toISOString(),
    "2026-12-29T19:30:00.000Z"
  );
  assert.equal(WINTER_END_ISO, "2027-02-20T01:00:00+05:30");
  assert.equal(
    new Date(WINTER_END_MS).toISOString(),
    "2027-02-19T19:30:00.000Z"
  );

  const dec29 = Date.parse("2026-12-30T00:59:59+05:30");
  const dec30Cutoff = Date.parse("2026-12-30T01:00:00+05:30");
  const jan15 = Date.parse("2027-01-15T12:00:00+05:30");
  const feb19 = Date.parse("2027-02-20T00:59:59+05:30");
  const feb20Cutoff = Date.parse("2027-02-20T01:00:00+05:30");

  assert.equal(isChristmasSeasonActive(dec29), true);
  assert.equal(getRemainingChristmasMs(dec29), 1000);
  assert.equal(isChristmasSeasonActive(dec30Cutoff), false);
  assert.equal(isChristmasSeasonActive(jan15), false);

  assert.equal(isWinterSeasonActive(dec30Cutoff), true);
  assert.equal(isWinterSeasonActive(jan15), true);
  assert.equal(isWinterSeasonActive(feb19), true);
  assert.equal(getRemainingWinterMs(feb19), 1000);
  assert.equal(isWinterSeasonActive(feb20Cutoff), false);
  assert.equal(getRemainingWinterMs(feb20Cutoff), 0);
  assert.equal(isWinterSeasonActive(Number.NaN), false);
});

test("resolveHomeLogoAsset switches cleanly and all Christmas & winter PNG assets exist", () => {
  const during = Date.parse("2026-12-24T12:00:00+05:30");
  const after = Date.parse("2026-12-30T01:00:00+05:30");

  assert.deepEqual(resolveHomeLogoAsset(during), CHRISTMAS_HOME_LOGO);
  assert.deepEqual(resolveHomeLogoAsset(after), STANDARD_HOME_LOGO);

  const publicDir = path.join(process.cwd(), "public");
  for (const rel of [
    "christmas-moustache-logo.png",
    "christmas-moustache-logo@2x.png",
    "winter/snow-pile-footer.png",
    "winter/snow-corner-right.png",
    "winter/snow-corner-left.png",
    "winter/snow-grain-tile.png",
  ]) {
    const stat = fs.statSync(path.join(publicDir, rel));
    assert.ok(stat.size > 2_000, `${rel} should be a non-empty PNG`);
  }
});

test("computeSnowfallConfig respects reduced motion and scales down on phones", () => {
  const reduced = computeSnowfallConfig(1440, false, true);
  assert.equal(reduced.enabled, false);
  assert.equal(reduced.flakeCount, 0);

  const phone = computeSnowfallConfig(390, true, false);
  const tablet = computeSnowfallConfig(820, true, false);
  const desktop = computeSnowfallConfig(1440, false, false);

  assert.equal(phone.enabled, true);
  assert.equal(phone.maxDpr, 1);
  assert.ok(phone.flakeCount < tablet.flakeCount);
  assert.ok(tablet.flakeCount < desktop.flakeCount);
  assert.ok(desktop.flakeCount <= 72, "snowfall should remain light and airy");
});

test("stepSnowflake advances gently and wraps cleanly around viewport bounds", () => {
  const flake: SnowflakeParticle = {
    x: 100,
    y: 50,
    radius: 3,
    baseSpeedY: 36,
    driftX: 2,
    swayAmp: 8,
    swayFreq: 0.7,
    phase: 0.4,
    opacity: 0.5,
    twinkleFreq: 1.1,
    rotation: 0,
    spin: 0.2,
    layer: "mid",
    isCrystal: false,
  };

  stepSnowflake(flake, 0.04, 1.5, 1000, 600, 14, 1);
  assert.ok(flake.y > 50, "flake should descend smoothly");
  assert.ok(Number.isFinite(flake.x), "flake x should remain finite");
  assert.ok(flake.rotation > 0, "flake should subtly rotate");

  flake.y = 650;
  flake.x = 1040;
  stepSnowflake(flake, 0.02, 2.0, 1000, 600, 0, 1);
  assert.ok(flake.y < 0, "flake crossing bottom should re-enter above top");
  assert.ok(flake.x >= 0 && flake.x <= 1000, "wrapped x stays inside viewport");
});

test("stepSnowPuff and computeBrushStrength produce bounded interactive powder physics", () => {
  const puff: SnowPuffParticle = {
    x: 200,
    y: 300,
    vx: 25,
    vy: -60,
    radius: 2.6,
    life: 0,
    maxLife: 0.8,
    opacity: 0.85,
  };

  assert.equal(stepSnowPuff(puff, 0.04, 10), true);
  assert.ok(puff.y < 300, "fresh puff tosses upward before settling");
  assert.ok(puff.x > 200, "puff drifts horizontally");

  assert.equal(stepSnowPuff({ ...puff, life: 0.79 }, 0.05, 10), false);
  assert.ok(computeBrushStrength(0) > 0.2);
  assert.ok(computeBrushStrength(500) <= 0.63);
});
