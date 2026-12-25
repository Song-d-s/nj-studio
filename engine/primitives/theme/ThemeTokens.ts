/**
 * NJ STUDIO OS v6.2 — THEME TOKENS & 25 UNIFIED STYLE PACKS
 * Non-Negotiable: Zero unapproved fonts, zero generic card-box styling.
 */

// 1. All 11 Cleared Open-Source Google Fonts
export const CLEARED_GOOGLE_FONTS = [
  "Anton",
  "Bebas Neue",
  "Syne",
  "Oswald",
  "Space Grotesk",
  "Inter",
  "Instrument Serif",
  "Playfair Display",
  "JetBrains Mono",
  "Caveat",
  "Montserrat",
  "Press Start 2P",
] as const;

export type ClearedGoogleFont = typeof CLEARED_GOOGLE_FONTS[number];
export type ClearedFont = ClearedGoogleFont;

// Hard Banned Fonts
export type BannedFont =
  | "DrukWide"
  | "DrukWide-Trial"
  | "DrukWide-Bold-Trial"
  | "SF-Pro"
  | "SF Pro"
  | "SFPro"
  | "TheBoldFont"
  | "The Bold Font";

export type ValidateFont<T extends string> = T extends BannedFont
  ? never
  : T extends ClearedGoogleFont
  ? T
  : T;

export function assertClearedFont<T extends string>(fontName: T): ValidateFont<T> {
  const banned = [
    "DrukWide",
    "DrukWide-Trial",
    "DrukWide-Bold-Trial",
    "SF-Pro",
    "SF Pro",
    "SFPro",
    "TheBoldFont",
  ];
  if (banned.some((b) => fontName.toLowerCase().includes(b.toLowerCase()))) {
    throw new Error(
      `[NJ Studio Legal/IP Violation] Font '${fontName}' is strictly prohibited. Use only cleared Google Fonts: ${CLEARED_GOOGLE_FONTS.join(", ")}`
    );
  }
  return fontName as unknown as ValidateFont<T>;
}

export type StylePackId =
  | "ObsidianGold"
  | "WarmPaper"
  | "VoxCreamSlate"
  | "NoirCrimson"
  | "ListLootArcade"
  | "AppleKeynoteUI"
  | "BloombergNoir"
  | "SwissBrutalist"
  | "CyberHUDVoltage"
  | "TitaniumCourtroom"
  | "LightEditorialCutout"
  | "RetroCRTArchive"
  | "ChalkboardExplainer"
  | "LuxuryMagazineSerif"
  | "BlueprintTechnicalCAD"
  | "ComicHalftonePop"
  | "MagnatesDocumentary3D"
  | "IllustratedActionHybrid"
  | "MotionTrailEchoKinetic"
  | "NeumorphicSoftUI"
  | "SwissPressGrid12"
  | "ProceduralDataPulse"
  | "SpotlightNoirInversion"
  | "Velvet3DCarouselStage"
  | "TactileDeskCollage"
  // v6.6 Stage-0 Core Styles (#26-#35, paired with BlueprintTechnicalCAD & TactileDeskCollage = 12)
  | "DarkDossierNoir"
  | "WarmPaperEditorial"
  | "ZeroDayHackerTerminal"
  | "NoirCrimsonCountdown"
  | "VelocityPhonkHype"
  | "Tilted3DMacroEditorial"
  | "Fern3DDocumentary"
  | "MedicalXRayTelemetry"
  | "KineticSwissBrutalist"
  | "ArchivalFilm35mm"
  // v7.0.2 @Level99Brain 16-Bit RPG Arena Palettes (#36-#39)
  | "NightDungeonNavy"
  | "RetroLabTeal"
  | "IceCavernSlate"
  | "ArcadeObsidian"
  // v8.0 Apex Tactile Editorial Palettes (#40-#43)
  | "EditorialNewsprint"
  | "CarbonAcidLime"
  | "AmberDocumentaryStage"
  | "ObsidianPaperCollage";

export const V8_TACTILE_EDITORIAL_STYLES: readonly StylePackId[] = [
  "EditorialNewsprint",
  "CarbonAcidLime",
  "AmberDocumentaryStage",
  "ObsidianPaperCollage",
] as const;

export const STAGE0_CORE_12_STYLES: readonly StylePackId[] = [
  "DarkDossierNoir",
  "WarmPaperEditorial",
  "BlueprintTechnicalCAD",
  "ZeroDayHackerTerminal",
  "TactileDeskCollage",
  "NoirCrimsonCountdown",
  "VelocityPhonkHype",
  "Tilted3DMacroEditorial",
  "Fern3DDocumentary",
  "MedicalXRayTelemetry",
  "KineticSwissBrutalist",
  "ArchivalFilm35mm",
] as const;

export interface PolarityFlipTokens {
  bg: string;
  ink: string;
  accent: string;
  surface?: string;
  muted?: string;
  ctaBg?: string;
  ctaInk?: string;
}

export interface StylePackToken {
  id: StylePackId;
  number: number; // 1..43
  label: string;
  mode: "light" | "dark" | "hybrid";
  palette: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    accentPrimary: string;
    accentSecondary: string;
    echoBackdrop?: string;
    polarityFlip?: PolarityFlipTokens;
  };
  typography: {
    headline: ClearedGoogleFont;
    accent: ClearedGoogleFont;
    mono: ClearedGoogleFont;
    headlineTracking: string;
    lineHeight: number;
  };
  texture: {
    grainOpacity: number;
    grainFps: 12 | 24;
    gridCss: string;
    dotGridCss?: string;
    dotGridSizePx?: number;
    hairlineBorder?: string;
    shadowCss: string;
    vignetteCss: string;
  };
  motion: {
    entranceEasing: string;
    exitEasing: string;
    defaultArrow: string;
    defaultTransition: string;
    cameraStyle: string;
  };
  audio: {
    bgmMood: string;
    bpmRange: string;
    primarySfx: string[];
  };
  signatureComponents: string[];
  bestFor: string;
  backdropAsset?: string;
  animatedBackdropAsset?: string;
  screenOverlayAsset?: string;
  flowSeedFrame?: string;
}

// ============================================================================
// NJ STUDIO OS v6.6.1 — 8 MASTER VISUAL ASSETS + 4 ANIMATED LOOPS
// ============================================================================
export const MASTER_VAULT_ASSETS = {
  backdrops: {
    paperArchivalMaster: "assets/vault/backdrops/paper_archival_master.jpg",
    noirAtmosphericMaster: "assets/vault/backdrops/noir_atmospheric_master.jpg",
    cadBlueprintMaster: "assets/vault/backdrops/cad_blueprint_master.jpg",
    filmHalationScreenOverlay: "assets/vault/backdrops/film_halation_screen_overlay.jpg",
  },
  animatedBackdrops: {
    paperArchivalLoop: "assets/vault/animated_backdrops/paper_archival_loop_60fps.mp4",
    noirAtmosphericLoop: "assets/vault/animated_backdrops/noir_atmospheric_loop_60fps.mp4",
    cadBlueprintLoop: "assets/vault/animated_backdrops/cad_blueprint_loop_60fps.mp4",
    filmHalationOverlayLoop: "assets/vault/animated_backdrops/film_halation_overlay_60fps.mp4",
  },
  styleframes: {
    palantirCadHero: "assets/vault/styleframes/ref_palantir_cad_hero.jpg",
    tactileDeskEditorial: "assets/vault/styleframes/ref_tactile_desk_editorial.jpg",
    tiltedMacroGlassUi: "assets/vault/styleframes/ref_tilted_macro_glass_ui.jpg",
    velocityPhonkListloot: "assets/vault/styleframes/ref_velocity_phonk_listloot.jpg",
  },
  halationBlendRule: {
    mixBlendMode: "screen" as const,
    opacity: 0.24,
  },
} as const;

