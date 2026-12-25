// NJ Studio OS v11.0 — Speed-Graph Curves & Velocity-Driven Optics

export interface WhipSample {
  value: number;
  velocity: number;
}

const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));

/**
 * violentSnap(t):
 * 85% displacement in the first 15% of time, dead-slow float settle for the remaining 85%.
 */
export function violentSnap(t: number): number {
  const u = clamp01(t);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (u <= 0.15) {
    const p = u / 0.15;
    // Steep ease-out reaching 0.85 at t=0.15
    const eased = 1 - Math.pow(1 - p, 3.2);
    return 0.85 * eased;
  }
  const p2 = (u - 0.15) / 0.85;
  // Dead-slow float settle from 0.85 -> 1.00
  const settle = 1 - Math.pow(1 - p2, 1.4);
  return 0.85 + 0.15 * settle;
}

/**
 * whipZoom(t):
 * Steep S-curve returning { value, velocity } so velocity automatically drives
 * directional motion blur (0 to 26px) and subtle RGB split (0 to 10px) ONLY during fast camera snaps.
 */
export function whipZoom(t: number): WhipSample {
  const u = clamp01(t);
  const evalCurve = (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // Steep quintic S-curve centered around x=0.5 with aggressive mid acceleration
    return x < 0.5
      ? 16 * Math.pow(x, 5)
      : 1 - Math.pow(-2 * x + 2, 5) / 2;
  };
  const value = evalCurve(u);
  const dt = 0.015;
  const vRaw = Math.abs(evalCurve(clamp01(u + dt)) - evalCurve(clamp01(u - dt))) / (2 * dt);
  // Normalize velocity cleanly to [0..1] (peak derivative of quintic S-curve at 0.5 is 2.5)
  const velocity = Math.min(1, vRaw / 2.5);
  return { value, velocity };
}

/**
 * Maps normalized camera velocity [0..1] to directional motion blur (0..26px) & RGB split (0..10px).
 */
export function velocityToOptics(velocity: number): {
  motionBlurPx: number;
  rgbSplitPx: number;
} {
  const v = clamp01(velocity);
  // Only engage above micro-threshold so settled holds remain razor sharp
  if (v < 0.08) return { motionBlurPx: 0, rgbSplitPx: 0 };
  const active = (v - 0.08) / 0.92;
  return {
    motionBlurPx: Number((active * 26).toFixed(2)),
    rgbSplitPx: Number((active * 10).toFixed(2)),
  };
}

/**
 * breatheDrift(frame, fps):
 * Subtle organic 3D camera float so no frame ever feels frozen.
 */
export function breatheDrift(
  frame: number,
  fps = 60
): { x: number; y: number; z: number; rx: number; ry: number; rz: number } {
  const t = frame / Math.max(1, fps);
  return {
    x: Math.sin(t * 1.15) * 4.5 + Math.cos(t * 0.65) * 2.5,
    y: Math.cos(t * 0.95) * 3.5 + Math.sin(t * 0.55) * 2.0,
    z: Math.sin(t * 0.8) * 6.0,
    rx: Math.sin(t * 0.7) * 0.28,
    ry: Math.cos(t * 0.85) * 0.35,
    rz: Math.sin(t * 0.5) * 0.16,
  };
}
