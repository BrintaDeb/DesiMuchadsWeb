/**
 * Pure 3D slide carousel kinematics & focal depth helpers for Featured Work.
 * Keeps WebGL curved drum motion and CSS 3D coverflow fallback deterministic and testable.
 */

export interface FocalSlideMetrics {
  /** Normalized front-facing alignment in [0, 1] where 1 = dead center facing viewer */
  frontFactor: number;
  /** Subtle focal scale lift for the center slide [0.94..1.07] */
  scale: number;
  /** Extra outward radial Z-pop for the center slide [0..0.24] */
  radialPop: number;
  /** Shader rim glow intensity [0.22..0.92] */
  borderGlow: number;
  /** Opacity fade around the rear of the cylinder [0.06..1] */
  opacity: number;
}

export interface Coverflow3DTransform {
  offset: number;
  translateX: number;
  translateZ: number;
  rotateYDeg: number;
  scale: number;
  opacity: number;
  zIndex: number;
}

/**
 * Computes shortest signed circular offset from `activeIndex` to `itemIndex`
 * within a ring of `total` slides.
 */
export function computeCircularOffset(
  itemIndex: number,
  activeIndex: number,
  total: number
): number {
  if (total <= 1) return 0;
  let offset = (itemIndex - activeIndex) % total;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

/**
 * Computes 3D depth metrics for a slide positioned at `worldAngle` radians around the drum.
 * `cos(worldAngle) === 1` means the card is directly facing the camera.
 */
export function computeDrumSlideMetrics(
  cosAngle: number,
  minOpacityThreshold = Math.cos(Math.PI / 3)
): FocalSlideMetrics {
  const clampedCos = Math.max(-1, Math.min(1, cosAngle));
  // Smooth focus ramp that activates strongly as card enters the front 35-degree cone
  const rawFocus = Math.max(0, (clampedCos - 0.72) / 0.28);
  const frontFactor = rawFocus * rawFocus * (3 - 2 * rawFocus); // smoothstep

  const scale = Number((0.95 + frontFactor * 0.11).toFixed(4));
  const radialPop = Number((frontFactor * 0.22).toFixed(4));
  const borderGlow = Number((0.24 + frontFactor * 0.68).toFixed(4));

  const opacity =
    clampedCos >= minOpacityThreshold
      ? 1
      : Number(
          Math.max(
            0.06,
            ((clampedCos + 1) / (minOpacityThreshold + 1)) * 0.56
          ).toFixed(4)
        );

  return {
    frontFactor: Number(frontFactor.toFixed(4)),
    scale,
    radialPop,
    borderGlow,
    opacity,
  };
}

/**
 * Computes bounded pointer-reactive 3D parallax camera offsets from normalized stage pointer [-1..1].
 */
export function computePointerParallax3D(
  normX: number,
  normY: number
): { camX: number; camY: number; tiltDeltaDeg: number } {
  const cx = Math.max(-1, Math.min(1, normX));
  const cy = Math.max(-1, Math.min(1, normY));
  return {
    camX: Number((cx * 0.34).toFixed(3)),
    camY: Number((-cy * 0.22).toFixed(3)),
    tiltDeltaDeg: Number((cy * 3.2).toFixed(3)),
  };
}

/**
 * Computes CSS 3D Coverflow fallback transforms when WebGL is unavailable,
 * preserving an authentic 3D perspective slide feel across all environments.
 */
export function computeCoverflow3DTransform(
  itemIndex: number,
  activeIndex: number,
  total: number,
  isMobile: boolean
): Coverflow3DTransform {
  const offset = computeCircularOffset(itemIndex, activeIndex, total);
  const absOffset = Math.abs(offset);
  const xStep = isMobile ? 168 : 290;
  const translateX = offset * xStep;
  const rotateYDeg =
    offset === 0
      ? 0
      : Math.max(-34, Math.min(34, offset * (isMobile ? -14 : -22)));
  const translateZ =
    offset === 0 ? (isMobile ? 28 : 56) : -absOffset * (isMobile ? 55 : 92);

  let scale = 0.62;
  let opacity = 0;
  let zIndex = 1;

  if (absOffset === 0) {
    scale = 1;
    opacity = 1;
    zIndex = 30;
  } else if (absOffset === 1) {
    scale = 0.86;
    opacity = 0.72;
    zIndex = 20;
  } else if (absOffset === 2) {
    scale = 0.74;
    opacity = 0.36;
    zIndex = 10;
  }

  return {
    offset,
    translateX,
    translateZ,
    rotateYDeg,
    scale,
    opacity,
    zIndex,
  };
}
