export interface CursorMoustacheDesign {
  readonly id: string;
  readonly name: string;
  readonly src: string;
  readonly scale: number;
  readonly finishId: MoustacheFinishId;
}

export type MoustacheFinishId =
  | "champagne-gold"
  | "rose-blush"
  | "antique-ivory"
  | "royal-brass"
  | "gilded-chartreuse"
  | "velvet-pearl";

export interface MoustacheFinish {
  readonly id: MoustacheFinishId;
  readonly label: string;
  readonly gradient: string;
  readonly hoverRim: string;
}

export const MOUSTACHE_FINISHES: Record<MoustacheFinishId, MoustacheFinish> = {
  "champagne-gold": {
    id: "champagne-gold",
    label: "Champagne Gold",
    gradient: "linear-gradient(135deg, #FFF7DF 0%, #EED083 46%, #B88A38 100%)",
    hoverRim: "rgba(243, 229, 171, 0.55)",
  },
  "rose-blush": {
    id: "rose-blush",
    label: "Rose Blush",
    gradient: "linear-gradient(135deg, #FFF5F6 0%, #F1C5C9 48%, #C48A92 100%)",
    hoverRim: "rgba(241, 197, 201, 0.55)",
  },
  "antique-ivory": {
    id: "antique-ivory",
    label: "Antique Ivory",
    gradient: "linear-gradient(135deg, #FFFFFF 0%, #F6E6D0 54%, #C9A97E 100%)",
    hoverRim: "rgba(246, 230, 208, 0.55)",
  },
  "royal-brass": {
    id: "royal-brass",
    label: "Royal Zardozi",
    gradient: "linear-gradient(135deg, #FCEBB6 0%, #D9AA4E 50%, #A67926 100%)",
    hoverRim: "rgba(217, 170, 78, 0.55)",
  },
  "gilded-chartreuse": {
    id: "gilded-chartreuse",
    label: "Gilded Lime",
    gradient: "linear-gradient(135deg, #F6FAD0 0%, #C8E61C 60%, #92B01C 100%)",
    hoverRim: "rgba(200, 230, 28, 0.55)",
  },
  "velvet-pearl": {
    id: "velvet-pearl",
    label: "Velvet Pearl",
    gradient: "linear-gradient(135deg, #FFFDFB 0%, #EBD5D8 52%, #BA8F98 100%)",
    hoverRim: "rgba(235, 213, 216, 0.55)",
  },
};

/**
 * Curated sequence of 16 authentic moustache silhouettes:
 * 8 extracted studio silhouettes + 8 precision vector classics,
 * interleaved so sweeping motion alternates gracefully between styles and finishes.
 */
export const CURSOR_MOUSTACHES: readonly CursorMoustacheDesign[] = [
  {
    id: "classic-handlebar",
    name: "Classic Handlebar",
    src: "/art/cursor-moustaches/moustache-1.png",
    scale: 1.0,
    finishId: "champagne-gold",
  },
  {
    id: "maharaja-twirl",
    name: "Maharaja Twirl",
    src: "/art/cursor-moustaches/moustache-9.svg",
    scale: 1.04,
    finishId: "royal-brass",
  },
  {
    id: "english-gentleman",
    name: "English Gentleman",
    src: "/art/cursor-moustaches/moustache-11.svg",
    scale: 1.02,
    finishId: "antique-ivory",
  },
  {
    id: "imperial-curl",
    name: "Imperial Curl",
    src: "/art/cursor-moustaches/moustache-2.png",
    scale: 0.86,
    finishId: "rose-blush",
  },
  {
    id: "maratha-curved",
    name: "Maratha Curved",
    src: "/art/cursor-moustaches/moustache-14.svg",
    scale: 1.02,
    finishId: "champagne-gold",
  },
  {
    id: "pencil-noir",
    name: "Pencil Noir",
    src: "/art/cursor-moustaches/moustache-10.svg",
    scale: 1.06,
    finishId: "velvet-pearl",
  },
  {
    id: "feathered-royal",
    name: "Feathered Royal",
    src: "/art/cursor-moustaches/moustache-3.png",
    scale: 1.04,
    finishId: "royal-brass",
  },
  {
    id: "petite-french",
    name: "Petite French",
    src: "/art/cursor-moustaches/moustache-12.svg",
    scale: 1.04,
    finishId: "rose-blush",
  },
  {
    id: "slender-dali",
    name: "Slender Dali",
    src: "/art/cursor-moustaches/moustache-5.png",
    scale: 1.06,
    finishId: "gilded-chartreuse",
  },
  {
    id: "walrus-heritage",
    name: "Walrus Heritage",
    src: "/art/cursor-moustaches/moustache-13.svg",
    scale: 0.98,
    finishId: "antique-ivory",
  },
  {
    id: "crescent-arch",
    name: "Crescent Arch",
    src: "/art/cursor-moustaches/moustache-4.png",
    scale: 0.92,
    finishId: "champagne-gold",
  },
  {
    id: "royal-chevron",
    name: "Royal Chevron",
    src: "/art/cursor-moustaches/moustache-15.svg",
    scale: 1.0,
    finishId: "velvet-pearl",
  },
  {
    id: "vintage-swirl",
    name: "Vintage Swirl",
    src: "/art/cursor-moustaches/moustache-6.png",
    scale: 0.92,
    finishId: "rose-blush",
  },
  {
    id: "imperial-wing",
    name: "Imperial Wing",
    src: "/art/cursor-moustaches/moustache-16.svg",
    scale: 1.02,
    finishId: "royal-brass",
  },
  {
    id: "textured-biker",
    name: "Textured Biker",
    src: "/art/cursor-moustaches/moustache-7.png",
    scale: 0.9,
    finishId: "antique-ivory",
  },
  {
    id: "sleek-horseshoe",
    name: "Sleek Horseshoe",
    src: "/art/cursor-moustaches/moustache-8.png",
    scale: 0.88,
    finishId: "champagne-gold",
  },
] as const;