export const STYLE_PACKS: Record<StylePackId, StylePackToken> = {
  // #1
  ObsidianGold: {
    id: "ObsidianGold",
    number: 1,
    label: "Obsidian & Gold (ZeroDay Lore)",
    mode: "dark",
    palette: {
      bg: "#060709",
      surface: "rgba(18, 21, 31, 0.85)",
      ink: "#EDE8DC",
      muted: "rgba(237, 232, 220, 0.65)",
      accentPrimary: "#D4AF37",
      accentSecondary: "#E63946",
      echoBackdrop: "rgba(212, 175, 55, 0.05)",
    },
    typography: {
      headline: "Inter",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 0.96,
    },
    texture: {
      grainOpacity: 0.18,
      grainFps: 24,
      gridCss: "1px solid rgba(212, 175, 55, 0.12)",
      shadowCss: "0 20px 50px rgba(0,0,0,0.8)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 40%, rgba(6,7,9,0.9) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "curved-glow",
      defaultTransition: "blackout-silence-drop",
      cameraStyle: "slow-push-in",
    },
    audio: {
      bgmMood: "dark noir suspense",
      bpmRange: "92-108 BPM",
      primarySfx: ["sub_boom", "reverse_suck", "paper_rip", "stamp_thud"],
    },
    signatureComponents: ["RasterExtrude3D", "CameraNullRig", "HighlighterSweep", "RackFocusBackdrop"],
    bestFor: "Investigative tech dossiers, corporate antitrust trials, high-stakes exposés",
  },

  // #2
  WarmPaper: {
    id: "WarmPaper",
    number: 2,
    label: "Warm Archival Paper",
    mode: "light",
    palette: {
      bg: "#EDE8DC",
      surface: "rgba(255, 255, 255, 0.72)",
      ink: "#111214",
      muted: "rgba(17, 18, 20, 0.68)",
      accentPrimary: "#C1121F",
      accentSecondary: "#D4AF37",
      echoBackdrop: "rgba(17, 18, 20, 0.06)",
    },
    typography: {
      headline: "Anton",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "0.02em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.14,
      grainFps: 24,
      gridCss: "1px dashed rgba(17, 18, 20, 0.15)",
      shadowCss: "0 12px 30px rgba(0,0,0,0.25)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 60%, rgba(17,18,20,0.15) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "hand-drawn-chalk",
      defaultTransition: "paper-tear-wipe",
      cameraStyle: "subtle-drift",
    },
    audio: {
      bgmMood: "tactile lo-fi investigative",
      bpmRange: "88-104 BPM",
      primarySfx: ["paper_slide", "paper_rip", "stamp_thud", "shutter_click"],
    },
    signatureComponents: ["HighlighterSweep", "StrikeThroughCorrection", "PolaroidSunlitDrop"],
    bestFor: "Historical audits, legal dockets, FOIA leaks, physical print investigations",
  },

  // #3
  VoxCreamSlate: {
    id: "VoxCreamSlate",
    number: 3,
    label: "Print Cream + Slate (Vox Style)",
    mode: "light",
    palette: {
      bg: "#F5F0E6",
      surface: "rgba(255, 255, 255, 0.80)",
      ink: "#1C1E24",
      muted: "#4A5568",
      accentPrimary: "#C84B31",
      accentSecondary: "#5A6B5C",
      echoBackdrop: "rgba(90, 107, 92, 0.08)",
    },
    typography: {
      headline: "Anton",
      accent: "Inter",
      mono: "JetBrains Mono",
      headlineTracking: "0.01em",
      lineHeight: 0.94,
    },
    texture: {
      grainOpacity: 0.12,
      grainFps: 24,
      gridCss: "1px solid rgba(90, 107, 92, 0.12)",
      shadowCss: "0 10px 25px rgba(0,0,0,0.15)",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1, 0.36, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "hand-drawn-chalk",
      defaultTransition: "clip-path-mask-wipe",
      cameraStyle: "macro-pan",
    },
    audio: {
      bgmMood: "curious acoustic / marimba groove",
      bpmRange: "96-112 BPM",
      primarySfx: ["paper_slide", "soft_chime", "mouse_click", "whoosh"],
    },
    signatureComponents: ["MaskedBlurReveal", "StepByStepDiagramBoard", "ScorecardTracker"],
    bestFor: "Vox-style explainers, macroeconomics, geopolitical maps, policy breakdowns",
  },

  // #4
  NoirCrimson: {
    id: "NoirCrimson",
    number: 4,
    label: "High-Contrast Noir Crimson",
    mode: "dark",
    palette: {
      bg: "#0D0D10",
      surface: "rgba(20, 20, 26, 0.90)",
      ink: "#F3F4F6",
      muted: "#9CA3AF",
      accentPrimary: "#E63946",
      accentSecondary: "#FEF08A",
      echoBackdrop: "rgba(230, 57, 70, 0.06)",
    },
    typography: {
      headline: "Anton",
      accent: "Syne",
      mono: "JetBrains Mono",
      headlineTracking: "0.02em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.22,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 22px 60px rgba(0,0,0,0.9)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 35%, rgba(0,0,0,0.95) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.85, 0, 0.15, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "tapered-ribbon",
      defaultTransition: "film-burn-flash",
      cameraStyle: "impact-shake",
    },
    audio: {
      bgmMood: "heavy dark industrial tension",
      bpmRange: "90-106 BPM",
      primarySfx: ["sub_boom", "whip_whoosh", "shutter_click", "stamp_thud"],
    },
    signatureComponents: ["ScaleSlamDrop", "ActionBurstBadge", "EditorialOverlays"],
    bestFor: "Shocking reveals, whistleblower exposés, true crime mysteries",
  },

  // #5
  ListLootArcade: {
    id: "ListLootArcade",
    number: 5,
    label: "List Loot Neon Arcade",
    mode: "dark",
    palette: {
      bg: "#050608",
      surface: "rgba(15, 23, 42, 0.85)",
      ink: "#FFFFFF",
      muted: "#94A3B8",
      accentPrimary: "#00E5FF",
      accentSecondary: "#FE2C55",
      echoBackdrop: "rgba(0, 229, 255, 0.08)",
    },
    typography: {
      headline: "Bebas Neue",
      accent: "Inter",
      mono: "JetBrains Mono",
      headlineTracking: "0.03em",
      lineHeight: 0.90,
    },
    texture: {
      grainOpacity: 0.15,
      grainFps: 24,
      gridCss: "1px solid rgba(0, 229, 255, 0.15)",
      shadowCss: "0 0 35px rgba(0, 229, 255, 0.4)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(5,6,8,0.85) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "curved-glow",
      defaultTransition: "directional-whip-blur",
      cameraStyle: "zoom-punch",
    },
    audio: {
      bgmMood: "energetic modern trap / synthwave pulse",
      bpmRange: "124-134 BPM",
      primarySfx: ["whip_whoosh", "digital_glitch", "soft_chime", "sub_boom"],
    },
    signatureComponents: ["FloatingCaptions", "TrimPathSVG", "CameraNullRig"],
    bestFor: "High-energy countdown lists, gaming records, pop culture Shorts",
  },

  // #6
  AppleKeynoteUI: {
    id: "AppleKeynoteUI",
    number: 6,
    label: "Apple Keynote Liquid Glass Bento",
    mode: "dark",
    palette: {
      bg: "#0D1117",
      surface: "rgba(255, 255, 255, 0.08)",
      ink: "#F8FAFC",
      muted: "rgba(255, 255, 255, 0.60)",
      accentPrimary: "#00E5FF",
      accentSecondary: "#64748B",
      echoBackdrop: "rgba(255, 255, 255, 0.04)",
    },
    typography: {
      headline: "Inter",
      accent: "Inter",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 0.98,
    },
    texture: {
      grainOpacity: 0.08,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 24px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.25)",
      vignetteCss: "radial-gradient(circle at 50% 40%, transparent 50%, rgba(13,17,23,0.8) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "curved-glow",
      defaultTransition: "clip-path-mask-wipe",
      cameraStyle: "slow-push-in",
    },
    audio: {
      bgmMood: "crisp minimalist electronic arpeggio",
      bpmRange: "108-122 BPM",
      primarySfx: ["mouse_click", "toggle_snap", "soft_chime", "keystroke_thock"],
    },
    signatureComponents: ["UI_GlassDockHoverMagnify", "NeumorphicToggleCard", "BezierCursor"],
    bestFor: "Product keynotes, software launches, sleek tech demos, SaaS metrics",
  },

  // #7
  BloombergNoir: {
    id: "BloombergNoir",
    number: 7,
    label: "Bloomberg Terminal Noir",
    mode: "dark",
    palette: {
      bg: "#0A0A0C",
      surface: "#12141A",
      ink: "#E2E8F0",
      muted: "#71717A",
      accentPrimary: "#D4AF37",
      accentSecondary: "#F59E0B",
      echoBackdrop: "rgba(212, 175, 55, 0.05)",
    },
    typography: {
      headline: "Oswald",
      accent: "JetBrains Mono",
      mono: "JetBrains Mono",
      headlineTracking: "0.02em",
      lineHeight: 0.95,
    },
    texture: {
      grainOpacity: 0.16,
      grainFps: 24,
      gridCss: "1px solid rgba(212, 175, 55, 0.15)",
      shadowCss: "0 18px 45px rgba(0,0,0,0.85)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(10,10,12,0.9) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "blackout-silence-drop",
      cameraStyle: "slow-drift",
    },
    audio: {
      bgmMood: "dark luxury financial pulse",
      bpmRange: "98-112 BPM",
      primarySfx: ["hover_tick", "clock_tick", "sub_boom", "cash_register"],
    },
    signatureComponents: ["Chart_6BarMetallicGrowth", "SlotCounter", "LiveTelemetryCounter"],
    bestFor: "Stock market crashes, wealth rankings, hedge fund investigations",
  },

  // #8
  SwissBrutalist: {
    id: "SwissBrutalist",
    number: 8,
    label: "Swiss Brutalist Light Paper",
    mode: "light",
    palette: {
      bg: "#F4F3EE",
      surface: "#FFFFFF",
      ink: "#0A0A0A",
      muted: "#525252",
      accentPrimary: "#FF3B30",
      accentSecondary: "#262626",
      echoBackdrop: "rgba(10, 10, 10, 0.06)",
    },
    typography: {
      headline: "Anton",
      accent: "Inter",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.10,
      grainFps: 24,
      gridCss: "1px solid rgba(10, 10, 10, 0.12)",
      shadowCss: "none",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.7, 0, 0.2, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "hand-drawn-chalk",
      defaultTransition: "clip-path-mask-wipe",
      cameraStyle: "locked-off",
    },
    audio: {
      bgmMood: "dry minimalist percussion",
      bpmRange: "106-118 BPM",
      primarySfx: ["stamp_thud", "shutter_click", "paper_slide"],
    },
    signatureComponents: ["Swiss12ColumnGrid", "SingleSignalHighlight", "MaskedBlurReveal"],
    bestFor: "High-contrast viral hooks, bold typography-first posters, stark facts",
  },

  // #9
  CyberHUDVoltage: {
    id: "CyberHUDVoltage",
    number: 9,
    label: "Cyber HUD & Sports Radar",
    mode: "dark",
    palette: {
      bg: "#07080B",
      surface: "rgba(11, 15, 25, 0.90)",
      ink: "#FFFFFF",
      muted: "#6EE7B7",
      accentPrimary: "#00E5FF",
      accentSecondary: "#10B981",
      echoBackdrop: "rgba(0, 229, 255, 0.08)",
    },
    typography: {
      headline: "Space Grotesk",
      accent: "JetBrains Mono",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 0.96,
    },
    texture: {
      grainOpacity: 0.14,
      grainFps: 24,
      gridCss: "1px solid rgba(0, 229, 255, 0.25)",
      shadowCss: "0 0 30px rgba(0, 229, 255, 0.5)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(7,8,11,0.92) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "chromatic-rgb-glitch",
      cameraStyle: "impact-shake",
    },
    audio: {
      bgmMood: "futuristic cyber arpeggio",
      bpmRange: "115-128 BPM",
      primarySfx: ["digital_glitch", "hover_tick", "sub_boom", "whip_whoosh"],
    },
    signatureComponents: ["SignalLineNeuralFan", "CADDimensionRuler", "LiveTelemetryCounter"],
    bestFor: "Cybersecurity breaches, high-speed sports radar, esports rankings",
  },

  // #10
  TitaniumCourtroom: {
    id: "TitaniumCourtroom",
    number: 10,
    label: "Titanium Courtroom Dossier",
    mode: "dark",
    palette: {
      bg: "#090D16",
      surface: "rgba(15, 23, 42, 0.92)",
      ink: "#F8FAFC",
      muted: "#94A3B8",
      accentPrimary: "#D4AF37",
      accentSecondary: "#991B1B",
      echoBackdrop: "rgba(212, 175, 55, 0.06)",
    },
    typography: {
      headline: "Oswald",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "0.02em",
      lineHeight: 0.95,
    },
    texture: {
      grainOpacity: 0.18,
      grainFps: 24,
      gridCss: "1px solid rgba(212, 175, 55, 0.20)",
      shadowCss: "0 20px 50px rgba(0,0,0,0.85)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(9,13,22,0.95) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "curved-glow",
      defaultTransition: "blackout-silence-drop",
      cameraStyle: "slow-push-in",
    },
    audio: {
      bgmMood: "dark cello courtroom suspense",
      bpmRange: "90-104 BPM",
      primarySfx: ["sub_boom", "stamp_thud", "paper_slide", "clock_tick"],
    },
    signatureComponents: ["Title_DoorwayFloorBeam", "HighlighterSweep", "RasterExtrude3D"],
    bestFor: "Legal verdicts, antitrust rulings, corporate fraud exposés",
  },

  // #11
  LightEditorialCutout: {
    id: "LightEditorialCutout",
    number: 11,
    label: "Light Editorial Cutout",
    mode: "light",
    palette: {
      bg: "#F6F6F6",
      surface: "#FFFFFF",
      ink: "#18181B",
      muted: "#71717A",
      accentPrimary: "#E53935",
      accentSecondary: "#16A34A",
      echoBackdrop: "#E4E4E7",
    },
    typography: {
      headline: "Inter",
      accent: "Caveat",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 1.02,
    },
    texture: {
      grainOpacity: 0.08,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 14px 35px rgba(0,0,0,0.09)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 60%, rgba(0,0,0,0.06) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "hand-drawn-loop",
      defaultTransition: "clip-path-mask-wipe",
      cameraStyle: "subtle-drift",
    },
    audio: {
      bgmMood: "funky / lo-fi plucked bass",
      bpmRange: "104-118 BPM",
      primarySfx: ["mouse_click", "soft_chime", "highlighter_glide", "paper_slide"],
    },
    signatureComponents: [
      "StudioLightStage",
      "FeatheredPhotoCutout",
      "EchoBackdropLayer",
      "AppIconTile",
      "ScorecardTracker",
      "BrushStrikethrough",
      "CornerSplats",
      "WaffleGrid100",
      "FloatingProofCard",
    ],
    bestFor: "B2B SaaS explainers, founder profiles, creator monetization breakdowns",
  },

  // #12
  RetroCRTArchive: {
    id: "RetroCRTArchive",
    number: 12,
    label: "Retro CRT Broadcast Archive",
    mode: "dark",
    palette: {
      bg: "#0B0F0E",
      surface: "#121917",
      ink: "#E2F5EA",
      muted: "#6E8C7D",
      accentPrimary: "#4ADE80",
      accentSecondary: "#F59E0B",
      echoBackdrop: "rgba(74, 222, 128, 0.06)",
    },
    typography: {
      headline: "Oswald",
      accent: "JetBrains Mono",
      mono: "JetBrains Mono",
      headlineTracking: "0.03em",
      lineHeight: 0.96,
    },
    texture: {
      grainOpacity: 0.22,
      grainFps: 24,
      gridCss: "repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, rgba(0,0,0,0.15) 2px, transparent 2px, transparent 4px)",
      shadowCss: "0 0 25px rgba(74, 222, 128, 0.3)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(11,15,14,0.95) 100%)",
    },
    motion: {
      entranceEasing: "steps(4)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "chromatic-rgb-glitch",
      cameraStyle: "analog-drift",
    },
    audio: {
      bgmMood: "analog synthwave / tape pulse",
      bpmRange: "95-110 BPM",
      primarySfx: ["digital_glitch", "clock_tick", "keystroke_thock", "shutter_click"],
    },
    signatureComponents: ["CRTScanlineOverlay", "TimecodeStampHUD", "PhosphorBloomText", "TerminalTypewriter"],
    bestFor: "1990s dot-com crash, retro hacker breaches, vintage corporate leaks",
  },

  // #13
  ChalkboardExplainer: {
    id: "ChalkboardExplainer",
    number: 13,
    label: "Chalkboard Explainer",
    mode: "dark",
    palette: {
      bg: "#141918",
      surface: "#1C2321",
      ink: "#F3F1E8",
      muted: "#94A39E",
      accentPrimary: "#FDE047",
      accentSecondary: "#FB7185",
      echoBackdrop: "rgba(253, 224, 71, 0.05)",
    },
    typography: {
      headline: "Space Grotesk",
      accent: "Caveat",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 1.0,
    },
    texture: {
      grainOpacity: 0.18,
      grainFps: 24,
      gridCss: "1px dashed rgba(243, 241, 232, 0.08)",
      shadowCss: "0 10px 30px rgba(0,0,0,0.5)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 50%, rgba(20,25,24,0.85) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "hand-drawn-chalk",
      defaultTransition: "paper-tear-wipe",
      cameraStyle: "slow-pan",
    },
    audio: {
      bgmMood: "warm plucked study beat",
      bpmRange: "96-112 BPM",
      primarySfx: ["highlighter_glide", "paper_slide", "hover_tick"],
    },
    signatureComponents: ["ChalkSketchArrow", "HandDrawnCircleCallout", "StepByStepDiagramBoard"],
    bestFor: "Academic proofs, science mechanisms, whiteboard tutorials",
  },

  // #14
  LuxuryMagazineSerif: {
    id: "LuxuryMagazineSerif",
    number: 14,
    label: "Luxury Magazine Serif",
    mode: "light",
    palette: {
      bg: "#F7F4EF",
      surface: "#FFFFFF",
      ink: "#141210",
      muted: "#78716C",
      accentPrimary: "#C9A96E",
      accentSecondary: "#8C2D2D",
      echoBackdrop: "rgba(201, 169, 110, 0.08)",
    },
    typography: {
      headline: "Instrument Serif",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "-0.01em",
      lineHeight: 0.94,
    },
    texture: {
      grainOpacity: 0.10,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 20px 50px rgba(0,0,0,0.18)",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "curved-glow",
      defaultTransition: "vertical-shutter-slit",
      cameraStyle: "slow-push-in",
    },
    audio: {
      bgmMood: "minimal cello / piano swell",
      bpmRange: "82-96 BPM",
      primarySfx: ["paper_slide", "soft_chime", "whip_whoosh"],
    },
    signatureComponents: ["EditorialHairlineRule", "SplitSerifContrast", "ArchivalPortraitFrame"],
    bestFor: "Luxury watches, architectural case studies, high-fashion brands, heritage stories",
  },

  // #15
  BlueprintTechnicalCAD: {
    id: "BlueprintTechnicalCAD",
    number: 15,
    label: "Blueprint Technical CAD",
    mode: "dark",
    palette: {
      bg: "#0A1E3D",
      surface: "#0F2952",
      ink: "#EAF2FF",
      muted: "#7DA2D6",
      accentPrimary: "#38BDF8",
      accentSecondary: "#FB923C",
      echoBackdrop: "rgba(56, 189, 248, 0.08)",
    },
    typography: {
      headline: "Syne",
      accent: "JetBrains Mono",
      mono: "JetBrains Mono",
      headlineTracking: "-0.01em",
      lineHeight: 0.96,
    },
    texture: {
      grainOpacity: 0.10,
      grainFps: 24,
      gridCss: "linear-gradient(rgba(56,189,248,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.1) 1px, transparent 1px)",
      shadowCss: "0 0 25px rgba(56, 189, 248, 0.4)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 50%, rgba(10,30,61,0.9) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1, 0.36, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "callout-elbow-90",
      defaultTransition: "clip-path-mask-wipe",
      cameraStyle: "orthographic-pan",
    },
    audio: {
      bgmMood: "precision minimal electronic",
      bpmRange: "104-116 BPM",
      primarySfx: ["mouse_click", "hover_tick", "clock_tick", "digital_glitch"],
    },
    signatureComponents: ["CADDimensionRuler", "Stage3D_IsometricPrismGrid", "TechnicalCalloutPin"],
    bestFor: "Hardware cutaways, engineering schematics, patent filings, architecture",
  },

  // #16
  ComicHalftonePop: {
    id: "ComicHalftonePop",
    number: 16,
    label: "Comic Halftone Pop (Spider-Verse)",
    mode: "light",
    palette: {
      bg: "#FFFDF5",
      surface: "#FFFFFF",
      ink: "#0A0A0A",
      muted: "#52525B",
      accentPrimary: "#FFD60A",
      accentSecondary: "#EF233C",
      echoBackdrop: "rgba(255, 214, 10, 0.15)",
    },
    typography: {
      headline: "Anton",
      accent: "Bebas Neue",
      mono: "JetBrains Mono",
      headlineTracking: "0.02em",
      lineHeight: 0.90,
    },
    texture: {
      grainOpacity: 0.16,
      grainFps: 24,
      gridCss: "radial-gradient(#0A0A0A 1px, transparent 1px)",
      shadowCss: "6px 6px 0px #0A0A0A",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "tapered-ribbon",
      defaultTransition: "venetian-blind-slice",
      cameraStyle: "stepped-snap",
    },
    audio: {
      bgmMood: "high-energy hip-hop / arcade percussion",
      bpmRange: "118-132 BPM",
      primarySfx: ["stamp_thud", "whip_whoosh", "paper_rip", "shutter_click"],
    },
    signatureComponents: ["ComicPanelFrame", "ActionBurstBadge", "ScaleSlamDrop"],
    bestFor: "Graphic novel storytelling, superhero/gaming lore, bold viral challenges",
  },

  // #17
  MagnatesDocumentary3D: {
    id: "MagnatesDocumentary3D",
    number: 17,
    label: "Magnates Documentary 3D Parallax",
    mode: "dark",
    palette: {
      bg: "#0D0B09",
      surface: "#1A1511",
      ink: "#F3ECE1",
      muted: "#9A8A78",
      accentPrimary: "#C89B54",
      accentSecondary: "#B91C1C",
      echoBackdrop: "rgba(200, 155, 84, 0.06)",
    },
    typography: {
      headline: "Oswald",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "0.02em",
      lineHeight: 0.95,
    },
    texture: {
      grainOpacity: 0.20,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 25px 60px rgba(0,0,0,0.9)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 35%, rgba(13,11,9,0.95) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "curved-glow",
      defaultTransition: "film-burn-flash",
      cameraStyle: "crane-parallax",
    },
    audio: {
      bgmMood: "dark orchestral cello tension",
      bpmRange: "86-102 BPM",
      primarySfx: ["sub_boom", "paper_rip", "reverse_suck", "stamp_thud"],
    },
    signatureComponents: ["ThreeLayerParallaxStage", "Collage_ArchivalNewspaperZoom", "RasterExtrude3D"],
    bestFor: "Tycoon biographies, empire rises and falls, investigative documentaries",
  },

  // #18
  IllustratedActionHybrid: {
    id: "IllustratedActionHybrid",
    number: 18,
    label: "Illustrated Action Hybrid",
    mode: "hybrid",
    palette: {
      bg: "#0F172A",
      surface: "#1E293B",
      ink: "#FFFFFF",
      muted: "#94A3B8",
      accentPrimary: "#FFE600",
      accentSecondary: "#00F0FF",
      echoBackdrop: "rgba(255, 230, 0, 0.12)",
    },
    typography: {
      headline: "Bebas Neue",
      accent: "Caveat",
      mono: "Space Grotesk",
      headlineTracking: "0.04em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.15,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 0 25px rgba(255, 230, 0, 0.6)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(15,23,42,0.85) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "staggered-chevron",
      defaultTransition: "directional-whip-blur",
      cameraStyle: "whip-pan",
    },
    audio: {
      bgmMood: "punchy trap / stomp rhythm",
      bpmRange: "120-136 BPM",
      primarySfx: ["whip_whoosh", "sub_boom", "digital_glitch", "soft_chime"],
    },
    signatureComponents: ["ActionLightningBurst", "SpeedLinesOverlay", "HandDrawnImpactRing"],
    bestFor: "Live-action sports highlights, gaming clutches, dynamic reaction videos",
  },

  // #19
  MotionTrailEchoKinetic: {
    id: "MotionTrailEchoKinetic",
    number: 19,
    label: "Motion Trail Echo Kinetic",
    mode: "dark",
    palette: {
      bg: "#050507",
      surface: "#0F0E17",
      ink: "#FFFFFF",
      muted: "#8E8AA8",
      accentPrimary: "#8B5CF6",
      accentSecondary: "#38BDF8",
      echoBackdrop: "rgba(139, 92, 246, 0.10)",
    },
    typography: {
      headline: "Syne",
      accent: "Inter",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.12,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 0 40px rgba(139, 92, 246, 0.4)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 50%, rgba(5,5,7,0.9) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.77, 0, 0.175, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "spiral-orbit",
      defaultTransition: "match-zoom-through",
      cameraStyle: "hyper-velocity",
    },
    audio: {
      bgmMood: "modern future-garage / electronic",
      bpmRange: "112-126 BPM",
      primarySfx: ["whip_whoosh", "reverse_suck", "soft_chime", "sub_boom"],
    },
    signatureComponents: ["TemporalEchoTrail", "CelSpinDuplicate", "Title_DiagonalEchoSweep"],
    bestFor: "Kinetics, music drops, velocity-ramped choreography, hype reels",
  },

  // #20
  NeumorphicSoftUI: {
    id: "NeumorphicSoftUI",
    number: 20,
    label: "Neumorphic Soft UI",
    mode: "light",
    palette: {
      bg: "#E8ECF2",
      surface: "#E8ECF2",
      ink: "#1E293B",
      muted: "#64748B",
      accentPrimary: "#2563EB",
      accentSecondary: "#10B981",
      echoBackdrop: "rgba(37, 99, 235, 0.08)",
    },
    typography: {
      headline: "Inter",
      accent: "Space Grotesk",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 1.0,
    },
    texture: {
      grainOpacity: 0.05,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "-8px -8px 18px #FFFFFF, 8px 8px 18px #C5CCD6",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "curved-glow",
      defaultTransition: "clip-path-mask-wipe",
      cameraStyle: "macro-zoom",
    },
    audio: {
      bgmMood: "clean minimal tech / marimba",
      bpmRange: "100-114 BPM",
      primarySfx: ["toggle_snap", "mouse_click", "keystroke_thock", "hover_tick"],
    },
    signatureComponents: ["NeumorphicToggleCard", "BezierCursor", "FocusDimSpotlight"],
    bestFor: "App user experience, mobile interface walk-throughs, tactile tutorials",
  },

  // #21
  SwissPressGrid12: {
    id: "SwissPressGrid12",
    number: 21,
    label: "Swiss Press Grid 12-Column",
    mode: "light",
    palette: {
      bg: "#F2F1ED",
      surface: "#EAE8E1",
      ink: "#0A0A0A",
      muted: "#6B6B6B",
      accentPrimary: "#FF2E00",
      accentSecondary: "#262626",
      echoBackdrop: "rgba(10, 10, 10, 0.06)",
    },
    typography: {
      headline: "Inter",
      accent: "Inter",
      mono: "JetBrains Mono",
      headlineTracking: "-0.04em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.08,
      grainFps: 24,
      gridCss: "repeating-linear-gradient(90deg, rgba(10,10,10,0.06) 0px, rgba(10,10,10,0.06) 1px, transparent 1px, transparent 80px)",
      shadowCss: "none",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.7, 0, 0.2, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "double-headed-tension",
      defaultTransition: "clip-path-mask-wipe",
      cameraStyle: "precision-locked",
    },
    audio: {
      bgmMood: "dry minimalist acoustic percussion",
      bpmRange: "108-120 BPM",
      primarySfx: ["shutter_click", "stamp_thud", "paper_slide"],
    },
    signatureComponents: ["Swiss12ColumnGrid", "SingleSignalHighlight", "HardCutStatTable"],
    bestFor: "Editorial print publications, rigorous data reviews, structural frameworks",
  },

  // #22
  ProceduralDataPulse: {
    id: "ProceduralDataPulse",
    number: 22,
    label: "Procedural Data Pulse",
    mode: "dark",
    palette: {
      bg: "#070912",
      surface: "#0E1324",
      ink: "#F1F5F9",
      muted: "#64748B",
      accentPrimary: "#10B981",
      accentSecondary: "#F59E0B",
      echoBackdrop: "rgba(16, 185, 129, 0.08)",
    },
    typography: {
      headline: "Space Grotesk",
      accent: "JetBrains Mono",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 0.96,
    },
    texture: {
      grainOpacity: 0.12,
      grainFps: 24,
      gridCss: "radial-gradient(rgba(16,185,129,0.15) 1px, transparent 1px)",
      shadowCss: "0 0 30px rgba(16, 185, 129, 0.4)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(7,9,18,0.92) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "ink-bleed-luma",
      cameraStyle: "ambient-drift",
    },
    audio: {
      bgmMood: "cyber-ambient dark data pulse",
      bpmRange: "102-116 BPM",
      primarySfx: ["hover_tick", "soft_chime", "digital_glitch", "sub_boom"],
    },
    signatureComponents: ["AudioReactiveWaveform", "ProceduralDotMatrix", "LiveTelemetryCounter"],
    bestFor: "Telemetry counters, crypto analytics, algorithm deep-dives",
  },

  // #23
  SpotlightNoirInversion: {
    id: "SpotlightNoirInversion",
    number: 23,
    label: "Spotlight Noir Inversion",
    mode: "dark",
    palette: {
      bg: "#040507",
      surface: "#0E1117",
      ink: "#FFFFFF",
      muted: "#94A3B8",
      accentPrimary: "#FACC15",
      accentSecondary: "#312E81",
      echoBackdrop: "rgba(250, 204, 21, 0.08)",
    },
    typography: {
      headline: "Anton",
      accent: "JetBrains Mono",
      mono: "JetBrains Mono",
      headlineTracking: "0.04em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.18,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 25px 60px rgba(0,0,0,0.95)",
      vignetteCss: "radial-gradient(circle at 50% 40%, transparent 30%, rgba(4,5,7,0.95) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "curved-glow",
      defaultTransition: "blackout-silence-drop",
      cameraStyle: "volumetric-swing",
    },
    audio: {
      bgmMood: "atmospheric noir suspense drone",
      bpmRange: "84-98 BPM",
      primarySfx: ["sub_boom", "mouse_click", "reverse_suck", "whip_whoosh"],
    },
    signatureComponents: ["VolumetricBeamSweep", "Title_SwingingLampReveal", "Title_FlashlightBeamInvert"],
    bestFor: "Spotlight on a single villain/hero, dark confessions, chiaroscuro reveals",
  },

  // #24
  Velvet3DCarouselStage: {
    id: "Velvet3DCarouselStage",
    number: 24,
    label: "Velvet 3D Carousel Stage",
    mode: "dark",
    palette: {
      bg: "#0D0B18",
      surface: "rgba(255, 255, 255, 0.08)",
      ink: "#FFFFFF",
      muted: "#A78BFA",
      accentPrimary: "#38BDF8",
      accentSecondary: "#C026D3",
      echoBackdrop: "rgba(192, 38, 211, 0.08)",
    },
    typography: {
      headline: "Space Grotesk",
      accent: "Inter",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 0.98,
    },
    texture: {
      grainOpacity: 0.14,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 20px 50px rgba(0,0,0,0.7), 0 0 35px rgba(56, 189, 248, 0.3)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(13,11,24,0.9) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.77, 0, 0.175, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "elastic-overshoot",
      defaultTransition: "match-zoom-through",
      cameraStyle: "orbital-carousel",
    },
    audio: {
      bgmMood: "futuristic launch synth",
      bpmRange: "108-122 BPM",
      primarySfx: ["soft_chime", "mouse_click", "keystroke_thock", "whip_whoosh"],
    },
    signatureComponents: ["CylindricalWordDrum", "Rotating3DCardRing", "Stage3D_RotatingCardRing"],
    bestFor: "3D word carousels, feature rings, orbiting product tiers, launch stings",
  },

  // #25
  TactileDeskCollage: {
    id: "TactileDeskCollage",
    number: 25,
    label: "Tactile Desk Collage",
    mode: "light",
    palette: {
      bg: "#D6CCB8",
      surface: "#EDE8DC",
      ink: "#1C1612",
      muted: "#786C58",
      accentPrimary: "#C1121F",
      accentSecondary: "#D4AF37",
      echoBackdrop: "rgba(28, 22, 18, 0.06)",
    },
    typography: {
      headline: "Anton",
      accent: "Playfair Display",
      mono: "Caveat",
      headlineTracking: "0.02em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.15,
      grainFps: 24,
      gridCss: "none",
      shadowCss: "0 12px 28px rgba(0,0,0,0.32), 0 28px 60px rgba(0,0,0,0.45)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 55%, rgba(28,22,18,0.2) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "hand-drawn-loop",
      defaultTransition: "paper-tear-wipe",
      cameraStyle: "overhead-tabletop",
    },
    audio: {
      bgmMood: "warm tactile documentary groove",
      bpmRange: "96-112 BPM",
      primarySfx: ["paper_rip", "paper_slide", "stamp_thud", "shutter_click"],
    },
    signatureComponents: [
      "PolaroidSunlitDrop",
      "PlayingCardsFan",
      "Collage_BoardgameRoadOrb",
      "Title_PaperStripRapidCut",
      "Collage_SunburstCutoutMoney",
    ],
    bestFor: "Evidence corkboards, polaroid drop sequences, physical paper map traces",
  },

  // #26 — v6.6 Stage-0 Style 1/12
  DarkDossierNoir: {
    id: "DarkDossierNoir",
    number: 26,
    label: "Dark Dossier Noir",
    mode: "dark",
    palette: {
      bg: "#07080B",
      surface: "rgba(18, 22, 30, 0.88)",
      ink: "#F4F1EA",
      muted: "rgba(244, 241, 234, 0.68)",
      accentPrimary: "#D4AF37",
      accentSecondary: "#FF2A55",
      echoBackdrop: "rgba(212, 175, 55, 0.08)",
    },
    typography: {
      headline: "Montserrat",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "-0.025em",
      lineHeight: 0.94,
    },
    texture: {
      grainOpacity: 0.2,
      grainFps: 24,
      gridCss: "1px solid rgba(212, 175, 55, 0.14)",
      shadowCss: "0 24px 60px rgba(0,0,0,0.85)",
      vignetteCss: "radial-gradient(circle at 50% 42%, transparent 35%, rgba(6,7,9,0.92) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "tactical-leader",
      defaultTransition: "blackout-silence-drop",
      cameraStyle: "slow-push-in",
    },
    audio: {
      bgmMood: "investigative noir bass",
      bpmRange: "90-106 BPM",
      primarySfx: ["sub_boom", "shutter_click", "stamp_thud"],
    },
    signatureComponents: ["CutoutDepthStage", "TiltedMacroDOFStage", "ChromedHeroHeadline"],
    bestFor: "Corporate investigations, classified leaks, antitrust exposés",
  },

  // #27 — v6.6 Stage-0 Style 2/12
  WarmPaperEditorial: {
    id: "WarmPaperEditorial",
    number: 27,
    label: "Warm Paper Editorial",
    mode: "light",
    palette: {
      bg: "#F3EFE4",
      surface: "rgba(255, 255, 255, 0.86)",
      ink: "#111214",
      muted: "rgba(17, 18, 20, 0.68)",
      accentPrimary: "#D92B2B",
      accentSecondary: "#1D3557",
      echoBackdrop: "rgba(17, 18, 20, 0.06)",
    },
    typography: {
      headline: "Anton",
      accent: "Instrument Serif",
      mono: "JetBrains Mono",
      headlineTracking: "0.015em",
      lineHeight: 0.92,
    },
    texture: {
      grainOpacity: 0.15,
      grainFps: 12,
      gridCss: "1px dashed rgba(17, 18, 20, 0.16)",
      shadowCss: "0 14px 36px rgba(17,18,20,0.2)",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 55%, rgba(17,18,20,0.16) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1.22, 0.36, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "hand-drawn-chalk",
      defaultTransition: "paper-tear-switch",
      cameraStyle: "document-pan",
    },
    audio: {
      bgmMood: "vox minimalist pluck",
      bpmRange: "102-116 BPM",
      primarySfx: ["paper_flip_tear", "highlighter_glide", "stamp_thud"],
    },
    signatureComponents: ["Collage_DossierTornPaper", "PaperTearSwitch", "KineticMaskReveal"],
    bestFor: "Vox-style journalism, press-clipping breakdowns, creator economy explainers",
  },

  // #28 — v6.6 Stage-0 Style 4/12
  ZeroDayHackerTerminal: {
    id: "ZeroDayHackerTerminal",
    number: 28,
    label: "ZeroDay Hacker Terminal",
    mode: "dark",
    palette: {
      bg: "#040806",
      surface: "rgba(8, 24, 16, 0.88)",
      ink: "#E6FFF2",
      muted: "rgba(110, 231, 183, 0.72)",
      accentPrimary: "#00FF9C",
      accentSecondary: "#FF2A55",
      echoBackdrop: "rgba(0, 255, 156, 0.08)",
    },
    typography: {
      headline: "JetBrains Mono",
      accent: "Space Grotesk",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 0.98,
    },
    texture: {
      grainOpacity: 0.22,
      grainFps: 24,
      gridCss: "1px solid rgba(0, 255, 156, 0.16)",
      shadowCss: "0 18px 48px rgba(0, 255, 156, 0.18)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 38%, rgba(4,8,6,0.94) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "glitch-scan-tear",
      cameraStyle: "rack-focus-terminal",
    },
    audio: {
      bgmMood: "cyber dark synth pulse",
      bpmRange: "118-132 BPM",
      primarySfx: ["mechanical_ui_tick", "digital_glitch", "sub_bass_riser"],
    },
    signatureComponents: ["UI_TerminalCommandAudit", "GlitchScanTear", "RGBChromaticSplit"],
    bestFor: "Cybersecurity exploits, AI agent internals, packet & code forensic reveals",
  },

  // #29 — v6.6 Stage-0 Style 6/12
  NoirCrimsonCountdown: {
    id: "NoirCrimsonCountdown",
    number: 29,
    label: "Noir Crimson Countdown",
    mode: "dark",
    palette: {
      bg: "#090507",
      surface: "rgba(28, 10, 16, 0.88)",
      ink: "#F8FAFC",
      muted: "rgba(248, 250, 252, 0.7)",
      accentPrimary: "#FF2A55",
      accentSecondary: "#FFD43B",
      echoBackdrop: "rgba(255, 42, 85, 0.12)",
    },
    typography: {
      headline: "Anton",
      accent: "Montserrat",
      mono: "JetBrains Mono",
      headlineTracking: "0.02em",
      lineHeight: 0.9,
    },
    texture: {
      grainOpacity: 0.18,
      grainFps: 24,
      gridCss: "1px solid rgba(255, 42, 85, 0.18)",
      shadowCss: "0 20px 55px rgba(255, 42, 85, 0.25)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 32%, rgba(9,5,7,0.92) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1.22, 0.36, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "curved-glow",
      defaultTransition: "whip-pan-blur",
      cameraStyle: "punch-in-countdown",
    },
    audio: {
      bgmMood: "high-stakes countdown trap",
      bpmRange: "126-140 BPM",
      primarySfx: ["sub_bass_riser", "shutter_whip", "stamp_thud"],
    },
    signatureComponents: ["ImpactShake", "ExposureFlashPump", "Chart_6BarMetallicGrowth"],
    bestFor: "Top-5 gaming countdowns, controversial records, banned/deleted lists",
  },

  // #30 — v6.6 Stage-0 Style 7/12
  VelocityPhonkHype: {
    id: "VelocityPhonkHype",
    number: 30,
    label: "Velocity Phonk Hype",
    mode: "dark",
    palette: {
      bg: "#06060C",
      surface: "rgba(18, 14, 34, 0.86)",
      ink: "#FFFFFF",
      muted: "rgba(226, 232, 240, 0.72)",
      accentPrimary: "#00E5FF",
      accentSecondary: "#FF007F",
      echoBackdrop: "rgba(0, 229, 255, 0.12)",
    },
    typography: {
      headline: "Montserrat",
      accent: "Bebas Neue",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 0.88,
    },
    texture: {
      grainOpacity: 0.16,
      grainFps: 24,
      gridCss: "1px solid rgba(0, 229, 255, 0.18)",
      shadowCss: "0 22px 60px rgba(0, 229, 255, 0.22)",
      vignetteCss: "radial-gradient(circle at 50% 48%, transparent 30%, rgba(6,6,12,0.92) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "curved-glow",
      defaultTransition: "radial-zoom-blur",
      cameraStyle: "speed-ramp-whip",
    },
    audio: {
      bgmMood: "aggressive phonk 808 drop",
      bpmRange: "136-152 BPM",
      primarySfx: ["shutter_whip", "sub_bass_riser", "laser_slash"],
    },
    signatureComponents: ["VelocityRampVideo", "RGBChromaticSplit", "RadialZoomBlur"],
    bestFor: "Speedrun records, viral gaming moments, automotive & sports hype edits",
  },

  // #31 — v6.6 Stage-0 Style 8/12
  Tilted3DMacroEditorial: {
    id: "Tilted3DMacroEditorial",
    number: 31,
    label: "Tilted 3D Macro Editorial",
    mode: "hybrid",
    palette: {
      bg: "#0B0D12",
      surface: "rgba(255, 255, 255, 0.92)",
      ink: "#F8FAFC",
      muted: "rgba(226, 232, 240, 0.72)",
      accentPrimary: "#FFD43B",
      accentSecondary: "#38BDF8",
      echoBackdrop: "rgba(255, 212, 59, 0.08)",
    },
    typography: {
      headline: "Inter",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "-0.025em",
      lineHeight: 0.95,
    },
    texture: {
      grainOpacity: 0.12,
      grainFps: 24,
      gridCss: "1px solid rgba(255, 255, 255, 0.12)",
      shadowCss: "0 30px 70px rgba(0, 0, 0, 0.75)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 42%, rgba(11,13,18,0.88) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "tactical-leader",
      defaultTransition: "optical-shutter-blur",
      cameraStyle: "oblique-macro-dof",
    },
    audio: {
      bgmMood: "clean modern documentary",
      bpmRange: "100-114 BPM",
      primarySfx: ["mechanical_ui_tick", "shutter_whip", "soft_chime"],
    },
    signatureComponents: ["TiltedMacroDOFStage", "MotivatedCameraDrift", "OpticalShutterBlur"],
    bestFor: "Press evidence inspection, SaaS & product launches, SEC filings & dashboards",
  },

  // #32 — v6.6 Stage-0 Style 9/12
  Fern3DDocumentary: {
    id: "Fern3DDocumentary",
    number: 32,
    label: "Fern 3D Documentary",
    mode: "dark",
    palette: {
      bg: "#090B0E",
      surface: "rgba(20, 24, 32, 0.9)",
      ink: "#E8E6DF",
      muted: "rgba(232, 230, 223, 0.68)",
      accentPrimary: "#F59E0B",
      accentSecondary: "#60A5FA",
      echoBackdrop: "rgba(245, 158, 11, 0.08)",
    },
    typography: {
      headline: "Space Grotesk",
      accent: "Instrument Serif",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 0.95,
    },
    texture: {
      grainOpacity: 0.18,
      grainFps: 24,
      gridCss: "1px solid rgba(245, 158, 11, 0.12)",
      shadowCss: "0 28px 65px rgba(0, 0, 0, 0.82)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 38%, rgba(9,11,14,0.92) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "tactical-leader",
      defaultTransition: "camera-orbit-sweep",
      cameraStyle: "3d-diorama-orbit",
    },
    audio: {
      bgmMood: "atmospheric 3d mystery",
      bpmRange: "86-104 BPM",
      primarySfx: ["sub_bass_riser", "shutter_whip", "paper_flip_tear"],
    },
    signatureComponents: ["ThreeDStage", "SpatialWorldCamera", "CutoutDepthStage"],
    bestFor: "3D spatial reconstructions, city/logistics breakdowns, geopolitical investigations",
  },

  // #33 — v6.6 Stage-0 Style 10/12
  MedicalXRayTelemetry: {
    id: "MedicalXRayTelemetry",
    number: 33,
    label: "Medical X-Ray Telemetry",
    mode: "dark",
    palette: {
      bg: "#040A10",
      surface: "rgba(8, 22, 36, 0.86)",
      ink: "#E0F7FA",
      muted: "rgba(125, 211, 252, 0.72)",
      accentPrimary: "#38BDF8",
      accentSecondary: "#F43F5E",
      echoBackdrop: "rgba(56, 189, 248, 0.1)",
    },
    typography: {
      headline: "Oswald",
      accent: "Inter",
      mono: "JetBrains Mono",
      headlineTracking: "0.01em",
      lineHeight: 0.94,
    },
    texture: {
      grainOpacity: 0.14,
      grainFps: 24,
      gridCss: "1px solid rgba(56, 189, 248, 0.16)",
      shadowCss: "0 20px 55px rgba(56, 189, 248, 0.16)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 36%, rgba(4,10,16,0.92) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "halation-bloom",
      cameraStyle: "precision-scanner-pan",
    },
    audio: {
      bgmMood: "clinical synth telemetry",
      bpmRange: "96-112 BPM",
      primarySfx: ["mechanical_ui_tick", "soft_chime", "sub_bass_riser"],
    },
    signatureComponents: ["ThreeDStage", "HalationBloom", "Chart_MetricRadialFill"],
    bestFor: "Neuroscience, dopamine mechanics, health & anatomy data telemetry",
  },

  // #34 — v6.6 Stage-0 Style 11/12
  KineticSwissBrutalist: {
    id: "KineticSwissBrutalist",
    number: 34,
    label: "Kinetic Swiss Brutalist",
    mode: "light",
    palette: {
      bg: "#F4F3EE",
      surface: "#FFFFFF",
      ink: "#0A0A0A",
      muted: "rgba(10, 10, 10, 0.68)",
      accentPrimary: "#FF3B30",
      accentSecondary: "#0A0A0A",
      echoBackdrop: "rgba(255, 59, 48, 0.08)",
    },
    typography: {
      headline: "Anton",
      accent: "Syne",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 0.88,
    },
    texture: {
      grainOpacity: 0.12,
      grainFps: 12,
      gridCss: "2px solid rgba(10, 10, 10, 0.18)",
      shadowCss: "8px 8px 0px #0A0A0A",
      vignetteCss: "radial-gradient(circle at 50% 50%, transparent 65%, rgba(10,10,10,0.12) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1.22, 0.36, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "hand-drawn-chalk",
      defaultTransition: "kinetic-mask-reveal",
      cameraStyle: "snappy-grid-cut",
    },
    audio: {
      bgmMood: "percussive click & bass",
      bpmRange: "118-130 BPM",
      primarySfx: ["mechanical_ui_tick", "paper_flip_tear", "shutter_whip"],
    },
    signatureComponents: ["KineticMaskReveal", "TextBehindSubjectLayer", "LaserSlashCut"],
    bestFor: "Design & productivity hooks, stark thesis openers, high-retention lists",
  },

  // #35 — v6.6 Stage-0 Style 12/12
  ArchivalFilm35mm: {
    id: "ArchivalFilm35mm",
    number: 35,
    label: "Archival Film 35mm",
    mode: "dark",
    palette: {
      bg: "#0D0B09",
      surface: "rgba(28, 24, 20, 0.88)",
      ink: "#F2E9DC",
      muted: "rgba(242, 233, 220, 0.68)",
      accentPrimary: "#E07A5F",
      accentSecondary: "#F2CC8F",
      echoBackdrop: "rgba(224, 122, 95, 0.09)",
    },
    typography: {
      headline: "Playfair Display",
      accent: "Caveat",
      mono: "JetBrains Mono",
      headlineTracking: "-0.015em",
      lineHeight: 0.96,
    },
    texture: {
      grainOpacity: 0.28,
      grainFps: 24,
      gridCss: "1px solid rgba(242, 204, 143, 0.12)",
      shadowCss: "0 20px 50px rgba(0,0,0,0.85)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 32%, rgba(13,11,9,0.94) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.7, 0, 0.84, 0)",
      defaultArrow: "hand-drawn-chalk",
      defaultTransition: "halation-bloom",
      cameraStyle: "gate-weave-drift",
    },
    audio: {
      bgmMood: "warm vintage strings",
      bpmRange: "78-96 BPM",
      primarySfx: ["shutter_whip", "paper_flip_tear", "sub_bass_riser"],
    },
    signatureComponents: ["HalationBloom", "OpticalShutterBlur", "CinematicRelightOverlay"],
    bestFor: "Historical flashbacks, true crime origins, cinema & gaming heritage stories",
  },

  // #36 — @Level99Brain 16-Bit RPG Arena Palette 1/4
  NightDungeonNavy: {
    id: "NightDungeonNavy",
    number: 36,
    label: "Night Dungeon Navy (16-Bit RPG)",
    mode: "dark",
    palette: {
      bg: "#0B1026",
      surface: "#111214",
      ink: "#FFFFFF",
      muted: "#94A3B8",
      accentPrimary: "#D4AF37",
      accentSecondary: "#00E5FF",
      echoBackdrop: "rgba(255, 212, 59, 0.14)",
    },
    typography: {
      headline: "Montserrat",
      accent: "Press Start 2P",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 1.04,
    },
    texture: {
      grainOpacity: 0.03,
      grainFps: 12,
      gridCss: "2px solid rgba(0, 229, 255, 0.10)",
      shadowCss: "0 8px 0 #111214, 0 18px 40px rgba(0, 0, 0, 0.78)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 45%, rgba(6, 7, 9, 0.88) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1.22, 0.36, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "optical-shutter-blur",
      cameraStyle: "rpg-arena-snap",
    },
    audio: {
      bgmMood: "8-bit chiptune arcade",
      bpmRange: "128-140 BPM",
      primarySfx: ["typewriter_blip", "miss_buzz", "quest_fanfare"],
    },
    signatureComponents: ["SquashStretchPop", "ImpactShake", "OpticalShutterBlur"],
    bestFor: "@Level99Brain 16-bit RPG science quests, boss-battle mechanics, interactive polls",
  },

  // #37 — @Level99Brain 16-Bit RPG Arena Palette 2/4
  RetroLabTeal: {
    id: "RetroLabTeal",
    number: 37,
    label: "Retro Lab Teal (16-Bit RPG)",
    mode: "dark",
    palette: {
      bg: "#071E26",
      surface: "#0F2A33",
      ink: "#F0FDFA",
      muted: "#7DD3FC",
      accentPrimary: "#00E5FF",
      accentSecondary: "#FFD43B",
      echoBackdrop: "rgba(0, 229, 255, 0.12)",
    },
    typography: {
      headline: "Montserrat",
      accent: "Press Start 2P",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 1.04,
    },
    texture: {
      grainOpacity: 0.03,
      grainFps: 12,
      gridCss: "2px solid rgba(0, 229, 255, 0.12)",
      shadowCss: "0 8px 0 #051318, 0 18px 36px rgba(0, 0, 0, 0.75)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 45%, rgba(4, 12, 16, 0.88) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1.22, 0.36, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "optical-shutter-blur",
      cameraStyle: "rpg-arena-snap",
    },
    audio: {
      bgmMood: "8-bit synth lab",
      bpmRange: "124-136 BPM",
      primarySfx: ["typewriter_blip", "airflow_whoosh", "level_up_ping"],
    },
    signatureComponents: ["SquashStretchPop", "OpticalShutterBlur", "KineticTypeEngine"],
    bestFor: "@Level99Brain biology/physics schematic breakdowns and lab experiments",
  },

  // #38 — @Level99Brain 16-Bit RPG Arena Palette 3/4
  IceCavernSlate: {
    id: "IceCavernSlate",
    number: 38,
    label: "Ice Cavern Slate (16-Bit RPG)",
    mode: "dark",
    palette: {
      bg: "#101828",
      surface: "#1D2939",
      ink: "#F8FAFC",
      muted: "#98A2B3",
      accentPrimary: "#38BDF8",
      accentSecondary: "#D4AF37",
      echoBackdrop: "rgba(56, 189, 248, 0.12)",
    },
    typography: {
      headline: "Montserrat",
      accent: "Press Start 2P",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 1.04,
    },
    texture: {
      grainOpacity: 0.03,
      grainFps: 12,
      gridCss: "2px solid rgba(56, 189, 248, 0.10)",
      shadowCss: "0 8px 0 #0B111C, 0 18px 36px rgba(0, 0, 0, 0.75)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 45%, rgba(8, 12, 20, 0.88) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1.22, 0.36, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "optical-shutter-blur",
      cameraStyle: "rpg-arena-snap",
    },
    audio: {
      bgmMood: "crystalline 8-bit chiptune",
      bpmRange: "120-132 BPM",
      primarySfx: ["achievement_chime", "button_tick", "quest_fanfare"],
    },
    signatureComponents: ["SquashStretchPop", "ImpactShake", "OpticalShutterBlur"],
    bestFor: "@Level99Brain perception myths, cold-hard-fact reveals, optical illusions",
  },

  // #39 — @Level99Brain 16-Bit RPG Arena Palette 4/4
  ArcadeObsidian: {
    id: "ArcadeObsidian",
    number: 39,
    label: "Arcade Obsidian (16-Bit RPG)",
    mode: "dark",
    palette: {
      bg: "#090A0F",
      surface: "#14161F",
      ink: "#FFFFFF",
      muted: "#A1A1AA",
      accentPrimary: "#FFD43B",
      accentSecondary: "#C1121F",
      echoBackdrop: "rgba(193, 18, 31, 0.14)",
    },
    typography: {
      headline: "Montserrat",
      accent: "Press Start 2P",
      mono: "JetBrains Mono",
      headlineTracking: "-0.02em",
      lineHeight: 1.04,
    },
    texture: {
      grainOpacity: 0.03,
      grainFps: 12,
      gridCss: "2px solid rgba(255, 212, 59, 0.10)",
      shadowCss: "0 8px 0 #040507, 0 18px 36px rgba(0, 0, 0, 0.82)",
      vignetteCss: "radial-gradient(circle at 50% 45%, transparent 45%, rgba(4, 5, 7, 0.92) 100%)",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.22, 1.22, 0.36, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "optical-shutter-blur",
      cameraStyle: "rpg-arena-snap",
    },
    audio: {
      bgmMood: "high-tempo 8-bit boss battle",
      bpmRange: "136-148 BPM",
      primarySfx: ["miss_buzz", "debuff_alarm", "quest_fanfare"],
    },
    signatureComponents: ["SquashStretchPop", "ImpactShake", "OpticalShutterBlur"],
    bestFor: "@Level99Brain boss-battle debuffs, high-energy myth-busting, speedruns",
  },

  // #40 — v8.0 Apex Tactile Editorial Palette 1/4
  EditorialNewsprint: {
    id: "EditorialNewsprint",
    number: 40,
    label: "Editorial Newsprint (v8.0 Tactile Paper)",
    mode: "light",
    palette: {
      bg: "#F4F1EA",
      surface: "rgba(255, 253, 248, 0.92)",
      ink: "#121212",
      muted: "rgba(18, 18, 18, 0.64)",
      accentPrimary: "#FF3B1D",
      accentSecondary: "#121212",
      echoBackdrop: "rgba(255, 59, 29, 0.08)",
      polarityFlip: {
        bg: "#121212",
        ink: "#F4F1EA",
        accent: "#FF3B1D",
        surface: "rgba(26, 26, 30, 0.94)",
        muted: "rgba(244, 241, 234, 0.68)",
        ctaBg: "#FF3B1D",
        ctaInk: "#F4F1EA",
      },
    },
    typography: {
      headline: "Inter",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 0.98,
    },
    texture: {
      grainOpacity: 0.035,
      grainFps: 24,
      gridCss: "1px solid rgba(18, 18, 18, 0.08)",
      dotGridCss:
        "radial-gradient(rgba(18, 18, 18, 0.12) 1.25px, transparent 1.25px), linear-gradient(180deg, rgba(255,255,255,0.22) 0%, transparent 100%)",
      dotGridSizePx: 26,
      hairlineBorder: "1px solid rgba(18, 18, 18, 0.14)",
      shadowCss: "0 14px 36px rgba(18, 18, 18, 0.14), 0 3px 10px rgba(18, 18, 18, 0.08)",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "hand-drawn-chalk",
      defaultTransition: "polarity-flip-snap",
      cameraStyle: "editorial-snap-drift",
    },
    audio: {
      bgmMood: "crisp minimalist electronic groove",
      bpmRange: "110-124 BPM",
      primarySfx: ["paper_slide", "mouse_click", "toggle_snap", "paper_rip"],
    },
    signatureComponents: ["MixedEditorialHeadline", "FilmstripScissorCut", "AnimatedCurveWithSpring", "CalendarRedXStamp"],
    bestFor: "High-retention creator breakdowns, editorial explainers, retention case studies, CTA flips",
  },

  // #41 — v8.0 Apex Tactile Editorial Palette 2/4
  CarbonAcidLime: {
    id: "CarbonAcidLime",
    number: 41,
    label: "Carbon & Acid Lime (v8.0 Kinetic Tech)",
    mode: "dark",
    palette: {
      bg: "#111214",
      surface: "rgba(24, 26, 31, 0.90)",
      ink: "#F5F7FA",
      muted: "rgba(245, 247, 250, 0.64)",
      accentPrimary: "#CCFF00",
      accentSecondary: "#FF3B30",
      echoBackdrop: "rgba(204, 255, 0, 0.10)",
      polarityFlip: {
        bg: "#CCFF00",
        ink: "#111214",
        accent: "#111214",
        surface: "rgba(17, 18, 20, 0.92)",
        muted: "rgba(17, 18, 20, 0.72)",
        ctaBg: "#CCFF00",
        ctaInk: "#111214",
      },
    },
    typography: {
      headline: "Space Grotesk",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 0.96,
    },
    texture: {
      grainOpacity: 0.03,
      grainFps: 24,
      gridCss: "1px solid rgba(245, 247, 250, 0.07)",
      dotGridCss: "radial-gradient(rgba(245, 247, 250, 0.13) 1.2px, transparent 1.2px)",
      dotGridSizePx: 24,
      hairlineBorder: "1px solid rgba(204, 255, 0, 0.28)",
      shadowCss: "0 20px 50px rgba(0, 0, 0, 0.65), 0 4px 12px rgba(0, 0, 0, 0.45)",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "dashed-data-beam",
      defaultTransition: "acid-polarity-flip",
      cameraStyle: "ae-exponential-whip",
    },
    audio: {
      bgmMood: "tight kinetic tech synth",
      bpmRange: "118-132 BPM",
      primarySfx: ["keystroke_thock", "toggle_snap", "whip_whoosh", "sub_boom"],
    },
    signatureComponents: ["MixedEditorialHeadline", "LiveTypingTerminalAndDM", "InteractiveVoteLoopCard", "FanningReelFolder"],
    bestFor: "AI workflow reveals, dev/creator tools, speed demos, full-screen lime attention resets",
  },

  // #42 — v8.0 Apex Tactile Editorial Palette 3/4
  AmberDocumentaryStage: {
    id: "AmberDocumentaryStage",
    number: 42,
    label: "Amber Documentary Stage (v8.0 Warm Glass)",
    mode: "dark",
    palette: {
      bg: "#0D0B08",
      surface: "rgba(24, 20, 15, 0.82)",
      ink: "#FFF8E7",
      muted: "rgba(255, 248, 231, 0.66)",
      accentPrimary: "#F5B82E",
      accentSecondary: "#FFD479",
      echoBackdrop: "radial-gradient(circle at 50% 38%, rgba(245, 184, 46, 0.22) 0%, transparent 65%)",
      polarityFlip: {
        bg: "#F5B82E",
        ink: "#0D0B08",
        accent: "#0D0B08",
        surface: "rgba(13, 11, 8, 0.88)",
        muted: "rgba(13, 11, 8, 0.74)",
        ctaBg: "#F5B82E",
        ctaInk: "#0D0B08",
      },
    },
    typography: {
      headline: "Inter",
      accent: "Instrument Serif",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 0.98,
    },
    texture: {
      grainOpacity: 0.035,
      grainFps: 24,
      gridCss: "1px solid rgba(245, 184, 46, 0.10)",
      dotGridCss:
        "radial-gradient(circle at 50% 32%, rgba(245, 184, 46, 0.18) 0%, transparent 62%), radial-gradient(rgba(255, 248, 231, 0.08) 1px, transparent 1px)",
      dotGridSizePx: 28,
      hairlineBorder: "1px solid rgba(245, 184, 46, 0.36)",
      shadowCss: "0 24px 60px rgba(0, 0, 0, 0.72), 0 4px 14px rgba(245, 184, 46, 0.10)",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "curved-glow",
      defaultTransition: "warm-amber-iris",
      cameraStyle: "creator-stage-push",
    },
    audio: {
      bgmMood: "warm atmospheric documentary pulse",
      bpmRange: "96-112 BPM",
      primarySfx: ["soft_chime", "sub_boom", "shutter_click", "whip_whoosh"],
    },
    signatureComponents: ["FramedCreatorStage", "MixedEditorialHeadline", "AnimatedCurveWithSpring", "EditorialTopBar"],
    bestFor: "Founder & face-cam deep dives, warm obsidian studio stages, rounded bottom creator frames",
  },

  // #43 — v8.0 Apex Tactile Editorial Palette 4/4
  ObsidianPaperCollage: {
    id: "ObsidianPaperCollage",
    number: 43,
    label: "Obsidian Paper Collage (v8.0 ZeroDay Dossier)",
    mode: "hybrid",
    palette: {
      bg: "#141312",
      surface: "#EFECE4",
      ink: "#F5F2EB",
      muted: "rgba(245, 242, 235, 0.68)",
      accentPrimary: "#E63946",
      accentSecondary: "#00D4FF",
      echoBackdrop: "rgba(0, 212, 255, 0.09)",
      polarityFlip: {
        bg: "#EFECE4",
        ink: "#141312",
        accent: "#E63946",
        surface: "#141312",
        muted: "rgba(20, 19, 18, 0.68)",
        ctaBg: "#E63946",
        ctaInk: "#EFECE4",
      },
    },
    typography: {
      headline: "Inter",
      accent: "Playfair Display",
      mono: "JetBrains Mono",
      headlineTracking: "-0.03em",
      lineHeight: 0.97,
    },
    texture: {
      grainOpacity: 0.04,
      grainFps: 24,
      gridCss: "1px solid rgba(239, 236, 228, 0.09)",
      dotGridCss: "radial-gradient(rgba(239, 236, 228, 0.10) 1.15px, transparent 1.15px)",
      dotGridSizePx: 26,
      hairlineBorder: "1px solid rgba(0, 212, 255, 0.28)",
      shadowCss: "0 18px 46px rgba(0, 0, 0, 0.68), 0 4px 12px rgba(0, 0, 0, 0.45)",
      vignetteCss: "none",
    },
    motion: {
      entranceEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
      exitEasing: "cubic-bezier(0.76, 0, 0.24, 1)",
      defaultArrow: "tactical-leader",
      defaultTransition: "paper-tear-switch",
      cameraStyle: "dossier-rack-focus",
    },
    audio: {
      bgmMood: "investigative cyber-dossier tension",
      bpmRange: "94-110 BPM",
      primarySfx: ["paper_rip", "paper_slide", "shutter_click", "sub_boom"],
    },
    signatureComponents: ["MixedEditorialHeadline", "FilmstripScissorCut", "CalendarRedXStamp", "LiveTypingTerminalAndDM"],
    bestFor: "@ZeroDayLoreHQ dossiers, torn archival paper evidence cards over warm charcoal",
  },
};

