import { clamp01 } from "./grid";

/**
 * Pure deterministic cubic-bezier easing solver (matches CSS `cubic-bezier(x1, y1, x2, y2)`
 * without importing Remotion's runtime, so helpers test cleanly in Node).
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;
  const sampleDX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;

  return (t: number) => {
    const x = clamp01(t);
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    // Newton-Raphson with bounded bisection fallback
    let u = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - x;
      if (Math.abs(err) < 1e-6) return sampleY(u);
      const slope = sampleDX(u);
      if (Math.abs(slope) < 1e-6) break;
      u -= err / slope;
    }

    let lo = 0;
    let hi = 1;
    u = x;
    for (let i = 0; i < 16; i++) {
      const val = sampleX(u);
      if (Math.abs(val - x) < 1e-6) break;
      if (val < x) lo = u;
      else hi = u;
      u = 0.5 * (lo + hi);
    }
    return sampleY(u);
  };
}

/** Architectural crisp ease-out: cubic-bezier(0.16, 1, 0.3, 1). */
export const EASE_ARCH = cubicBezier(0.16, 1, 0.3, 1);

/** Punchline / word landing ease-out: cubic-bezier(0.22, 1, 0.36, 1). */
export const EASE_LAND = cubicBezier(0.22, 1, 0.36, 1);

/** Smooth pointer glide: cubic-bezier(0.42, 0, 0.12, 1). */
export const EASE_GLIDE = cubicBezier(0.42, 0, 0.12, 1);
