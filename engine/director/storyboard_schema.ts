/**
 * NJ Studio OS v13.1 - P0 Storyboard Plan Schema & Validator
 * Must be defined and validated BEFORE writing any talking-head edit composition.
 */

export type LayoutZone =
  | "top"
  | "behind_shoulder"
  | "hand_left"
  | "hand_right"
  | "lower_third"
  | "fullscreen_broll"
  | "end_card";

export type CaptionMode = "normal" | "hidden_during_portal";

export interface StoryboardBeat {
  id: string;
  startSec: number;
  endSec: number;
  spokenLine: string;
  visualGoal: string;
  /** Must describe why the visual/B-roll directly matches the spoken topic (no unrelated clips) */
  assetRelevanceCheck: string;
  layoutZone: LayoutZone;
  captionMode: CaptionMode;
  isPrimaryCta?: boolean;
}

export interface StoryboardPlan {
  projectId: string;
  speakerClip: string;
  totalDurationSec: number;
  primaryCtaText: string;
  beats: StoryboardBeat[];
}

export interface StoryboardValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateStoryboardPlan(plan: StoryboardPlan): StoryboardValidationResult {
  const errors: string[] = [];

  if (!plan.beats || plan.beats.length === 0) {
    errors.push("StoryboardPlan must contain at least 1 beat.");
    return { valid: false, errors };
  }

  let primaryCtaCount = 0;
  let hasValidEndCard = false;

  for (let i = 0; i < plan.beats.length; i++) {
    const b = plan.beats[i];
    if (b.endSec <= b.startSec) {
      errors.push(`Beat '${b.id}': endSec (${b.endSec}) must be > startSec (${b.startSec}).`);
    }
    if (!b.spokenLine.trim()) {
      errors.push(`Beat '${b.id}': spokenLine cannot be empty.`);
    }
    if (!b.visualGoal.trim()) {
      errors.push(`Beat '${b.id}': visualGoal cannot be empty.`);
    }
    if (!b.assetRelevanceCheck.trim()) {
      errors.push(`Beat '${b.id}': assetRelevanceCheck must explicitly justify topic relevance.`);
    }
    if (b.isPrimaryCta) {
      primaryCtaCount++;
    }
    if (b.layoutZone === "end_card") {
      const dur = b.endSec - b.startSec;
      if (dur >= 1.5 && dur <= 2.0) {
        hasValidEndCard = true;
      } else {
        errors.push(
          `Beat '${b.id}': end_card duration must be 1.5s-2.0s (got ${dur.toFixed(2)}s).`
        );
      }
    }
  }

  if (primaryCtaCount > 1) {
    errors.push(`Enforce max 1 primary CTA per video (found ${primaryCtaCount}).`);
  }
  if (!hasValidEndCard) {
    errors.push("StoryboardPlan must include a dedicated 1.5s-2.0s 'end_card' beat.");
  }

  return { valid: errors.length === 0, errors };
}
