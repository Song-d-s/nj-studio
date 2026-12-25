/**
 * NJ Studio OS v14.0 ("Viral Creator Edition") - P0 Layout Guard & Permanent Visual Ban List
 * Strict geometric helpers for Remotion compositions to prevent edge clipping,
 * eliminate collisions between captions, UI widgets, and the speaker's face,
 * and enforce the Permanent Visual Ban List.
 */

export interface BannedVisualPattern {
  id: string;
  label: string;
  reason: string;
}

export const BANNED_VISUAL_PATTERNS: readonly BannedVisualPattern[] = [
  {
    id: "procedural_sine_energy_strand",
    label: "Procedural sine-wave / wavy energy strand overlays",
    reason: "Cheap synthetic look; replace with real footage, 3D props, or crisp vector UI.",
  },
  {
    id: "blue_perlin_plasma_shader",
    label: "Blue Perlin-plasma shader (WebGLStage3D.tsx)",
    reason: "Banned AI-slop backdrop; use style-matched dark-glass stage or real B-roll.",
  },
  {
    id: "empty_dark_box_text_card",
    label: "Empty dark-box text cards when real footage, stills, or 3D assets exist",
    reason: "Never ship bare text boxes when verified captures, B-roll, or GLB props exist.",
  },
  {
    id: "mismatched_cover_crop",
    label: "objectFit: 'cover' cropping of mismatched aspect-ratio clips",
    reason: "Always wrap mismatched clips in <AspectSafeBroll /> to prevent accidental cropping.",
  },
  {
    id: "settled_motion_blur",
    label: "Motion blur during settled shots or CTA end cards",
    reason: "Enforce 0px blur on all settled holds and CTA end cards; maxWhipBlurFrames = 3.",
  },
  {
    id: "editorial_chrome_and_dashes",
    label: "EditorialTopBar, //, #001, black edge scrims, vignette > 0.08, and em/en dashes in on-screen text",
    reason: "Clean-Frame Lock and zero em/en dash typography hygiene.",
  },
  {
    id: "unverified_external_bgm",
    label: "Any BGM outside verified copyright-safe bgm_vault tracks",
    reason: "All music must come from bgm_vault_index.json.",
  },
  // === NJ Studio OS v14.0 ("Viral Creator Edition") Permanent Bans ===
  {
    id: "tiny_circular_silent_pip",
    label: "Tiny circular silent PiP reaction bubbles (e.g. 136px corner circles)",
    reason: "Breaks eye contact and trust; use 70% full-screen speaker + 30% surgical 50/50 split-screen bursts.",
  },
  {
    id: "dead_black_void_below_safe_zone",
    label: "Dead #000000 black void below y=1248 during 9:16 split-screens",
    reason: "Keep readable UI/captions/CTAs strictly inside y=40..1248, and fill below y=1248 with blurred ambient room footage (blur(24px), opacity 0.55) or full-bleed color-matched canvas.",
  },
  {
    id: "translated_english_over_hinglish",
    label: "Translated English captions over Romanized Hinglish speech",
    reason: "Captions must match exact spoken Romanized Hinglish words (e.g. 'Wait, ruko yaar!', '₹180 se seedha ₹326!').",
  },
  {
    id: "black_caption_boxes_and_tofu_emoji",
    label: "Solid black rectangular caption boxes and missing emoji tofu boxes ([ ])",
    reason: "Sanitize unsupported emoji glyphs before render; use bold condensed italic captions with crisp stroke + drop shadow.",
  },
  {
    id: "neon_dark_saas_cards_for_ugc",
    label: "Thin neon-bordered dark Tailwind SaaS cards in consumer/UGC Reels",
    reason: "Use tactile light-mode Apple/Editorial frosted glass (rgba(255,255,255,0.92), blur(22px), soft elevation shadows) for notifications, app demos, and comment bubbles.",
  },
  {
    id: "off_center_left_shifted_cards",
    label: "Off-center left-shifted white cards leaving a black right-edge gutter",
    reason: "Center full-width cards visually across x=36..1044; only pad right-side interactive controls away from Instagram's icon rail.",
  },
  {
    id: "bokeh_streaks_crossing_face",
    label: "Blurry bokeh or prism streaks crossing the speaker's eyes or mouth",
    reason: "Keep optical flares subtle and positioned off the face keep-clear zone.",
  },
  {
    id: "split_screen_overuse_ugc",
    label: "Violating 70/30 full-screen talking-head ratio in UGC/Creator Reels",
    reason: "Speaker owns ~70% full-screen; split-screen UI proof bursts are capped at 2.8s-3.5s each (~30% total).",
  },
  {
    id: "unstable_multi_worker_chromium_windows",
    label: "Unstable multi-worker Chromium render pools on Windows or skipping stills-first 3x2 preview",
    reason: "Always use single-process deterministic rendering and pass a 3x2 stills preview grid with cyan y=1248 line before full 60fps render.",
  },
] as const;

