import { Easing } from "remotion";

/**
 * NJ Studio OS v6.6.1 — Pro Easing, Agency Lighting Tokens & Motion-Physics Speed-Graph Presets
 * Non-Negotiable Law: Zero linear or generic ease-in-out on entrances.
 */

// Snappy Speed-Graph Curves (Cinema Pro & NJ Studio Standards)
export const studioSnap = Easing.bezier(0.12, 0.88, 0.2, 1.03); // CustomEase("studioSnap", "M0,0 C0.12,0.88 0.2,1.03 1,1")
export const studioSnapCss = "cubic-bezier(0.12, 0.88, 0.2, 1.03)";
export const studioSnapSvgPath = "M0,0 C0.12,0.88 0.2,1.03 1,1";

export const whipSnap = Easing.bezier(0.85, 0, 0.15, 1);
export const expoOut = Easing.bezier(0.16, 1, 0.3, 1);
export const silkyOut = Easing.bezier(0.16, 1, 0.3, 1); // Apple Keynote / Vox ultra-smooth deceleration (M0,0 C0.16,1 0.3,1 1,1)
export const tactilePop = Easing.bezier(0.22, 1.22, 0.36, 1); // Crisp 3–4% UI/stamp/caption overshoot
export const whipInOut = Easing.bezier(0.76, 0, 0.24, 1); // Fluid S-curve acceleration for camera dives and whip-pans
export const elasticImpact = Easing.bezier(0.34, 1.56, 0.64, 1);
export const smoothSettle = Easing.bezier(0.2, 0.8, 0.2, 1);
export const fastPunch = Easing.bezier(0.1, 0.9, 0.2, 1);
export const slowRise = Easing.bezier(0.25, 0.1, 0.25, 1);
export const easeInOutCubic = Easing.bezier(0.65, 0, 0.35, 1);

/**
 * Registers "studioSnap" inside GSAP + CustomEase (for HyperFrames / HTML scenes).
 */
export function registerStudioSnapGsap(gsapInst: any, CustomEasePlugin: any): void {
  if (gsapInst && CustomEasePlugin) {
    gsapInst.registerPlugin(CustomEasePlugin);
    CustomEasePlugin.create("studioSnap", studioSnapSvgPath);
  }
}

// Agency-Grade Dark UI / Evidence Card Lighting Constants
export const AGENCY_CARD_SHADOW =
  "0 4px 12px rgba(0,0,0,0.45), 0 32px 80px rgba(0,0,0,0.78)";
export const AGENCY_CARD_TOP_RIM = "1px solid rgba(255,255,255,0.16)";
export const AGENCY_SPOTLIGHT_GRADIENT =
  "radial-gradient(ellipse 80% 48% at 50% 0%, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.02) 45%, transparent 72%)";
export const MOTIVATED_DRIFT_RATE_PER_SEC = 0.004; // 0.4%/s continuous camera drift

/** Continuous 0.4%/s scale factor so zero frames ever appear frozen. */
export const motivatedDriftScale = (frame: number, fps = 60, baseScale = 1.0): number => {
  return baseScale + (Math.max(0, frame) / Math.max(1, fps)) * MOTIVATED_DRIFT_RATE_PER_SEC;
};

// Tuned Spring Physics Configs (NJ Studio OS v5.1 Law 5)
// damping: 12–15, stiffness: 130–180, mass: 0.8 for fast entrances and silky settles
export const springConfig = {
  fluidEntrance: { damping: 14, stiffness: 150, mass: 0.8 },
  snappyOvershoot: { damping: 12, stiffness: 170, mass: 0.8 },
  silkySettle: { damping: 15, stiffness: 130, mass: 0.8 },
  microBounce: { damping: 10, stiffness: 220, mass: 0.5 },
  // Backward compatibility presets
  impact: { damping: 12, stiffness: 160, mass: 0.8 },
  settle: { damping: 15, stiffness: 130, mass: 0.8 },
  bouncy: { damping: 10, stiffness: 180, mass: 0.6 },
  gentle: { damping: 20, stiffness: 90, mass: 1.0 },
};

/**
 * Choreographed Stagger Helper (Agency 65-95ms Cascade: Backdrop -> Card -> Headline -> Stamp)
 * Default 80ms = ~5 frames @ 60fps.
 */
export const staggerDelay = (stepIndex: number, stepFrames = 5): number => {
  return stepIndex * stepFrames;
};

export const agencyStaggerFrames = (stepIndex: number, stepMs = 80, fps = 60): number => {
  const clampedMs = Math.max(65, Math.min(95, stepMs));
  return Math.round((stepIndex * clampedMs * fps) / 1000);
};
