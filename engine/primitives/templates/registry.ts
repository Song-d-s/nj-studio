/**
 * NJ STUDIO OS v6.2 — TEMPLATE REGISTRY & METADATA SYSTEM
 * Complete 30-Template Blueprint Catalog for ZeroDay Lore & List Loot
 */

import { StylePackId } from "../theme/ThemeTokens";

export interface NJTemplateSlot {
  text: number;
  images: number;
  logos?: number;
  dataPoints?: number;
  cutouts?: number;
}

export interface SFXCue {
  frame: number;
  sfx: string;
  gainDb: number;
}

export interface NJTemplateSpec {
  id: string;
  name: string;
  category: "title" | "ui" | "chart" | "3d" | "collage";
  aspect: ("9:16" | "16:9" | "4:5")[];
  durationSec: number;
  durationFrames: number;
  slots: NJTemplateSlot;
  sfxCues: SFXCue[];
  description: string;
  clearedFonts: string[];
  recommendedPalettes: string[];
  defaultStylePack?: StylePackId;
}

export const NJ_TEMPLATE_CATALOG: Record<string, NJTemplateSpec> = {
  // 1
  Title_StatueTextBehind: {
    id: "Title_StatueTextBehind",
    name: "Text-Behind Statue Knockout",
    category: "title",
    aspect: ["9:16", "16:9"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 0, cutouts: 1 },
    sfxCues: [{ frame: 0, sfx: "sub_bass_boom", gainDb: -11 }],
    description: "Giant condensed white headline behind foreground statue/silhouette + crimson sun disc + drifting bottom mist.",
    clearedFonts: ["Anton", "Inter"],
    recommendedPalettes: ["Obsidian & Gold", "Warm Archival Paper"],
  },
  // 2
  Title_SwingingLampReveal: {
    id: "Title_SwingingLampReveal",
    name: "Swinging Lamp Spotlight",
    category: "title",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0 },
    sfxCues: [
      { frame: 0, sfx: "soft_hum", gainDb: -26 },
      { frame: 15, sfx: "swing_whoosh", gainDb: -20 },
    ],
    description: "Overhead pendulum bulb swinging casting radial light cone illuminating hidden headline via mix-blend-screen.",
    clearedFonts: ["Anton", "Syne"],
    recommendedPalettes: ["Obsidian & Gold", "Titanium Black"],
  },
  // 3
  Title_FlashlightBeamInvert: {
    id: "Title_FlashlightBeamInvert",
    name: "Flashlight Beam Inversion",
    category: "title",
    aspect: ["16:9", "9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 0 },
    sfxCues: [
      { frame: 2, sfx: "switch_click", gainDb: -15 },
      { frame: 8, sfx: "whoosh", gainDb: -16 },
    ],
    description: "Crisp light canvas where a dark indigo volumetric beam sweeps inverting centered text to crisp white.",
    clearedFonts: ["Anton", "JetBrains Mono"],
    recommendedPalettes: ["Swiss Brutalist Light Paper"],
  },
  // 4
  Title_DoorwayFloorBeam: {
    id: "Title_DoorwayFloorBeam",
    name: "Doorway Perspective Floor Beam",
    category: "title",
    aspect: ["16:9", "9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0 },
    sfxCues: [
      { frame: 0, sfx: "low_swell", gainDb: -14 },
      { frame: 20, sfx: "sub_drop", gainDb: -11 },
    ],
    description: "Glowing doorway opens in dark wall casting golden trapezoid light on floor with perspective-skewed rotateX(62deg) title.",
    clearedFonts: ["Anton", "JetBrains Mono"],
    recommendedPalettes: ["Obsidian & Gold"],
  },
  // 5
  Title_PaperStripRapidCut: {
    id: "Title_PaperStripRapidCut",
    name: "Torn Paper Strip Rapid Cut",
    category: "title",
    aspect: ["9:16"],
    durationSec: 3.0,
    durationFrames: 90,
    slots: { text: 1, images: 6 },
    sfxCues: [
      { frame: 0, sfx: "paper_snap", gainDb: -15 },
      { frame: 6, sfx: "paper_snap", gainDb: -15 },
      { frame: 12, sfx: "paper_snap", gainDb: -15 },
      { frame: 18, sfx: "paper_snap", gainDb: -15 },
      { frame: 24, sfx: "paper_snap", gainDb: -15 },
      { frame: 30, sfx: "paper_snap", gainDb: -15 },
    ],
    description: "Ragged crimson torn-paper strip pinned center (-1.5deg) while 6 studio textures hard-cut every 6 frames behind.",
    clearedFonts: ["Anton", "Inter"],
    recommendedPalettes: ["Brutalist Paper Collage", "Warm Archival Paper"],
  },
  // 6
  Title_3DWordWheelDrum: {
    id: "Title_3DWordWheelDrum",
    name: "3D Cylindrical Word Wheel Drum",
    category: "title",
    aspect: ["9:16", "16:9"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 8, images: 0 },
    sfxCues: [
      { frame: 0, sfx: "ratchet_tick", gainDb: -21 },
      { frame: 30, sfx: "ratchet_tick", gainDb: -21 },
      { frame: 60, sfx: "ratchet_tick", gainDb: -21 },
      { frame: 90, sfx: "ratchet_tick", gainDb: -21 },
      { frame: 120, sfx: "lock_chime", gainDb: -17 },
    ],
    description: "Static left prefix beside vertical 3D cylindrical word drum rotating smoothly through 6-10 terms with gradient mask fade.",
    clearedFonts: ["Inter", "Syne"],
    recommendedPalettes: ["Cyber HUD", "Apple Liquid Glass"],
  },
  // 7
  Stage3D_RotatingCardRing: {
    id: "Stage3D_RotatingCardRing",
    name: "3D Rotating Footage Card Ring",
    category: "3d",
    aspect: ["16:9", "9:16"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 1, images: 8 },
    sfxCues: [
      { frame: 0, sfx: "smooth_whoosh", gainDb: -16 },
      { frame: 90, sfx: "zoom_impact", gainDb: -14 },
    ],
    description: "8-10 media cards arranged in a circular 3D cylinder orbiting smoothly around Y-axis before zooming into Card #1.",
    clearedFonts: ["JetBrains Mono", "Inter"],
    recommendedPalettes: ["Obsidian & Gold", "Cyber Horizon"],
  },
  // 8
  UI_GlassDockHoverMagnify: {
    id: "UI_GlassDockHoverMagnify",
    name: "4-Icon Frosted Glass Dock Hover",
    category: "ui",
    aspect: ["16:9", "9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0, logos: 4 },
    sfxCues: [
      { frame: 10, sfx: "glass_hover_tick", gainDb: -24 },
      { frame: 35, sfx: "glass_hover_tick", gainDb: -24 },
      { frame: 60, sfx: "glass_hover_tick", gainDb: -24 },
      { frame: 85, sfx: "glass_click", gainDb: -16 },
    ],
    description: "Frosted macOS-style 4-icon glass dock over dark horizon; Bézier cursor glides across icons scaling each 1.32x with lift.",
    clearedFonts: ["Inter", "Space Grotesk"],
    recommendedPalettes: ["Apple Liquid Glass", "Obsidian Glass"],
  },
  // 9
  UI_TiltedSocialReplyZoom: {
    id: "UI_TiltedSocialReplyZoom",
    name: "Tilted Social Post Reply Zoom",
    category: "ui",
    aspect: ["9:16", "16:9"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 3, images: 1 },
    sfxCues: [
      { frame: 0, sfx: "paper_slide", gainDb: -17 },
      { frame: 25, sfx: "keystrokes_rapid", gainDb: -18 },
      { frame: 95, sfx: "send_chime", gainDb: -16 },
    ],
    description: "Frosted social cards fan out in 2.5D tilt (-4deg); camera zooms 1.7x into reply input as cursor clicks and types live response.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Swiss Brutalist Light Paper", "Warm Archival Paper"],
  },
  // 10
  Chart_LineLogoBounce: {
    id: "Chart_LineLogoBounce",
    name: "Rising Line Chart Logo Bounce",
    category: "chart",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 0, logos: 1, dataPoints: 1 },
    sfxCues: [
      { frame: 15, sfx: "bounce_tick", gainDb: -20 },
      { frame: 45, sfx: "bounce_tick", gainDb: -20 },
      { frame: 80, sfx: "peak_chime", gainDb: -15 },
    ],
    description: "Rising SVG gradient spline draws via evolvePath while circular emblem physically bounces along curve with trailing +180% tag.",
    clearedFonts: ["JetBrains Mono", "Inter"],
    recommendedPalettes: ["Obsidian & Gold", "Cyber Voltage"],
  },
  // 11
  Chart_6BarMetallicGrowth: {
    id: "Chart_6BarMetallicGrowth",
    name: "6-Bar Metallic Gold Growth",
    category: "chart",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0, dataPoints: 6 },
    sfxCues: [
      { frame: 5, sfx: "marimba_1", gainDb: -19 },
      { frame: 8, sfx: "marimba_2", gainDb: -19 },
      { frame: 11, sfx: "marimba_3", gainDb: -19 },
      { frame: 14, sfx: "marimba_4", gainDb: -19 },
      { frame: 17, sfx: "marimba_5", gainDb: -19 },
      { frame: 20, sfx: "marimba_6", gainDb: -16 },
    ],
    description: "6 vertical metallic bars scale scaleY(0->1) left-to-right with 3-frame spring staggers and gold gradient caps.",
    clearedFonts: ["Inter", "Bebas Neue"],
    recommendedPalettes: ["Obsidian & Gold", "Luxury Noir"],
  },
  // 12
  Collage_CrowdSpotlightHero: {
    id: "Collage_CrowdSpotlightHero",
    name: "Crowd Silhouette Spotlight Hero",
    category: "collage",
    aspect: ["16:9", "9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 0, cutouts: 5 },
    sfxCues: [
      { frame: 5, sfx: "spotlight_clunk", gainDb: -15 },
      { frame: 20, sfx: "sub_swell", gainDb: -13 },
    ],
    description: "Layered dark silhouette crowd; bright volumetric spotlight cone sweeps across illuminating one glowing white hero cutout.",
    clearedFonts: ["Anton", "Inter"],
    recommendedPalettes: ["Obsidian Dark", "Courthouse Noir"],
  },
  // 13
  UI_NeonSearchPillClick: {
    id: "UI_NeonSearchPillClick",
    name: "Neon Search Pill + Bézier Click",
    category: "ui",
    aspect: ["16:9", "9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0 },
    sfxCues: [
      { frame: 15, sfx: "keystrokes_rapid", gainDb: -18 },
      { frame: 70, sfx: "mouse_click", gainDb: -15 },
    ],
    description: "Deep indigo stage with glowing neon-rimmed search bar typing live + outline triangle cursor click.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Cyber HUD & Radar", "Apple Liquid Glass"],
  },
  // 14
  Stage3D_IsometricPrismGrid: {
    id: "Stage3D_IsometricPrismGrid",
    name: "3D Prism + Dashed Quadrants",
    category: "3d",
    aspect: ["16:9", "9:16"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 4, images: 0 },
    sfxCues: [
      { frame: 10, sfx: "digital_tick", gainDb: -18 },
      { frame: 25, sfx: "digital_tick", gainDb: -18 },
      { frame: 40, sfx: "digital_tick", gainDb: -18 },
      { frame: 55, sfx: "digital_tick", gainDb: -18 },
    ],
    description: "Rotating 3D glowing prism over dark grid flanked by dashed yellow quadrant dividers revealing 01-04 callouts.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Cyber HUD & Radar", "Apple Liquid Glass"],
  },
  // 15
  Collage_ArchivalNewspaperZoom: {
    id: "Collage_ArchivalNewspaperZoom",
    name: "Archival Newspaper Evidence Zoom",
    category: "collage",
    aspect: ["16:9", "9:16"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 2, images: 1 },
    sfxCues: [
      { frame: 0, sfx: "paper_rustle", gainDb: -15 },
      { frame: 15, sfx: "highlighter_glide", gainDb: -19 },
    ],
    description: "3D tilted macro DOF paper evidence sheet on paper_archival_master.jpg with masking-tape corners, cast drop shadow, 0.4%/s push, and headline-only red-to-gold underline.",
    clearedFonts: ["Playfair Display", "JetBrains Mono"],
    recommendedPalettes: ["Warm Archival Paper", "Swiss Brutalist"],
  },
  // 16
  Collage_BoardgameRoadOrb: {
    id: "Collage_BoardgameRoadOrb",
    name: "Paper Boardgame Road Trace",
    category: "collage",
    aspect: ["16:9", "9:16"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 4, images: 0 },
    sfxCues: [
      { frame: 0, sfx: "paper_rustle", gainDb: -15 },
      { frame: 20, sfx: "sliding_whoosh", gainDb: -19 },
    ],
    description: "Warm parchment map with curved dark road and a glowing white orb tracing between 4 story milestones.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Warm Archival Paper", "Swiss Brutalist Light Paper"],
  },
  // 17
  Collage_PlayingCardsFan: {
    id: "Collage_PlayingCardsFan",
    name: "Overhead Playing Cards Fan",
    category: "collage",
    aspect: ["16:9"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0 },
    sfxCues: [{ frame: 10, sfx: "card_fan_snap", gainDb: -14 }],
    description: "3 ornate vintage playing cards on warm linen cloth fan open (±14deg) revealing bold serif keyword underneath.",
    clearedFonts: ["Playfair Display", "Inter", "JetBrains Mono"],
    recommendedPalettes: ["Warm Archival Paper", "Swiss Brutalist Light Paper"],
  },
  // 18
  Collage_PolaroidSunlitDrop: {
    id: "Collage_PolaroidSunlitDrop",
    name: "Polaroid Sunlit Wall Drop",
    category: "collage",
    aspect: ["9:16"],
    durationSec: 3.0,
    durationFrames: 90,
    slots: { text: 1, images: 1 },
    sfxCues: [
      { frame: 0, sfx: "airy_drop", gainDb: -17 },
      { frame: 18, sfx: "paper_tap", gainDb: -16 },
    ],
    description: "Halftone teal sunlit wall; Polaroid snapshot drops from top with 3D tilt bounce and soft drop shadow.",
    clearedFonts: ["Inter", "Caveat", "JetBrains Mono"],
    recommendedPalettes: ["Retro Halftone & Paper Collage", "Swiss Brutalist"],
  },
  // 19
  Title_StackingGlassPyramid: {
    id: "Title_StackingGlassPyramid",
    name: "Stacking 3D Glass Pyramid",
    category: "title",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0 },
    sfxCues: [
      { frame: 0, sfx: "weighted_thud", gainDb: -16 },
      { frame: 6, sfx: "weighted_thud", gainDb: -16 },
      { frame: 12, sfx: "weighted_thud", gainDb: -16 },
      { frame: 18, sfx: "weighted_thud", gainDb: -16 },
    ],
    description: "Clean light canvas with bold blue headline as 4 translucent glass pyramid tiers drop and stack below.",
    clearedFonts: ["Anton", "Inter"],
    recommendedPalettes: ["Swiss Brutalist Light Paper", "Apple Liquid Glass"],
  },
  // 20
  Collage_7PhotoRedPoster: {
    id: "Collage_7PhotoRedPoster",
    name: "7-Photo Film Collage Poster",
    category: "collage",
    aspect: ["9:16"],
    durationSec: 3.0,
    durationFrames: 90,
    slots: { text: 3, images: 7 },
    sfxCues: [
      { frame: 0, sfx: "shutter_click", gainDb: -16 },
      { frame: 20, sfx: "impact_boom", gainDb: -11 },
    ],
    description: "Tiled vertical film-strip collage behind massive crimson stacked poster typography.",
    clearedFonts: ["Anton", "JetBrains Mono"],
    recommendedPalettes: ["Noir Crimson", "Retro Halftone & Paper"],
  },
  // 21
  Chart_VShapeDropRecovery: {
    id: "Chart_VShapeDropRecovery",
    name: "V-Shape Drop & Recovery",
    category: "chart",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 0, dataPoints: 2 },
    sfxCues: [
      { frame: 10, sfx: "downward_whoosh", gainDb: -16 },
      { frame: 50, sfx: "upward_swell", gainDb: -14 },
    ],
    description: "Sharp downward plunge rebounding steeply into a centered glowing circular emblem.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Obsidian & Gold", "Cyber HUD & Radar"],
  },
  // 22
  Collage_SunburstCutoutMoney: {
    id: "Collage_SunburstCutoutMoney",
    name: "Sunburst Cutout + Cash Fan",
    category: "collage",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 0, cutouts: 1 },
    sfxCues: [
      { frame: 0, sfx: "cash_rustle", gainDb: -15 },
      { frame: 20, sfx: "punchy_slam", gainDb: -12 },
    ],
    description: "Rotating crimson/cream sunburst rays with cutout silhouette and bold word-by-word slam.",
    clearedFonts: ["Anton", "JetBrains Mono"],
    recommendedPalettes: ["Brutalist Paper Collage", "Retro Halftone & Paper"],
  },
  // 23
  UI_SocialSaveBookmark: {
    id: "UI_SocialSaveBookmark",
    name: "Social Post Save Bookmark",
    category: "ui",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 1 },
    sfxCues: [
      { frame: 5, sfx: "scroll_tick", gainDb: -22 },
      { frame: 45, sfx: "bookmark_snap", gainDb: -15 },
    ],
    description: "Vertical social card scrolls up as cursor taps the Save bookmark icon (snapping to crimson).",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Swiss Brutalist Light Paper", "Warm Archival Paper"],
  },
  // 24
  UI_SignalLinesNeuralFan: {
    id: "UI_SignalLinesNeuralFan",
    name: "AI Signal-Line Neural Fan",
    category: "ui",
    aspect: ["16:9", "9:16"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 5, images: 0 },
    sfxCues: [{ frame: 0, sfx: "digital_pulse", gainDb: -18 }],
    description: "Glowing white Bézier signal lines branch outward from one node to 5 labeled motion modules.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Cyber HUD & Radar", "Obsidian & Gold"],
  },
  // 25
  Chart_StackedTunnelCounter: {
    id: "Chart_StackedTunnelCounter",
    name: "Stacked Photo Tunnel Counter",
    category: "chart",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 6 },
    sfxCues: [{ frame: 0, sfx: "mechanical_tick", gainDb: -20 }],
    description: "Top and bottom perspective card stacks framing a rapid spring counter (170M Users).",
    clearedFonts: ["Anton", "JetBrains Mono", "Inter"],
    recommendedPalettes: ["Swiss Brutalist Light Paper", "Obsidian & Gold"],
  },
  // 26
  Title_DiagonalEchoSweep: {
    id: "Title_DiagonalEchoSweep",
    name: "Diagonal Kinetic Echo Sweep",
    category: "title",
    aspect: ["9:16", "16:9"],
    durationSec: 3.0,
    durationFrames: 90,
    slots: { text: 1, images: 0 },
    sfxCues: [{ frame: 0, sfx: "whip_whoosh", gainDb: -15 }],
    description: "Giant tilted repeated text lines sweeping diagonally with highlighted center hero row.",
    clearedFonts: ["Anton"],
    recommendedPalettes: ["Warm Archival Paper", "Swiss Brutalist Light Paper"],
  },
  // 27
  Stage3D_BrainOrbitToolkit: {
    id: "Stage3D_BrainOrbitToolkit",
    name: "Brain + 5 Orbiting Tool Icons",
    category: "3d",
    aspect: ["9:16"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 1, images: 0, logos: 5 },
    sfxCues: [{ frame: 0, sfx: "orbit_hum", gainDb: -24 }],
    description: "Stylized central brain emblem pulsing while 5 glowing square toolkit icons orbit smoothly around it.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Apple Liquid Glass", "Swiss Brutalist Light Paper"],
  },
  // 28
  Title_5StepHandNumbers: {
    id: "Title_5StepHandNumbers",
    name: "5-Step Crimson Hand Numbers",
    category: "title",
    aspect: ["9:16"],
    durationSec: 5.0,
    durationFrames: 150,
    slots: { text: 5, images: 0 },
    sfxCues: [
      { frame: 5, sfx: "ascending_pop", gainDb: -17 },
      { frame: 12, sfx: "ascending_pop", gainDb: -17 },
      { frame: 19, sfx: "ascending_pop", gainDb: -17 },
      { frame: 26, sfx: "ascending_pop", gainDb: -17 },
      { frame: 33, sfx: "ascending_pop", gainDb: -17 },
    ],
    description: "Deep crimson glow backdrop with numbered diamond badges 1->5 popping sequentially in an arc.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Noir Crimson", "Obsidian & Gold"],
  },
  // 29
  Title_GlassDiscRingReveal: {
    id: "Title_GlassDiscRingReveal",
    name: "Glass Disc Luminous Ring",
    category: "title",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0 },
    sfxCues: [
      { frame: 0, sfx: "glass_shimmer", gainDb: -16 },
      { frame: 20, sfx: "lock_chime", gainDb: -15 },
    ],
    description: "3D tilted luminous cyan-violet halo ring expanding smoothly around centered typography.",
    clearedFonts: ["Inter", "Anton"],
    recommendedPalettes: ["Cyber HUD & Radar", "Apple Liquid Glass"],
  },
  // 30
  UI_HalftoneGlassRippleClick: {
    id: "UI_HalftoneGlassRippleClick",
    name: "Halftone Glass Button Ripple",
    category: "ui",
    aspect: ["16:9", "9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 1, images: 0 },
    sfxCues: [
      { frame: 40, sfx: "mouse_click", gainDb: -15 },
      { frame: 42, sfx: "resonant_pop", gainDb: -14 },
    ],
    description: "Frosted glass prompt bar over moody canyon backdrop firing a radial halftone dot-matrix wave on click.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Apple Liquid Glass", "Retro Halftone & Paper"],
  },
  // Pro Addition 31: Chart_DarkRedMetricDrop
  Chart_DarkRedMetricDrop: {
    id: "Chart_DarkRedMetricDrop",
    name: "Dark Red Metric Crash Drop",
    category: "chart",
    aspect: ["9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 2, images: 0, dataPoints: 1 },
    sfxCues: [
      { frame: 0, sfx: "sub_bass_boom", gainDb: -11 },
      { frame: 15, sfx: "digital_glitch", gainDb: -17 },
    ],
    description: "High-contrast dark noir background; giant crimson metric with down arrow and shock red glow (-84.2%).",
    clearedFonts: ["Anton", "JetBrains Mono", "Inter"],
    recommendedPalettes: ["Dark Noir Dossier", "Noir Crimson"],
  },
  // Pro Addition 32: Chart_2LineTiltedTechCard
  Chart_2LineTiltedTechCard: {
    id: "Chart_2LineTiltedTechCard",
    name: "2-Line Tilted 2.5D Tech Card",
    category: "chart",
    aspect: ["16:9", "9:16"],
    durationSec: 4.0,
    durationFrames: 120,
    slots: { text: 3, images: 0, dataPoints: 2 },
    sfxCues: [
      { frame: 5, sfx: "paper_slide", gainDb: -17 },
      { frame: 40, sfx: "peak_chime", gainDb: -15 },
    ],
    description: "2.5D tilted tech spec card with 2 comparative SVG metric curves (cyan vs crimson) and live delta badge.",
    clearedFonts: ["Inter", "JetBrains Mono"],
    recommendedPalettes: ["Cyber HUD & Radar", "Apple Liquid Glass"],
  },
  // MotionVideo Adapted 33: MotionVideo_LaunchHero
  MotionVideo_LaunchHero: {
    id: "MotionVideo_LaunchHero",
    name: "MotionVideo Cinematic Launch Hero",
    category: "ui",
    aspect: ["9:16", "16:9"],
    durationSec: 5.0,
    durationFrames: 300,
    slots: { text: 3, images: 1, dataPoints: 8 },
    sfxCues: [
      { frame: 0, sfx: "sub_bass_boom", gainDb: -12 },
      { frame: 18, sfx: "keystroke_thock", gainDb: -16 },
      { frame: 45, sfx: "whip_whoosh", gainDb: -15 },
    ],
    description: "Cinematic DP oblique macro stage with motivated reading-direction camera drift, live chip typing, and dense evidence rows reskinned to active Style Pack.",
    clearedFonts: ["Inter", "JetBrains Mono", "Montserrat"],
    recommendedPalettes: ["Apple Liquid Glass", "Obsidian & Gold", "Cyber HUD & Radar"],
    defaultStylePack: "AppleKeynoteUI",
  },
  // 34: UI_BentoMetricCascade
  UI_BentoMetricCascade: {
    id: "UI_BentoMetricCascade",
    name: "Agency Smoked-Glass Bento Metric Cascade",
    category: "ui",
    aspect: ["9:16", "16:9"],
    durationSec: 4.0,
    durationFrames: 240,
    slots: { text: 4, images: 0, dataPoints: 4 },
    sfxCues: [
      { frame: 0, sfx: "mechanical_ui_tick", gainDb: -12 },
      { frame: 10, sfx: "soft_chime", gainDb: -15 },
    ],
    description: "Matte smoked-glass cinema slabs with 1px top specular rim, multi-layer shadows, studioSnap 80ms cascade, and pulsing telemetry bars.",
    clearedFonts: ["Inter", "Montserrat", "JetBrains Mono"],
    recommendedPalettes: ["Tilted 3D Macro Editorial", "Dark Dossier Noir", "ZeroDay Hacker Terminal"],
    defaultStylePack: "Tilted3DMacroEditorial",
  },
  // 35: UI_AudioWaveformScrubber
  UI_AudioWaveformScrubber: {
    id: "UI_AudioWaveformScrubber",
    name: "Peak-Driven Audio Waveform Scrubber",
    category: "ui",
    aspect: ["9:16", "16:9"],
    durationSec: 4.0,
    durationFrames: 240,
    slots: { text: 2, images: 0, dataPoints: 42 },
    sfxCues: [
      { frame: 0, sfx: "shutter_whip", gainDb: -11 },
      { frame: 15, sfx: "mechanical_ui_tick", gainDb: -14 },
    ],
    description: "Smoked-glass audio monitor console driving real waveform bar heights from extract_audio_peaks.py with glowing playhead trail.",
    clearedFonts: ["JetBrains Mono", "Inter"],
    recommendedPalettes: ["ZeroDay Hacker Terminal", "Velocity Phonk Hype"],
    defaultStylePack: "ZeroDayHackerTerminal",
  },
};

export const getTemplateSpec = (id: string): NJTemplateSpec => {
  const spec = NJ_TEMPLATE_CATALOG[id];
  if (!spec) {
    throw new Error(`NJ Studio Template ID '${id}' not found in registry.`);
  }
  return spec;
};