export interface VisualBanAuditInput {
  onScreenTexts?: string[];
  bgmTrackPath?: string;
  vignetteOpacity?: number;
  settledBlurPx?: number;
  usesEditorialTopBar?: boolean;
  usesPerlinPlasmaShader?: boolean;
  usesSineWaveStrandOverlay?: boolean;
  usesCoverCropOnMismatch?: boolean;
  usesSilentCircularPip?: boolean;
  hasDeadBlackVoidBelowSafeZone?: boolean;
  usesTranslatedEnglishOverHinglish?: boolean;
  usesSolidBlackCaptionBoxes?: boolean;
  usesNeonDarkSaasCardsInUgc?: boolean;
  hasLeftShiftedBlackGutter?: boolean;
  hasBokehCrossingFace?: boolean;
  splitScreenRatio?: number;
  skippedStillsFirstGrid?: boolean;
}

export interface VisualBanAuditResult {
  passed: boolean;
  violations: string[];
}

/**
 * Validates composition metadata and on-screen copy against the OS v13.2 Permanent Visual Ban List.
 */
export function validateVisualBanCompliance(input: VisualBanAuditInput): VisualBanAuditResult {
  const violations: string[] = [];

  if (input.usesSineWaveStrandOverlay) {
    violations.push("Banned: Procedural sine-wave / wavy energy strand overlay detected.");
  }
  if (input.usesPerlinPlasmaShader) {
    violations.push("Banned: Blue Perlin-plasma shader (WebGLStage3D.tsx) detected.");
  }
  if (input.usesCoverCropOnMismatch) {
    violations.push("Banned: objectFit 'cover' cropping on mismatched aspect-ratio clip. Use <AspectSafeBroll />.");
  }
  if (input.usesEditorialTopBar) {
    violations.push("Banned: EditorialTopBar violates Clean-Frame Lock.");
  }
  if (typeof input.vignetteOpacity === "number" && input.vignetteOpacity > 0.08) {
    violations.push(`Banned: vignetteOpacity (${input.vignetteOpacity}) exceeds 0.08 max.`);
  }
  if (typeof input.settledBlurPx === "number" && input.settledBlurPx > 0) {
    violations.push(`Banned: settledBlurPx (${input.settledBlurPx}) must be 0px on settled shots and CTA end cards.`);
  }
  if (input.bgmTrackPath && !input.bgmTrackPath.replace(/\\/g, "/").includes("bgm_vault") && !input.bgmTrackPath.replace(/\\/g, "/").includes("instagram/bgm")) {
    violations.push(`Banned: BGM track '${input.bgmTrackPath}' is outside verified bgm_vault or instagram/bgm.`);
  }
  if (input.usesSilentCircularPip) {
    violations.push("Banned (v14): Tiny circular silent PiP reaction bubble detected.");
  }
  if (input.hasDeadBlackVoidBelowSafeZone) {
    violations.push("Banned (v14): Dead #000000 black void below y=1248 during split-screen.");
  }
  if (input.usesTranslatedEnglishOverHinglish) {
    violations.push("Banned (v14): Translated English captions over Hinglish speech.");
  }
  if (input.usesSolidBlackCaptionBoxes) {
    violations.push("Banned (v14): Solid black rectangular caption boxes detected.");
  }
  if (input.usesNeonDarkSaasCardsInUgc) {
    violations.push("Banned (v14): Thin neon-bordered dark SaaS card used in consumer/UGC Reel.");
  }
  if (input.hasLeftShiftedBlackGutter) {
    violations.push("Banned (v14): Off-center left-shifted card leaving a right-edge black gutter.");
  }
  if (input.hasBokehCrossingFace) {
    violations.push("Banned (v14): Bokeh/prism streak crossing speaker's eyes or mouth.");
  }
  if (typeof input.splitScreenRatio === "number" && input.splitScreenRatio > 0.36) {
    violations.push(`Banned (v14): Split-screen ratio (${(input.splitScreenRatio * 100).toFixed(0)}%) exceeds 70/30 UGC rule.`);
  }
  if (input.skippedStillsFirstGrid) {
    violations.push("Banned (v14): Stills-first 3x2 preview grid gate was skipped.");
  }

  for (const text of input.onScreenTexts ?? []) {
    if (text.includes("\u2014") || text.includes("\u2013")) {
      violations.push(`Banned: Em/en dash detected in on-screen text: '${text}'.`);
    }
    if (text.includes("//") || text.includes("#001")) {
      violations.push(`Banned: Chrome token ('//' or '#001') detected in on-screen text: '${text}'.`);
    }
  }

  return {
    passed: violations.length === 0,
    violations,
  };
}

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CollisionResolution {
  captionBox: RectBox;
  widgetBox: RectBox;
  captionHidden: boolean;
  reason?: string;
}

