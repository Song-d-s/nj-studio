// ============================================================================
// NJ STUDIO OS v9.6 — WEIGHTED AE-STYLE MOTION PHYSICS & CAMERA DRIFT
// Location: .\engine\motion\aeCurves.ts
// ============================================================================

/**
 * Fast whip-in, long silky settle (After Effects Exponential Out).
 */
export function aeExpoOut(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped >= 1) return 1;
  return 1 - Math.pow(2, -10 * clamped);
}

/**
 * Weighted spring snap with crisp deceleration and subtle micro-overshoot.
 */
export function aeHeavySnap(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  if (c === 0 || c === 1) return c;
  // Back-out curve tuned for heavy physical cards (s = 1.15 -> ~4% overshoot)
  const s = 1.15;
  const inv = c - 1;
  return 1 + (s + 1) * inv * inv * inv + s * inv * inv;
}

/**
 * Organic 2-axis handheld camera micro-parallax + 0.3deg breath so no frame
 * ever feels robotically frozen.
 */
export function handheldCameraDrift(
  frame: number,
  seed = 1,
  intensity = 1
): { x: number; y: number; rotateDeg: number } {
  const ph = seed * 1.73;
  const x =
    (Math.sin(frame * 0.041 + ph) * 5.2 + Math.cos(frame * 0.019 + ph * 1.4) * 3.1) *
    intensity;
  const y =
    (Math.cos(frame * 0.037 + ph * 0.8) * 4.4 + Math.sin(frame * 0.023 + ph * 1.9) * 2.6) *
    intensity;
  const rotateDeg =
    (Math.sin(frame * 0.029 + ph * 0.5) * 0.22 + Math.cos(frame * 0.017 + ph) * 0.08) *
    intensity;
  return { x, y, rotateDeg };
}
