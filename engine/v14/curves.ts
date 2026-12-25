/**
 * NJ Studio OS v14.0 — Pro Easing, Velocity Curves & Stagger Math
 * Zero stiff linear animation: After Effects / Alight Motion curves built for 60fps Remotion.
 */

export function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

/** Fast snap-out with buttery deceleration (ideal for odometers, chart bars, and UI slides). */
export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

/** Classic After Effects Easy-Ease S-curve for smooth camera glides. */
export function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

/** Elastic overshoot settle (ideal for stamps, badges, and kinetic pills). */
export function easeOutBack(t: number, overshoot = 1.45): number {
  const x = clamp01(t) - 1;
  return 1 + (overshoot + 1) * x * x * x + overshoot * x * x;
}

/** Alight Motion velocity speed-ramp curve: fast entry -> cinematic slow-mo middle -> fast exit. */
export function velocitySpeedRamp(t: number): number {
  const x = clamp01(t);
  return 0.5 + 0.5 * Math.sin((x - 0.5) * Math.PI) * 0.45 + (x - 0.5) * 0.55;
}

/** Deterministic staggered local progress (0..1) for item `index` in a list. */
export function staggerProgress(
  frame: number,
  index: number,
  staggerFrames = 4,
  durationFrames = 16
): number {
  return clamp01((frame - index * staggerFrames) / Math.max(1, durationFrames));
}

/** Continuous subtle 3D floating micro-parallax so settled cards never look dead. */
export function microFloat(frame: number, amplitudePx = 3.5, speed = 0.06, phase = 0): number {
  return Math.sin(frame * speed + phase) * amplitudePx;
}