export function getStylePack(id?: StylePackId): StylePackToken {
  const base = id && STYLE_PACKS[id] ? STYLE_PACKS[id] : STYLE_PACKS.ObsidianGold;
  if (base.backdropAsset) return base;
  return {
    ...base,
    backdropAsset: resolveStyleBackdrop(base.id),
    screenOverlayAsset:
      base.mode === "light"
        ? undefined
        : MASTER_VAULT_ASSETS.backdrops.filmHalationScreenOverlay,
    flowSeedFrame: resolveFlowStyleFrame(base.id),
  };
}

/**
 * Resolves the mandatory v6.6.1 master photographic backdrop for any StylePackId
 * (replaces flat #EDE8DC and empty #060709 CSS voids).
 */
export function resolveStyleBackdrop(id?: StylePackId): string {
  if (!id) return MASTER_VAULT_ASSETS.backdrops.noirAtmosphericMaster;
  if (
    id === "BlueprintTechnicalCAD" ||
    id === "ZeroDayHackerTerminal" ||
    id === "MedicalXRayTelemetry" ||
    id === "ProceduralDataPulse"
  ) {
    return MASTER_VAULT_ASSETS.backdrops.cadBlueprintMaster;
  }
  const pack = STYLE_PACKS[id];
  if (
    pack?.mode === "light" ||
    id === "WarmPaper" ||
    id === "WarmPaperEditorial" ||
    id === "TactileDeskCollage" ||
    id === "KineticSwissBrutalist" ||
    id === "EditorialNewsprint"
  ) {
    return MASTER_VAULT_ASSETS.backdrops.paperArchivalMaster;
  }
  return MASTER_VAULT_ASSETS.backdrops.noirAtmosphericMaster;
}

