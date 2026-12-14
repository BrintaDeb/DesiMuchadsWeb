import test from "node:test";
import assert from "node:assert/strict";
import {
  VELVET_PALETTE,
  VELVET_BACKGROUND_LAYERS,
  contrastRatio,
  computeVelvetLightPercent,
  hasIntactGoldenArtAndVelvet,
  parseHexRgb,
} from "./velvetPalette";

test("VELVET_PALETTE preserves exact requested hex colors and royal gold", () => {
  assert.equal(VELVET_PALETTE.burgundyVelvet, "#5E1A2E");
  assert.equal(VELVET_PALETTE.blushSilk, "#F1C5C9");
  assert.equal(VELVET_PALETTE.chartreuseAccent, "#C8E61C");
  assert.equal(VELVET_PALETTE.zariGold, "#D4AF37");
});

test("Background layer stack pairs photorealistic Zardozi-on-velvet tapestries with plush weave and intact heritage source", () => {
  assert.equal(hasIntactGoldenArtAndVelvet(VELVET_BACKGROUND_LAYERS), true);
  assert.equal(VELVET_BACKGROUND_LAYERS.length, 4);
  const desktopTapestry = VELVET_BACKGROUND_LAYERS.find((l) => l.role === "zardozi-velvet-desktop");
  const mobileTapestry = VELVET_BACKGROUND_LAYERS.find((l) => l.role === "zardozi-velvet-mobile");
  assert.ok(desktopTapestry);
  assert.ok(mobileTapestry);
  assert.equal(desktopTapestry.assetPath, "/art/zardozi-velvet-desktop.jpg");
  assert.equal(mobileTapestry.assetPath, "/art/zardozi-velvet-mobile.jpg");
});

test("WCAG AA+ contrast ratios hold for all primary velvet typography and accent pairings", () => {
  assert.ok(contrastRatio(VELVET_PALETTE.ivoryWhite, VELVET_PALETTE.burgundyVelvet) >= 10);
  assert.ok(contrastRatio(VELVET_PALETTE.ivoryWhite, VELVET_PALETTE.burgundyDeep) >= 16);
  assert.ok(contrastRatio(VELVET_PALETTE.blushSilk, VELVET_PALETTE.burgundyVelvet) >= 7.0);
  assert.ok(contrastRatio(VELVET_PALETTE.blushSilk, VELVET_PALETTE.burgundyDeep) >= 12);
  assert.ok(contrastRatio(VELVET_PALETTE.chartreuseAccent, VELVET_PALETTE.burgundyVelvet) >= 7.0);
  assert.ok(contrastRatio(VELVET_PALETTE.burgundyDeep, VELVET_PALETTE.chartreuseAccent) >= 13);
  assert.ok(contrastRatio(VELVET_PALETTE.burgundyDeep, VELVET_PALETTE.blushSilk) >= 11);
});

test("computeVelvetLightPercent normalizes and clamps pointer coordinates cleanly", () => {
  assert.deepEqual(computeVelvetLightPercent(720, 450, 1440, 900), { xPct: 50, yPct: 50 });
  assert.deepEqual(computeVelvetLightPercent(-50, 1200, 1440, 900), { xPct: 0, yPct: 100 });
  assert.deepEqual(computeVelvetLightPercent(360, 225, 1440, 900), { xPct: 25, yPct: 25 });
});

test("parseHexRgb decodes valid colors and rejects malformed hex strings", () => {
  assert.deepEqual(parseHexRgb("#5E1A2E"), [94, 26, 46]);
  assert.deepEqual(parseHexRgb("#F1C5C9"), [241, 197, 201]);
  assert.deepEqual(parseHexRgb("#C8E61C"), [200, 230, 28]);
  assert.throws(() => parseHexRgb("#123"));
});
