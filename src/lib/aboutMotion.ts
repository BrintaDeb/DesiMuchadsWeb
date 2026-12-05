export interface TiltMetrics {
  rotateX: number;
  rotateY: number;
  spotX: number;
  spotY: number;
}

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface MetricDescriptor {
  id: string;
  label: string;
  target: number;
  decimals: number;
  suffix: string;
  accent?: boolean;
  gaugeRatio: number;
}

export interface SealImprint {
  id: number;
  xPercent: number;
  yPercent: number;
  rotationDeg: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes bounded 3D pointer tilt and normalized specular spotlight coordinates
 * for interactive cards and architectural medallions.
 */
export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: RectLike,
  maxDeg = 10
): TiltMetrics {
  if (rect.width <= 0 || rect.height <= 0 || maxDeg <= 0) {
    return { rotateX: 0, rotateY: 0, spotX: 50, spotY: 50 };
  }

  const normX = clamp((clientX - rect.left) / rect.width, 0, 1);
  const normY = clamp((clientY - rect.top) / rect.height, 0, 1);

  const rotateY = Number(((normX - 0.5) * 2 * maxDeg).toFixed(2));
  const rotateX = Number(((0.5 - normY) * 2 * maxDeg).toFixed(2));

  return {
    rotateX,
    rotateY,
    spotX: Number((normX * 100).toFixed(1)),
    spotY: Number((normY * 100).toFixed(1)),
  };
}

/**
 * Resolves the active timeline chapter index from either an explicit user click
 * or continuous scroll progress (0..1).
 */
export function resolveActiveTimelineChapter(
  scrollProgress: number,
  manualIndex: number | null,
  chapterCount: number
): number {
  if (chapterCount <= 1) return 0;
  if (manualIndex !== null && Number.isInteger(manualIndex)) {
    return clamp(manualIndex, 0, chapterCount - 1);
  }
  const safeProgress = clamp(scrollProgress, 0, 0.9999);
  return clamp(Math.floor(safeProgress * chapterCount), 0, chapterCount - 1);
}

/**
 * Formats an animated metric value during count-up while guaranteeing exact
 * target parity once progress reaches 1.
 */
export function formatAnimatedMetric(
  descriptor: Pick<MetricDescriptor, "target" | "decimals" | "suffix">,
  progress: number
): string {
  const safeProgress = clamp(progress, 0, 1);
  const eased = 1 - Math.pow(1 - safeProgress, 3);
  const rawValue = safeProgress >= 1 ? descriptor.target : descriptor.target * eased;

  const formatted =
    descriptor.decimals > 0
      ? rawValue.toFixed(descriptor.decimals)
      : Math.round(rawValue).toString();

  return `${formatted}${descriptor.suffix}`;
}

/**
 * Appends a bounded brass seal imprint with subtle deterministic angle variance
 * while capping total visible imprints for smooth rendering.
 */
export function appendSealImprint(
  existing: SealImprint[],
  xPercent: number,
  yPercent: number,
  nextId: number,
  maxImprints = 6
): SealImprint[] {
  const safeX = Number(clamp(xPercent, 14, 86).toFixed(1));
  const safeY = Number(clamp(yPercent, 18, 82).toFixed(1));
  const anglePattern = [-11, 7, -5, 12, -8, 4];
  const rotationDeg = anglePattern[Math.abs(nextId) % anglePattern.length];

  const next: SealImprint = {
    id: nextId,
    xPercent: safeX,
    yPercent: safeY,
    rotationDeg,
  };

  const combined = [...existing, next];
  return combined.slice(-Math.max(1, maxImprints));
}
