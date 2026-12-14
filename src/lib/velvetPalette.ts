/**
 * Canonical Royal Burgundy Velvet & Zardozi Gold Design Palette
 * Harmonizes deep burgundy velvet (#5E1A2E), rose silk blush (#F1C5C9),
 * electric chartreuse couture accents (#C8E61C), and authentic 24k Zardozi gold (#D4AF37 / #F3E5AB).
 */

export const VELVET_PALETTE = {
  burgundyDeep: "#240711",
  burgundyShadow: "#320B18",
  burgundyVelvet: "#5E1A2E",
  burgundyPlush: "#74213A",
  blushSilk: "#F1C5C9",
  chartreuseAccent: "#C8E61C",
  zariGold: "#D4AF37",
  champagneGold: "#F3E5AB",
  ivoryWhite: "#FFF9F9",
} as const;

export interface VelvetBackgroundLayer {
  id: string;
  assetPath: string;
  role:
    | "zardozi-velvet-desktop"
    | "zardozi-velvet-mobile"
    | "velvet-plush-weave"
    | "golden-art-source";
  blendMode: "normal" | "soft-light" | "screen";
  required: boolean;
}

export const VELVET_BACKGROUND_LAYERS: readonly VelvetBackgroundLayer[] = [
  {
    id: "zardozi-velvet-desktop",
    assetPath: "/art/zardozi-velvet-desktop.jpg",
    role: "zardozi-velvet-desktop",
    blendMode: "normal",
    required: true,
  },
  {
    id: "zardozi-velvet-mobile",
    assetPath: "/art/zardozi-velvet-mobile.jpg",
    role: "zardozi-velvet-mobile",
    blendMode: "normal",
    required: true,
  },
  {
    id: "velvet-plush-weave",
    assetPath: "/art/velvet-plush-weave.jpg",
    role: "velvet-plush-weave",
    blendMode: "soft-light",
    required: true,
  },
  {
    id: "royal-golden-heritage-source",
    assetPath: "/art/indian-art-bg-royal.jpg",
    role: "golden-art-source",
    blendMode: "screen",
    required: true,
  },
] as const;

/**
 * Parses a 6-digit hex color string into linear RGB channels [0..255].
 */
export function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid 6-digit hex color: ${hex}`);
  }
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

/**
 * Computes WCAG 2.1 relative luminance for a 6-digit hex color.
 */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Computes WCAG 2.1 contrast ratio between two hex colors (1 to 21).
 */
export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Clamps normalized cursor coordinates to [0..100] percentages for velvet specular sheen tracking.
 */
export function computeVelvetLightPercent(
  clientX: number,
  clientY: number,
  viewportW: number,
  viewportH: number
): { xPct: number; yPct: number } {
  const safeW = Math.max(1, viewportW);
  const safeH = Math.max(1, viewportH);
  const xPct = Math.max(0, Math.min(100, (clientX / safeW) * 100));
  const yPct = Math.max(0, Math.min(100, (clientY / safeH) * 100));
  return {
    xPct: Number(xPct.toFixed(1)),
    yPct: Number(yPct.toFixed(1)),
  };
}

/**
 * Verifies the authentic Zardozi-on-velvet tapestry layers and intact royal heritage source exist.
 */
export function hasIntactGoldenArtAndVelvet(layers: readonly VelvetBackgroundLayer[]): boolean {
  const hasDesktopZardozi = layers.some(
    (l) => l.role === "zardozi-velvet-desktop" && l.assetPath === "/art/zardozi-velvet-desktop.jpg"
  );
  const hasMobileZardozi = layers.some(
    (l) => l.role === "zardozi-velvet-mobile" && l.assetPath === "/art/zardozi-velvet-mobile.jpg"
  );
  const hasVelvetWeave = layers.some(
    (l) => l.role === "velvet-plush-weave" && l.assetPath === "/art/velvet-plush-weave.jpg"
  );
  const hasGoldenSource = layers.some(
    (l) => l.role === "golden-art-source" && l.assetPath === "/art/indian-art-bg-royal.jpg"
  );
  return hasDesktopZardozi && hasMobileZardozi && hasVelvetWeave && hasGoldenSource;
}