export const DEFAULT_SWAP_DISTANCE_PX = 108;
export const MIN_MOVEMENT_JITTER_PX = 1.8;

export interface MoustacheCycleState {
  index: number;
  distanceAccum: number;
}

export interface MoustacheAdvanceOptions {
  swapDistancePx?: number;
  count?: number;
  minStepPx?: number;
}

export interface MoustacheAdvanceResult extends MoustacheCycleState {
  changed: boolean;
}

/**
 * Advances the active moustache cursor index cleanly based on pointer travel distance.
 * Ignores tiny sub-pixel jitter and caps advancement to 1 design per pointer event so
 * rapid mouse sweeps cycle smoothly through every design without skipping silhouettes.
 */
export function advanceMoustacheCursorState(
  state: MoustacheCycleState,
  dx: number,
  dy: number,
  options: MoustacheAdvanceOptions = {}
): MoustacheAdvanceResult {
  const count = Math.max(1, options.count ?? CURSOR_MOUSTACHES.length);
  const swapDistancePx = Math.max(12, options.swapDistancePx ?? DEFAULT_SWAP_DISTANCE_PX);
  const minStepPx = options.minStepPx ?? MIN_MOVEMENT_JITTER_PX;

  const safeIndex = ((state.index % count) + count) % count;
  const dist = Math.hypot(dx, dy);

  if (!Number.isFinite(dist) || dist < minStepPx) {
    return {
      index: safeIndex,
      distanceAccum: state.distanceAccum,
      changed: false,
    };
  }

  const totalDist = state.distanceAccum + dist;
  if (totalDist >= swapDistancePx) {
    return {
      index: (safeIndex + 1) % count,
      distanceAccum: totalDist % swapDistancePx,
      changed: true,
    };
  }

  return {
    index: safeIndex,
    distanceAccum: totalDist,
    changed: false,
  };
}

/**
 * Computes a gentle, clamped dynamic tilt angle (degrees) from horizontal pointer velocity
 * so the moustache glides gracefully with sweeping cursor movement without looking odd.
 */
export function computeCursorTiltDeg(vx: number, maxTiltDeg = 8.5): number {
  if (!Number.isFinite(vx)) return 0;
  const raw = vx * 0.28;
  return Math.max(-maxTiltDeg, Math.min(maxTiltDeg, Number(raw.toFixed(2))));
}

/**
 * Returns the luxury metallic finish metadata associated with a moustache design.
 */
export function getMoustacheFinish(design: CursorMoustacheDesign): MoustacheFinish {
  return MOUSTACHE_FINISHES[design.finishId] ?? MOUSTACHE_FINISHES["champagne-gold"];
}
