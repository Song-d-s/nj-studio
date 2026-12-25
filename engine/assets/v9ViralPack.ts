import type React from "react";
import { staticFile } from "remotion";

// ============================================================================
// NJ STUDIO OS v9.0 — VIRAL ASSETS PACK REGISTRY (28 PRODUCTION PLATES & OVERLAYS)
// Location: .\engine\assets\v9ViralPack.ts
// ============================================================================

export type V9BlendMode = "normal" | "screen" | "multiply" | "overlay";

export interface V9AssetEntry {
  readonly id: V9AssetId;
  readonly relativePath: string;
  readonly blendMode: V9BlendMode;
  readonly category:
    | "paper_texture"
    | "light_leak_fx"
    | "3d_environment"
    | "tactile_backdrop"
    | "transparent_overlay";
  readonly usage: string;
}

export type V9AssetId =
  // Pack 1 (14 assets)
  | "aged_newsprint_blank"
  | "film_burn_35mm_orange_screen"
  | "prism_lens_flare_cyan_red_screen"
  | "dark_server_corridor_plate"
  | "obsidian_desk_topdown_plate"
  | "aurora_mesh_dark_satin_plate"
  | "red_thread_bokeh_plate"
  | "dark_topo_map_surface_blank"
  | "torn_paper_edge_vertical_mask"
  | "torn_paper_strip_horizontal_mask"
  | "crt_scanlines_vignette_overlay"
  | "film_grain_monochrome_35mm"
  | "halftone_dot_matrix_overlay"
  | "optical_focus_corners_minimal"
  // Pack 2 (14 assets)
  | "claude_warm_alabaster_editorial_canvas"
  | "golden_bokeh_dust_motes_screen"
  | "vhs_rgb_chromatic_glitch_strip_screen"
  | "cyber_globe_orbital_dark_plate"
  | "minimalist_glass_pedestal_stage"
  | "blueprint_cyan_architectural_grid"
  | "cork_evidence_board_clean_dark"
  | "kraft_manila_dossier_folder_texture"
  | "highlighter_stroke_yellow_rgba"
  | "highlighter_stroke_vermilion_rgba"
  | "red_ink_circle_handdrawn_rgba"
  | "glass_card_frame_specular_rgba"
  | "vignette_subtle_optical_rgba"
  | "camera_grid_rule_of_thirds_rgba";

