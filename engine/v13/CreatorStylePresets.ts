/**
 * NJ Studio OS v13.2 - Locked Creator Style Presets (Cinema Spec)
 * Cohesive design tokens: palette, single accent color, font pairing,
 * typography floors, SpeedGraphCurves shutter discipline, and layered dark-glass surface depth.
 */

export type CreatorStylePresetId =
  | "devin_nexus_dark"
  | "iman_obsidian_gold"
  | "ali_monochrome_pop"
  | "vox_paper_doc"
  | "linear_saas_launch"
  | "apple_editorial_ugc";

export interface TypographyFloorSpec {
  headlineVerticalMinPx: number;
  headlineHorizontalMinPx: number;
  labelMinPx: number;
  labelFontWeight: number;
  shortLockupWhiteSpace: "nowrap";
}

export interface MotionDisciplineSpec {
  speedGraphCurve: "cubic-bezier(0.22, 1, 0.36, 1)";
  speedGraphBezier: readonly [number, number, number, number];
  maxWhipBlurFrames: 3;
  whipBlurStartPx: 6;
  settledBlurPx: 0;
  ctaBlurPx: 0;
  impactStrobeFrames: 2;
}

export interface SurfaceDepthSpec {
  glassBezelBg: string;
  rimBorderColor: string;
  outerBloomShadow: string;
  tiltTransform3D: string;
  backdropFilter: string;
}

export interface CreatorStylePreset {
  id: CreatorStylePresetId;
  name: string;
  description: string;
  palette: {
    background: string;
    surface: string;
    surfaceBorder: string;
    textPrimary: string;
    textSecondary: string;
    accentColor: string;
    accentGlow: string;
    accentGradient: string;
    gridColor: string;
  };
  fonts: {
    display: "BricolageGrotesque" | "Anton" | "Syne" | "SpaceGrotesk";
    body: "PlusJakartaSans" | "SpaceGrotesk" | "JetBrainsMono";
    accent: "InstrumentSerif" | "Caveat" | "JetBrainsMono";
  };
  cardGlassOpacity: number;
  cardBlurPx: number;
  easingCurve: string;
  easingBezier: readonly [number, number, number, number];
  backgroundFilter?: string;
  highlighterColors?: readonly [string, string, string];
  typographyFloors: TypographyFloorSpec;
  motionDiscipline: MotionDisciplineSpec;
  surfaceDepth: SurfaceDepthSpec;
}

const OS_V13_2_TYPOGRAPHY_FLOORS: TypographyFloorSpec = {
  headlineVerticalMinPx: 68,
  headlineHorizontalMinPx: 84,
  labelMinPx: 26,
  labelFontWeight: 700,
  shortLockupWhiteSpace: "nowrap",
};

const OS_V13_2_MOTION_DISCIPLINE: MotionDisciplineSpec = {
  speedGraphCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
  speedGraphBezier: [0.22, 1, 0.36, 1],
  maxWhipBlurFrames: 3,
  whipBlurStartPx: 6,
  settledBlurPx: 0,
  ctaBlurPx: 0,
  impactStrobeFrames: 2,
};

/**
 * Enforces OS v13.2 shutter discipline: 6px -> 0px whip blur strictly on localFrame < 3,
 * and strictly 0px blur on all settled holds and CTA end cards.
 */
export function getWhipBlurPx(localFrame: number, isSettledOrCta = false): number {
  if (isSettledOrCta || localFrame < 0 || localFrame >= OS_V13_2_MOTION_DISCIPLINE.maxWhipBlurFrames) {
    return 0;
  }
  const progress = localFrame / OS_V13_2_MOTION_DISCIPLINE.maxWhipBlurFrames;
  return Number((OS_V13_2_MOTION_DISCIPLINE.whipBlurStartPx * (1 - progress)).toFixed(2));
}

/**
 * Returns true during the crisp 2-frame inverted B&W impact strobe on beat drops.
 */
export function isImpactStrobeFrame(localFrame: number): boolean {
  return localFrame >= 0 && localFrame < OS_V13_2_MOTION_DISCIPLINE.impactStrobeFrames;
}

