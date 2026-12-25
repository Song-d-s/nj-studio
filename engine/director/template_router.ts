/**
 * NJ Studio OS v13.3 - Smart Template Router
 * Resolves the canonical production blueprint (style preset, BGM lane, SFX groups,
 * typography floors, camera rig, and reference compositions) for all 8 proven modes.
 * Includes recommended_utility_skills and rhythmRule for v13.3 motion-FX suite.
 */

import routerConfig from "./template_router.json";
import {
  CREATOR_STYLE_PRESETS,
  type CreatorStylePreset,
  type CreatorStylePresetId,
} from "../v13/CreatorStylePresets";

export type ProductionMode =
  | "voiceless_gaming_short"
  | "saas_fastcut_launch"
  | "cinema_3d_mascot"
  | "dev_stat_showcase"
  | "investigative_dossier"
  | "sim_3d_whatif"
  | "creator_talking_head"
  | "code_2d_explainer"
  | "ugc_editorial_reel";

export type AspectRatio = "9:16" | "16:9";

export interface FootageQualityPrecheck {
  background_brighter_than_face?: boolean;
  lighting_contrast_ratio?: number;
  headroom_ratio?: number;
}

export interface ModeRouterEntry {
  default_aspect: AspectRatio;
  supported_aspects: AspectRatio[];
  fps: number;
  lufs_target: number;
  style_preset: CreatorStylePresetId;
  bgm_preferred_tracks: string[];
  sfx_groups: string[];
  required_modules: string[];
  recommended_utility_skills?: string[];
  rhythmRule?: string;
  min_headline_px: number;
  min_label_px: number;
  reference_files: string[];
  fonts: string[];
  camera_rig: string;
  notes: string;
}

export interface ProductionBlueprint extends ModeRouterEntry {
  mode: ProductionMode;
  aspectRatio: AspectRatio;
  canvasWidth: number;
  canvasHeight: number;
  captionSafeMaxY: number;
  stylePresetConfig: CreatorStylePreset;
  warnings: string[];
  recommended_utility_skills: string[];
  rhythmRule: string;
}

interface RouterJsonShape {
  version: string;
  modes: Record<ProductionMode, ModeRouterEntry>;
}

const ROUTER_DATA = routerConfig as unknown as RouterJsonShape;

export const ALL_PRODUCTION_MODES = Object.keys(ROUTER_DATA.modes) as ProductionMode[];

/**
 * Resolves a complete, validated OS v13.2 production blueprint for a given mode and aspect ratio.
 */
export function resolveProductionBlueprint(
  mode: ProductionMode,
  aspectRatio?: AspectRatio,
  footagePrecheck?: FootageQualityPrecheck
): ProductionBlueprint {
  const entry = ROUTER_DATA.modes[mode];
  if (!entry) {
    throw new Error(`Unknown NJ Studio production mode: '${String(mode)}'`);
  }

  const resolvedAspect: AspectRatio = aspectRatio ?? entry.default_aspect;
  const warnings: string[] = [];

  if (!entry.supported_aspects.includes(resolvedAspect)) {
    warnings.push(
      `Mode '${mode}' prefers ${entry.supported_aspects.join(" or ")}, got '${resolvedAspect}'. Wrap mismatched clips in <AspectSafeBroll />.`
    );
  }

  if (mode === "creator_talking_head" || mode === "ugc_editorial_reel") {
    if (!footagePrecheck) {
      warnings.push(
        `${mode} recommends pregrade_ugc.py / footage_analyzer.py pre-check before rendering.`
      );
    } else if (footagePrecheck.background_brighter_than_face) {
      warnings.push(
        "WARNING: background_brighter_than_face is true. Apply subject_matte.py separation and darken background plate before compositing."
      );
    }
  }

  const isVertical = resolvedAspect === "9:16";
  const canvasWidth = isVertical ? 1080 : 1920;
  const canvasHeight = isVertical ? 1920 : 1080;
  const minHeadlinePx = Math.max(entry.min_headline_px, isVertical ? 68 : 84);
  const minLabelPx = Math.max(entry.min_label_px, 26);
  const captionSafeMaxY = isVertical ? 1248 : 940;

  const stylePresetConfig =
    CREATOR_STYLE_PRESETS[entry.style_preset] ?? CREATOR_STYLE_PRESETS.devin_nexus_dark;

  return {
    ...entry,
    mode,
    aspectRatio: resolvedAspect,
    canvasWidth,
    canvasHeight,
    min_headline_px: minHeadlinePx,
    min_label_px: minLabelPx,
    captionSafeMaxY,
    stylePresetConfig,
    warnings,
    recommended_utility_skills: entry.recommended_utility_skills ?? [],
    rhythmRule: entry.rhythmRule ?? "",
  };
}