/**
 * Resolves the matching Stage-0 north-star & Google Flow Image-to-Video starting seed frame.
 */
export function resolveFlowStyleFrame(id?: StylePackId): string {
  switch (id) {
    case "BlueprintTechnicalCAD":
    case "ZeroDayHackerTerminal":
    case "Fern3DDocumentary":
    case "MedicalXRayTelemetry":
      return MASTER_VAULT_ASSETS.styleframes.palantirCadHero;
    case "WarmPaper":
    case "WarmPaperEditorial":
    case "TactileDeskCollage":
    case "KineticSwissBrutalist":
    case "ArchivalFilm35mm":
      return MASTER_VAULT_ASSETS.styleframes.tactileDeskEditorial;
    case "VelocityPhonkHype":
    case "CyberHUDVoltage":
    case "ListLootArcade":
    case "NoirCrimsonCountdown":
      return MASTER_VAULT_ASSETS.styleframes.velocityPhonkListloot;
    default:
      return MASTER_VAULT_ASSETS.styleframes.tiltedMacroGlassUi;
  }
}

// Backward-Compatible ChannelPalette Interface for legacy callers
export interface ChannelPalette {
  id: string;
  name: string;
  bg: string;
  text: string;
  primaryAccent: string;
  secondaryAccent: string;
  surface: string;
  border: string;
  subtleText: string;
}

export const PALETTES: Record<string, ChannelPalette> = Object.fromEntries(
  Object.entries(STYLE_PACKS).map(([key, pack]) => [
    key,
    {
      id: pack.id.toLowerCase(),
      name: pack.label,
      bg: pack.palette.bg,
      text: pack.palette.ink,
      primaryAccent: pack.palette.accentPrimary,
      secondaryAccent: pack.palette.accentSecondary,
      surface: pack.palette.surface,
      border: pack.palette.accentPrimary,
      subtleText: pack.palette.muted,
    },
  ])
);

export const ThemeTokens = {
  palettes: PALETTES,
  stylePacks: STYLE_PACKS,
  getStylePack,
  fonts: CLEARED_GOOGLE_FONTS,
  assertClearedFont,
};

export default ThemeTokens;