export const CREATOR_STYLE_PRESETS: Record<CreatorStylePresetId, CreatorStylePreset> = {
  devin_nexus_dark: {
    id: "devin_nexus_dark",
    name: "Devin Nexus Dark",
    description: "Obsidian stage with neon magenta-purple gradient and layered dark-glass bezels",
    palette: {
      background: "#07070C",
      surface: "rgba(10, 15, 28, 0.92)",
      surfaceBorder: "rgba(56, 189, 248, 0.36)",
      textPrimary: "#F8FAFC",
      textSecondary: "#CBD5E1",
      accentColor: "#D946EF",
      accentGlow: "rgba(217, 70, 239, 0.45)",
      accentGradient: "linear-gradient(135deg, #D946EF 0%, #8B5CF6 100%)",
      gridColor: "rgba(217, 70, 239, 0.08)",
    },
    fonts: {
      display: "BricolageGrotesque",
      body: "PlusJakartaSans",
      accent: "InstrumentSerif",
    },
    cardGlassOpacity: 0.92,
    cardBlurPx: 18,
    easingCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
    easingBezier: [0.22, 1, 0.36, 1],
    typographyFloors: OS_V13_2_TYPOGRAPHY_FLOORS,
    motionDiscipline: OS_V13_2_MOTION_DISCIPLINE,
    surfaceDepth: {
      glassBezelBg: "rgba(10, 15, 28, 0.92)",
      rimBorderColor: "rgba(56, 189, 248, 0.38)",
      outerBloomShadow: "0 24px 64px rgba(0, 0, 0, 0.65), 0 0 36px rgba(217, 70, 239, 0.22)",
      tiltTransform3D: "perspective(1400px) rotateY(-10deg)",
      backdropFilter: "blur(18px)",
    },
  },

  iman_obsidian_gold: {
    id: "iman_obsidian_gold",
    name: "Iman Obsidian Gold",
    description: "Matte charcoal with architectural grid, champagne gold rim, and dark-glass bezel",
    palette: {
      background: "#0B0C0E",
      surface: "rgba(10, 15, 28, 0.92)",
      surfaceBorder: "rgba(212, 175, 55, 0.42)",
      textPrimary: "#F5F4EF",
      textSecondary: "#CBD5E1",
      accentColor: "#D4AF37",
      accentGlow: "rgba(212, 175, 55, 0.42)",
      accentGradient: "linear-gradient(135deg, #F3E5AB 0%, #D4AF37 60%, #AA8220 100%)",
      gridColor: "rgba(212, 175, 55, 0.06)",
    },
    fonts: {
      display: "SpaceGrotesk",
      body: "PlusJakartaSans",
      accent: "InstrumentSerif",
    },
    cardGlassOpacity: 0.92,
    cardBlurPx: 14,
    easingCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
    easingBezier: [0.22, 1, 0.36, 1],
    typographyFloors: OS_V13_2_TYPOGRAPHY_FLOORS,
    motionDiscipline: OS_V13_2_MOTION_DISCIPLINE,
    surfaceDepth: {
      glassBezelBg: "rgba(10, 15, 28, 0.92)",
      rimBorderColor: "rgba(212, 175, 55, 0.42)",
      outerBloomShadow: "0 24px 64px rgba(0, 0, 0, 0.68), 0 0 32px rgba(212, 175, 55, 0.18)",
      tiltTransform3D: "perspective(1400px) rotateY(-10deg)",
      backdropFilter: "blur(14px)",
    },
  },

  ali_monochrome_pop: {
    id: "ali_monochrome_pop",
    name: "Ali Monochrome Pop",
    description: "High-contrast grayscale grade with electric yellow accent and crisp B&W impact strobes",
    palette: {
      background: "#0E0E10",
      surface: "rgba(10, 15, 28, 0.92)",
      surfaceBorder: "rgba(255, 212, 59, 0.45)",
      textPrimary: "#FFFFFF",
      textSecondary: "#E2E8F0",
      accentColor: "#FFD43B",
      accentGlow: "rgba(255, 212, 59, 0.45)",
      accentGradient: "linear-gradient(135deg, #FFD43B 0%, #F59E0B 100%)",
      gridColor: "rgba(255, 255, 255, 0.05)",
    },
    fonts: {
      display: "Anton",
      body: "PlusJakartaSans",
      accent: "Caveat",
    },
    cardGlassOpacity: 0.92,
    cardBlurPx: 12,
    easingCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
    easingBezier: [0.22, 1, 0.36, 1],
    backgroundFilter: "grayscale(100%) contrast(1.18)",
    typographyFloors: OS_V13_2_TYPOGRAPHY_FLOORS,
    motionDiscipline: OS_V13_2_MOTION_DISCIPLINE,
    surfaceDepth: {
      glassBezelBg: "rgba(10, 15, 28, 0.92)",
      rimBorderColor: "rgba(255, 212, 59, 0.45)",
      outerBloomShadow: "0 22px 58px rgba(0, 0, 0, 0.66), 0 0 30px rgba(255, 212, 59, 0.2)",
      tiltTransform3D: "perspective(1400px) rotateY(-10deg)",
      backdropFilter: "blur(12px)",
    },
  },

  vox_paper_doc: {
    id: "vox_paper_doc",
    name: "Vox Paper Doc",
    description: "Warm dark dossier and editorial paper with highlighter yellow and crimson accents",
    palette: {
      background: "#141210",
      surface: "rgba(10, 15, 28, 0.92)",
      surfaceBorder: "rgba(245, 240, 225, 0.32)",
      textPrimary: "#F5F0E1",
      textSecondary: "#D6CFC0",
      accentColor: "#E11D48",
      accentGlow: "rgba(250, 204, 21, 0.4)",
      accentGradient: "linear-gradient(135deg, #FACC15 0%, #E11D48 100%)",
      gridColor: "rgba(245, 240, 225, 0.06)",
    },
    fonts: {
      display: "Syne",
      body: "PlusJakartaSans",
      accent: "InstrumentSerif",
    },
    cardGlassOpacity: 0.92,
    cardBlurPx: 10,
    easingCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
    easingBezier: [0.22, 1, 0.36, 1],
    typographyFloors: OS_V13_2_TYPOGRAPHY_FLOORS,
    motionDiscipline: OS_V13_2_MOTION_DISCIPLINE,
    surfaceDepth: {
      glassBezelBg: "rgba(10, 15, 28, 0.92)",
      rimBorderColor: "rgba(245, 240, 225, 0.32)",
      outerBloomShadow: "0 22px 56px rgba(0, 0, 0, 0.65), 0 0 28px rgba(225, 29, 72, 0.18)",
      tiltTransform3D: "perspective(1400px) rotateY(-10deg)",
      backdropFilter: "blur(10px)",
    },
  },

  linear_saas_launch: {
    id: "linear_saas_launch",
    name: "Linear SaaS Launch",
    description: "Pure white and obsidian B&W strobes with cobalt blue precision rim bezels",
    palette: {
      background: "#050608",
      surface: "rgba(10, 15, 28, 0.92)",
      surfaceBorder: "rgba(56, 189, 248, 0.42)",
      textPrimary: "#FFFFFF",
      textSecondary: "#CBD5E1",
      accentColor: "#2563EB",
      accentGlow: "rgba(37, 99, 235, 0.5)",
      accentGradient: "linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)",
      gridColor: "rgba(255, 255, 255, 0.07)",
    },
    fonts: {
      display: "BricolageGrotesque",
      body: "PlusJakartaSans",
      accent: "JetBrainsMono",
    },
    cardGlassOpacity: 0.92,
    cardBlurPx: 20,
    easingCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
    easingBezier: [0.22, 1, 0.36, 1],
    typographyFloors: OS_V13_2_TYPOGRAPHY_FLOORS,
    motionDiscipline: OS_V13_2_MOTION_DISCIPLINE,
    surfaceDepth: {
      glassBezelBg: "rgba(10, 15, 28, 0.92)",
      rimBorderColor: "rgba(37, 99, 235, 0.48)",
      outerBloomShadow: "0 24px 64px rgba(0, 0, 0, 0.7), 0 0 38px rgba(37, 99, 235, 0.28)",
      tiltTransform3D: "perspective(1400px) rotateY(-10deg)",
      backdropFilter: "blur(20px)",
    },
  },

  apple_editorial_ugc: {
    id: "apple_editorial_ugc",
    name: "Apple Editorial UGC (v14 Flagship)",
    description: "Light-mode Apple frosted glass, crisp ₹ typography, translucent yellow/pink/amber highlighters, and 70/30 full-screen UGC pacing",
    palette: {
      background: "#0C0E14",
      surface: "rgba(255, 255, 255, 0.92)",
      surfaceBorder: "rgba(15, 23, 42, 0.08)",
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      accentColor: "#C3FF2D",
      accentGlow: "rgba(195, 255, 45, 0.35)",
      accentGradient: "linear-gradient(135deg, #FDE047 0%, #FDA4AF 50%, #FDBA74 100%)",
      gridColor: "rgba(15, 23, 42, 0.04)",
    },
    fonts: {
      display: "BricolageGrotesque",
      body: "PlusJakartaSans",
      accent: "InstrumentSerif",
    },
    cardGlassOpacity: 0.92,
    cardBlurPx: 22,
    easingCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
    easingBezier: [0.22, 1, 0.36, 1],
    highlighterColors: ["#FDE047", "#FDA4AF", "#FDBA74"],
    typographyFloors: {
      headlineVerticalMinPx: 62,
      headlineHorizontalMinPx: 78,
      labelMinPx: 24,
      labelFontWeight: 700,
      shortLockupWhiteSpace: "nowrap",
    },
    motionDiscipline: OS_V13_2_MOTION_DISCIPLINE,
    surfaceDepth: {
      glassBezelBg: "rgba(255, 255, 255, 0.92)",
      rimBorderColor: "rgba(255, 255, 255, 0.72)",
      outerBloomShadow: "0 24px 60px rgba(0, 0, 0, 0.28), 0 6px 20px rgba(15, 23, 42, 0.12)",
      tiltTransform3D: "perspective(1200px) rotateX(2deg)",
      backdropFilter: "blur(22px)",
    },
  },
};

export function getCreatorStylePreset(id: CreatorStylePresetId): CreatorStylePreset {
  return CREATOR_STYLE_PRESETS[id] ?? CREATOR_STYLE_PRESETS.devin_nexus_dark;
}