export function boxesOverlap(a: RectBox, b: RectBox, margin = 12): boolean {
  return (
    a.x < b.x + b.width + margin &&
    a.x + a.width + margin > b.x &&
    a.y < b.y + b.height + margin &&
    a.y + a.height + margin > b.y
  );
}

/**
 * Guarantees ZERO widgets or text can ever clip off left, right, top, or bottom edges.
 */
export function clampBoxToSafeFrame(
  box: RectBox,
  canvasWidth = 1080,
  canvasHeight = 1920,
  padding = 48
): RectBox {
  const maxWidth = Math.max(1, canvasWidth - padding * 2);
  const maxHeight = Math.max(1, canvasHeight - padding * 2);
  const clampedW = Math.min(box.width, maxWidth);
  const clampedH = Math.min(box.height, maxHeight);

  const clampedX = Math.min(
    Math.max(padding, box.x),
    canvasWidth - padding - clampedW
  );
  const clampedY = Math.min(
    Math.max(padding, box.y),
    canvasHeight - padding - clampedH
  );

  return {
    x: clampedX,
    y: clampedY,
    width: clampedW,
    height: clampedH,
  };
}

/**
 * Automatically repositions or hides overlapping captions/cards so captions
 * NEVER collide with UI widgets, Finder rows, or the speaker's face.
 */
export function resolveNoCollision(
  captionBox: RectBox,
  widgetBox: RectBox,
  faceBox: RectBox,
  canvasWidth = 1080,
  canvasHeight = 1920,
  padding = 48
): CollisionResolution {
  const safeWidget = clampBoxToSafeFrame(widgetBox, canvasWidth, canvasHeight, padding);
  let candidate = clampBoxToSafeFrame(captionBox, canvasWidth, canvasHeight, padding);

  const hitsFace = boxesOverlap(candidate, faceBox, 16);
  const hitsWidget = boxesOverlap(candidate, safeWidget, 16);

  if (!hitsFace && !hitsWidget) {
    return { captionBox: candidate, widgetBox: safeWidget, captionHidden: false };
  }

  // Try candidate positions: just below face & above widget, or below widget, or above face
  const candidateYs = [
    faceBox.y + faceBox.height + 24,
    safeWidget.y - candidate.height - 20,
    safeWidget.y + safeWidget.height + 20,
    Math.max(padding, faceBox.y - candidate.height - 24),
  ];

  for (const tryY of candidateYs) {
    const shifted = clampBoxToSafeFrame(
      { ...candidate, y: tryY },
      canvasWidth,
      canvasHeight,
      padding
    );
    if (!boxesOverlap(shifted, faceBox, 16) && !boxesOverlap(shifted, safeWidget, 16)) {
      return {
        captionBox: shifted,
        widgetBox: safeWidget,
        captionHidden: false,
        reason: `Repositioned caption to y=${shifted.y} to avoid overlap`,
      };
    }
  }

  // If no collision-free slot exists (e.g. full-screen portal), hide external caption cleanly
  return {
    captionBox: candidate,
    widgetBox: safeWidget,
    captionHidden: true,
    reason: "Hidden external caption because widget/portal and face occupy safe slots",
  };
}