export const V9_VIRAL_PACK: Record<V9AssetId, V9AssetEntry> = {
  aged_newsprint_blank: {
    id: "aged_newsprint_blank",
    relativePath: "assets/v9_viral_pack/01_paper_textures/aged_newsprint_blank.jpg",
    blendMode: "normal",
    category: "paper_texture",
    usage: "Blank warm archival newsprint backdrop for TactilePaperStage and MatchCutWordStack",
  },
  film_burn_35mm_orange_screen: {
    id: "film_burn_35mm_orange_screen",
    relativePath: "assets/v9_viral_pack/02_light_leaks_and_fx/film_burn_35mm_orange_screen.jpg",
    blendMode: "screen",
    category: "light_leak_fx",
    usage: "35mm orange-red analog film burn light leak on pure black for scene transitions",
  },
  prism_lens_flare_cyan_red_screen: {
    id: "prism_lens_flare_cyan_red_screen",
    relativePath: "assets/v9_viral_pack/02_light_leaks_and_fx/prism_lens_flare_cyan_red_screen.jpg",
    blendMode: "screen",
    category: "light_leak_fx",
    usage: "Anamorphic cyan/vermilion optical prism flare on pure black for tech transitions",
  },
  dark_server_corridor_plate: {
    id: "dark_server_corridor_plate",
    relativePath: "assets/v9_viral_pack/03_3d_environments/dark_server_corridor_plate.jpg",
    blendMode: "normal",
    category: "3d_environment",
    usage: "Text-free dark obsidian server corridor backdrop for TextBehindSubject and PaperRipPortal",
  },
  obsidian_desk_topdown_plate: {
    id: "obsidian_desk_topdown_plate",
    relativePath: "assets/v9_viral_pack/03_3d_environments/obsidian_desk_topdown_plate.jpg",
    blendMode: "normal",
    category: "3d_environment",
    usage: "Top-down tungsten-lit dark charcoal desk backdrop for Dossier3DStage and cutouts",
  },
  aurora_mesh_dark_satin_plate: {
    id: "aurora_mesh_dark_satin_plate",
    relativePath: "assets/v9_viral_pack/03_3d_environments/aurora_mesh_dark_satin_plate.jpg",
    blendMode: "normal",
    category: "3d_environment",
    usage: "Dark satin crimson-indigo aurora backdrop for SpatialGlassBento and AuroraBezierFlow",
  },
  red_thread_bokeh_plate: {
    id: "red_thread_bokeh_plate",
    relativePath: "assets/v9_viral_pack/04_tactile_backdrops/red_thread_bokeh_plate.jpg",
    blendMode: "screen",
    category: "tactile_backdrop",
    usage: "Text-free dark optical bokeh crimson investigation threads background",
  },
  dark_topo_map_surface_blank: {
    id: "dark_topo_map_surface_blank",
    relativePath: "assets/v9_viral_pack/04_tactile_backdrops/dark_topo_map_surface_blank.jpg",
    blendMode: "normal",
    category: "tactile_backdrop",
    usage: "Text-free matte dark topographic contour map texture",
  },
  torn_paper_edge_vertical_mask: {
    id: "torn_paper_edge_vertical_mask",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/torn_paper_edge_vertical_mask.png",
    blendMode: "normal",
    category: "transparent_overlay",
    usage: "True-alpha vertical jagged torn paper seam for PaperRipPortal and split-screens",
  },
  torn_paper_strip_horizontal_mask: {
    id: "torn_paper_strip_horizontal_mask",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/torn_paper_strip_horizontal_mask.png",
    blendMode: "normal",
    category: "transparent_overlay",
    usage: "True-alpha horizontal torn newsprint strip for MatchCutWordStack headlines",
  },
  crt_scanlines_vignette_overlay: {
    id: "crt_scanlines_vignette_overlay",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/crt_scanlines_vignette_overlay.png",
    blendMode: "multiply",
    category: "transparent_overlay",
    usage: "Crisp 1080p CRT scanlines and subtle optical corner falloff for CurvedCRTStage",
  },
  film_grain_monochrome_35mm: {
    id: "film_grain_monochrome_35mm",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/film_grain_monochrome_35mm.png",
    blendMode: "overlay",
    category: "transparent_overlay",
    usage: "Unified monochrome 35mm documentary finishing grain pass",
  },
  halftone_dot_matrix_overlay: {
    id: "halftone_dot_matrix_overlay",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/halftone_dot_matrix_overlay.png",
    blendMode: "screen",
    category: "transparent_overlay",
    usage: "Subtle precision dot-matrix grid for Linear/Stripe and Apple bento scenes",
  },
  optical_focus_corners_minimal: {
    id: "optical_focus_corners_minimal",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/optical_focus_corners_minimal.png",
    blendMode: "screen",
    category: "transparent_overlay",
    usage: "Minimal full-bleed optical focus corners for macro UI/evidence zooms",
  },
  claude_warm_alabaster_editorial_canvas: {
    id: "claude_warm_alabaster_editorial_canvas",
    relativePath: "assets/v9_viral_pack/01_paper_textures/claude_warm_alabaster_editorial_canvas.jpg",
    blendMode: "normal",
    category: "paper_texture",
    usage: "Warm alabaster (#F5F2EB) matte editorial paper canvas for light-mode polarity flips",
  },
  golden_bokeh_dust_motes_screen: {
    id: "golden_bokeh_dust_motes_screen",
    relativePath: "assets/v9_viral_pack/02_light_leaks_and_fx/golden_bokeh_dust_motes_screen.jpg",
    blendMode: "screen",
    category: "light_leak_fx",
    usage: "Floating warm golden bokeh and cinematic dust motes on pure black for 3D atmosphere",
  },
  vhs_rgb_chromatic_glitch_strip_screen: {
    id: "vhs_rgb_chromatic_glitch_strip_screen",
    relativePath: "assets/v9_viral_pack/02_light_leaks_and_fx/vhs_rgb_chromatic_glitch_strip_screen.jpg",
    blendMode: "screen",
    category: "light_leak_fx",
    usage: "Analog VHS RGB chromatic tracking glitch light streaks on pure black for impact cuts",
  },
  cyber_globe_orbital_dark_plate: {
    id: "cyber_globe_orbital_dark_plate",
    relativePath: "assets/v9_viral_pack/03_3d_environments/cyber_globe_orbital_dark_plate.jpg",
    blendMode: "normal",
    category: "3d_environment",
    usage: "Low-orbit Earth night-side curvature with amber city networks for geopolitical hooks",
  },
  minimalist_glass_pedestal_stage: {
    id: "minimalist_glass_pedestal_stage",
    relativePath: "assets/v9_viral_pack/03_3d_environments/minimalist_glass_pedestal_stage.jpg",
    blendMode: "normal",
    category: "3d_environment",
    usage: "Minimalist dark satin studio stage with soft spotlight reflection",
  },
  blueprint_cyan_architectural_grid: {
    id: "blueprint_cyan_architectural_grid",
    relativePath: "assets/v9_viral_pack/03_3d_environments/blueprint_cyan_architectural_grid.jpg",
    blendMode: "normal",
    category: "3d_environment",
    usage: "Moody dark slate-navy engineering blueprint grid with faint compass arcs",
  },
  cork_evidence_board_clean_dark: {
    id: "cork_evidence_board_clean_dark",
    relativePath: "assets/v9_viral_pack/04_tactile_backdrops/cork_evidence_board_clean_dark.jpg",
    blendMode: "normal",
    category: "tactile_backdrop",
    usage: "Moody side-lit dark vintage cork and charcoal felt investigation wall texture",
  },
  kraft_manila_dossier_folder_texture: {
    id: "kraft_manila_dossier_folder_texture",
    relativePath: "assets/v9_viral_pack/04_tactile_backdrops/kraft_manila_dossier_folder_texture.jpg",
    blendMode: "normal",
    category: "tactile_backdrop",
    usage: "Warm kraft manila archival dossier folder cardstock texture",
  },
  highlighter_stroke_yellow_rgba: {
    id: "highlighter_stroke_yellow_rgba",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/highlighter_stroke_yellow_rgba.png",
    blendMode: "multiply",
    category: "transparent_overlay",
    usage: "True-alpha hand-drawn yellow highlighter swipe strip",
  },
  highlighter_stroke_vermilion_rgba: {
    id: "highlighter_stroke_vermilion_rgba",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/highlighter_stroke_vermilion_rgba.png",
    blendMode: "multiply",
    category: "transparent_overlay",
    usage: "True-alpha hand-drawn vermilion-red editorial marker swipe strip",
  },
  red_ink_circle_handdrawn_rgba: {
    id: "red_ink_circle_handdrawn_rgba",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/red_ink_circle_handdrawn_rgba.png",
    blendMode: "normal",
    category: "transparent_overlay",
    usage: "True-alpha hand-drawn vermilion marker oval loop for numbers, dates, and faces",
  },
  glass_card_frame_specular_rgba: {
    id: "glass_card_frame_specular_rgba",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/glass_card_frame_specular_rgba.png",
    blendMode: "normal",
    category: "transparent_overlay",
    usage: "True-alpha rounded frosted-glass bento card frame with specular border",
  },
  vignette_subtle_optical_rgba: {
    id: "vignette_subtle_optical_rgba",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/vignette_subtle_optical_rgba.png",
    blendMode: "normal",
    category: "transparent_overlay",
    usage: "Ultra-subtle optical lens falloff (zero heavy black edge scrims)",
  },
  camera_grid_rule_of_thirds_rgba: {
    id: "camera_grid_rule_of_thirds_rgba",
    relativePath: "assets/v9_viral_pack/05_transparent_overlays/camera_grid_rule_of_thirds_rgba.png",
    blendMode: "screen",
    category: "transparent_overlay",
    usage: "Subtle 12% alpha rule-of-thirds optical framing grid (zero top bar, zero text)",
  },
};

export function getV9AssetSrc(id: V9AssetId): string {
  return staticFile(V9_VIRAL_PACK[id].relativePath);
}

export function getV9AssetStyle(
  id: V9AssetId,
  opacity = 1
): React.CSSProperties {
  return {
    mixBlendMode: V9_VIRAL_PACK[id].blendMode,
    opacity,
    pointerEvents: "none",
  };
}
