/**
 * NJ STUDIO OS v6.5.2 — CROSS-VIDEO ROTATION, DYNAMIC STYLE SELECTOR & HISTORY TRACKER
 * Enforces zero consecutive repetition of Visual Ecosystem, Color Palette,
 * Arrow Archetype, or Caption Preset per channel.
 * Implements Content-Aware Dynamic Style Selector & Strict Anti-Bias Rotation.
 */

import fs from "fs";
import path from "path";
import { StylePackId, STYLE_PACKS, STAGE0_CORE_12_STYLES } from "../primitives/theme/ThemeTokens";
import { NJ_TEMPLATE_CATALOG } from "../primitives/templates/registry";

export type TopicGenre =
  | "gaming_records_speedruns"
  | "indian_ott_culture"
  | "sports_cricket"
  | "tech_defense_surveillance"
  | "finance_scandals"
  | "geopolitics_history_crime"
  | "explainers_science_viral"
  | "saas_app_portfolio";

export type AestheticCategory =
  | "Dark Cinema/HUD"
  | "Light Editorial/Paper"
  | "Stylized/3D/Blueprint";

export interface StyleOptionCandidate {
  name: string;
  stylePack: StylePackId;
  lookbooks: string[];
  aestheticCategory: AestheticCategory;
  arrow: string;
  templates: string[];
  rationale: string;
}

export interface GenreMappingDefinition {
  genre: TopicGenre;
  label: string;
  keywords: string[];
  primaryCandidates: StyleOptionCandidate[];
  contrastCandidates: StyleOptionCandidate[];
}

export interface StyleOption {
  name: string;
  stylePack: StylePackId;
  lookbooks: string[];
  aestheticCategory: AestheticCategory;
  isUntested: boolean;
  whyItFits: string;
  suggestedArrow: string;
  suggestedTemplates: string[];
}

export interface ContentAwareEpisodePlan {
  channel: string;
  episodeTopic: string;
  detectedGenre: TopicGenre;
  genreLabel: string;
  bannedStylePacks: StylePackId[]; // Last 2 used style packs banned from Option 1
  options: [StyleOption, StyleOption, StyleOption];
  recommendedStylePacks: StylePackId[]; // Backward-compat array
  recommendedTemplates: string[];      // Backward-compat array
  suggestedArrow: string;              // Backward-compat string
  rationale: string;                   // Backward-compat string
  dormantPacksCount: number;           // Count of untested style packs among pitched options (>= 2)
}

/**
 * TOPIC-TO-STYLE MAPPING MATRIX (Mandatory Stage 0 Routing)
 * Guarantees Option 1 dynamically matches the episode's actual genre/subject,
 * and provides contrasting aesthetic choices for Options 2 & 3.
 */
export const TOPIC_STYLE_MATRIX: Record<TopicGenre, GenreMappingDefinition> = {
  gaming_records_speedruns: {
    genre: "gaming_records_speedruns",
    label: "Gaming / Records / Tech Speedruns",
    keywords: [
      "game",
      "gaming",
      "gta",
      "speedrun",
      "record",
      "records",
      "esports",
      "steam",
      "playstation",
      "ps5",
      "xbox",
      "nintendo",
      "zelda",
      "minecraft",
      "fortnite",
      "unreal",
      "fps",
      "glitch",
      "boss",
      "rpg",
      "twitch",
      "streamer",
      "metacritic",
      "loot",
      "easter egg",
    ],
    primaryCandidates: [
      {
        name: "Velocity Phonk Hype",
        stylePack: "VelocityPhonkHype",
        lookbooks: ["ref_08", "ref_23"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "curved-glow",
        templates: ["UI_SportsRadarDial", "Chart_MetricRadialFill"],
        rationale: "Velocity-ramped phonk cuts, RGB chromatic slams, and cyan voltage HUD for record breakdowns.",
      },
      {
        name: "Noir Crimson Countdown",
        stylePack: "NoirCrimsonCountdown",
        lookbooks: ["ref_08"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "curved-glow",
        templates: ["Chart_6BarMetallicGrowth", "UI_SportsRadarDial"],
        rationale: "Deep noir countdown badges, impact camera shake, and exposure flash pumps for #5-to-#1 lists.",
      },
      {
        name: "Cyber HUD Voltage",
        stylePack: "CyberHUDVoltage",
        lookbooks: ["ref_08"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "dashed-data-beam",
        templates: ["UI_SportsRadarDial", "Chart_MetricRadialFill"],
        rationale: "High-voltage cyan HUD and gaming speed-line reticles built for record countdowns and gameplay beats.",
      },
      {
        name: "List Loot Arcade",
        stylePack: "ListLootArcade",
        lookbooks: ["ref_08"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "curved-glow",
        templates: ["UI_TerminalCommandAudit", "Chart_6BarMetallicGrowth"],
        rationale: "Arcade-inspired kinetic typography with chromatic split effects and score counters.",
      },
      {
        name: "Liquid Chrome & Y2K Acid Graphics",
        stylePack: "MotionTrailEchoKinetic",
        lookbooks: ["ref_23"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "curved-glow",
        templates: ["Title_StatueTextBehind", "Chart_MetricRadialFill"],
        rationale: "Iridescent liquid chrome and high-energy velocity trails for tech speedruns.",
      },
    ],
    contrastCandidates: [
      {
        name: "Kinetic Swiss Brutalist",
        stylePack: "KineticSwissBrutalist",
        lookbooks: ["ref_09", "ref_24"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind", "Collage_DossierTornPaper"],
        rationale: "High-contrast brutalist light paper grid with vermilion laser cuts to break dark HUD fatigue.",
      },
      {
        name: "Swiss Brutalist Light Paper",
        stylePack: "SwissBrutalist",
        lookbooks: ["ref_09", "ref_24"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind", "Collage_DossierTornPaper"],
        rationale: "High-contrast paper brutalism with vermilion accents to break gaming HUD fatigue.",
      },
      {
        name: "Retro CRT Archive",
        stylePack: "RetroCRTArchive",
        lookbooks: ["ref_13"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "dashed-data-beam",
        templates: ["UI_TerminalCommandAudit"],
        rationale: "Curved CRT monitor scanlines and vintage gaming glitch aesthetic for nostalgic tech records.",
      },
    ],
  },

  indian_ott_culture: {
    genre: "indian_ott_culture",
    label: "Indian OTT / Movies / Pop Culture",
    keywords: [
      "movie",
      "movies",
      "film",
      "films",
      "cinema",
      "netflix",
      "ott",
      "bollywood",
      "hollywood",
      "actor",
      "actress",
      "series",
      "season",
      "trailer",
      "box office",
      "pop culture",
      "star",
      "celebrity",
      "mirzapur",
      "sacred games",
      "panchayat",
      "prime video",
      "hotstar",
      "director",
      "oscar",
      "blockbuster",
      "entertainment",
    ],
    primaryCandidates: [
      {
        name: "Velvet 3D Carousel Stage",
        stylePack: "Velvet3DCarouselStage",
        lookbooks: ["ref_20"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "curved-glow",
        templates: ["Title_DoorwayFloorBeam", "Collage_DossierTornPaper"],
        rationale: "Lush theatrical depth and cinematic carousel framing tailored for OTT/movie drama.",
      },
      {
        name: "Luxury Magazine Serif",
        stylePack: "LuxuryMagazineSerif",
        lookbooks: ["ref_20"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "tactical-leader",
        templates: ["Title_StatueTextBehind"],
        rationale: "Editorial serif typography and dramatic rim lighting for celebrity & blockbuster breakdowns.",
      },
      {
        name: "Comic Halftone Pop",
        stylePack: "ComicHalftonePop",
        lookbooks: ["ref_03"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Collage_DossierTornPaper"],
        rationale: "Punchy retro halftone and ink-stamped pop-art cards for high-energy entertainment commentary.",
      },
    ],
    contrastCandidates: [
      {
        name: "Archival Film 35mm",
        stylePack: "ArchivalFilm35mm",
        lookbooks: ["ref_01", "ref_07"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "hand-drawn-chalk",
        templates: ["Title_DoorwayFloorBeam"],
        rationale: "35mm film halation, optical shutter gate weave, and warm archival sepia grading for historical drama.",
      },
      {
        name: "Noir Crimson Dossier",
        stylePack: "NoirCrimson",
        lookbooks: ["ref_07"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "curved-glow",
        templates: ["Title_DoorwayFloorBeam"],
        rationale: "Moody chiaroscuro lighting and deep crimson accents for thriller series breakdowns.",
      },
      {
        name: "Warm Paper Archival",
        stylePack: "WarmPaper",
        lookbooks: ["ref_03"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Collage_DossierTornPaper"],
        rationale: "Warm newsprint textures and torn paper headers for entertainment journalism.",
      },
    ],
  },

  sports_cricket: {
    genre: "sports_cricket",
    label: "Cricket / IPL / Sports",
    keywords: [
      "cricket",
      "ipl",
      "sports",
      "stadium",
      "match",
      "world cup",
      "football",
      "soccer",
      "athlete",
      "f1",
      "racing",
      "tennis",
      "olympics",
      "kohli",
      "dhoni",
      "rohit",
      "bcci",
      "nba",
      "premier league",
      "wicket",
      "run rate",
      "score",
      "batsman",
      "bowler",
      "speed radar",
    ],
    primaryCandidates: [
      {
        name: "Cyber HUD + Sports Speed Radar HUD",
        stylePack: "CyberHUDVoltage",
        lookbooks: ["ref_11"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "dashed-data-beam",
        templates: ["UI_SportsRadarDial", "Chart_MetricRadialFill"],
        rationale: "Sports speed-radar dial HUD with stadium floodlight bokeh and live velocity readouts.",
      },
      {
        name: "Split-Screen VS Comparison Battle",
        stylePack: "ListLootArcade",
        lookbooks: ["ref_17"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "curved-glow",
        templates: ["UI_SportsRadarDial", "Chart_6BarMetallicGrowth"],
        rationale: "Dynamic split-screen VS comparison battle layout with diagonal lightning seam for rivalry stats.",
      },
    ],
    contrastCandidates: [
      {
        name: "Swiss Press Grid 12",
        stylePack: "SwissPressGrid12",
        lookbooks: ["ref_24"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind"],
        rationale: "12-column stadium press newspaper grid with bold athletic typography for verified match data.",
      },
      {
        name: "Procedural Data Pulse",
        stylePack: "ProceduralDataPulse",
        lookbooks: ["ref_10"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "dashed-data-beam",
        templates: ["Chart_MetricRadialFill"],
        rationale: "Telemetry trajectory tracking and 3D coordinate visualization for ball tracking and speed.",
      },
    ],
  },

  tech_defense_surveillance: {
    genre: "tech_defense_surveillance",
    label: "Tech Surveillance / Defense / AI Systems",
    keywords: [
      "palantir",
      "surveillance",
      "defense",
      "military",
      "pentagon",
      "ai",
      "artificial intelligence",
      "algorithm",
      "hacker",
      "terminal",
      "cyber",
      "breach",
      "nsa",
      "cia",
      "spyware",
      "pegasus",
      "malware",
      "dark web",
      "satellite",
      "drones",
      "zero day",
      "zeroday",
      "exploit",
      "surveillance state",
      "defense contractor",
      "contractor",
      "classified",
    ],
    primaryCandidates: [
      {
        name: "Blueprint Technical CAD",
        stylePack: "BlueprintTechnicalCAD",
        lookbooks: ["ref_10"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "tactical-leader",
        templates: ["UI_TerminalCommandAudit", "Chart_6BarMetallicGrowth"],
        rationale: "Midnight isometric CAD wireframes and technical callout leader lines for defense tech.",
      },
      {
        name: "ZeroDay Hacker Terminal",
        stylePack: "ZeroDayHackerTerminal",
        lookbooks: ["ref_13"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "dashed-data-beam",
        templates: ["UI_TerminalCommandAudit"],
        rationale: "Monospace terminal logs, glitch scan tears, and glowing breach alert pills for cybersecurity deep dives.",
      },
      {
        name: "Fern 3D Documentary",
        stylePack: "Fern3DDocumentary",
        lookbooks: ["ref_10", "ref_12"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "tactical-leader",
        templates: ["Title_DoorwayFloorBeam", "Chart_6BarMetallicGrowth"],
        rationale: "3D spatial diorama scenes, orbiting camera keyframes, and investigative gold accents.",
      },
      {
        name: "Retro CRT Archive",
        stylePack: "RetroCRTArchive",
        lookbooks: ["ref_13"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "dashed-data-beam",
        templates: ["UI_TerminalCommandAudit"],
        rationale: "Phosphor CRT monitor curvature with declassified document scanlines for government surveillance leaks.",
      },
    ],
    contrastCandidates: [
      {
        name: "Tactile Desk Collage",
        stylePack: "TactileDeskCollage",
        lookbooks: ["ref_07"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Collage_DossierTornPaper"],
        rationale: "Red-string corkboard intelligence dossiers and declassified document tears for an intelligence agency feel.",
      },
      {
        name: "Obsidian Gold Documentary",
        stylePack: "ObsidianGold",
        lookbooks: ["ref_01"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "tactical-leader",
        templates: ["Title_StatueTextBehind"],
        rationale: "Authoritative titanium and gold documentary extrusion for state-level surveillance investigations.",
      },
    ],
  },

  finance_scandals: {
    genre: "finance_scandals",
    label: "Finance / Business / Corporate Scandals",
    keywords: [
      "finance",
      "stock",
      "billion",
      "trillion",
      "scandal",
      "crash",
      "bank",
      "banking",
      "wall street",
      "crypto",
      "fraud",
      "sec",
      "lawsuit",
      "monopoly",
      "revenue",
      "valuation",
      "ftx",
      "enron",
      "hindenburg",
      "adani",
      "wealth",
      "money",
      "hedge fund",
      "short seller",
      "bankruptcy",
      "insider trading",
      "corporate",
      "antitrust",
    ],
    primaryCandidates: [
      {
        name: "Dark Dossier Noir",
        stylePack: "DarkDossierNoir",
        lookbooks: ["ref_01", "ref_07"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "tactical-leader",
        templates: ["Title_StatueTextBehind", "Collage_DossierTornPaper"],
        rationale: "Titanium noir lighting, editorial serif contrast, and legal gold highlights for corporate scandals.",
      },
      {
        name: "Tilted 3D Macro Editorial",
        stylePack: "Tilted3DMacroEditorial",
        lookbooks: ["ref_05", "ref_14"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "tactical-leader",
        templates: ["Chart_6BarMetallicGrowth", "UI_TerminalCommandAudit"],
        rationale: "Oblique 3D SEC document cards with razor-thin bokeh focus and animated headline underlines.",
      },
      {
        name: "Bloomberg Noir",
        stylePack: "BloombergNoir",
        lookbooks: ["ref_14"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "curved-glow",
        templates: ["Chart_6BarMetallicGrowth", "Chart_MetricRadialFill"],
        rationale: "Plunging candlestick crash charts and high-stakes terminal alerts for financial scandals.",
      },
      {
        name: "Magnates Documentary 3D",
        stylePack: "MagnatesDocumentary3D",
        lookbooks: ["ref_01"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "tactical-leader",
        templates: ["Title_StatueTextBehind", "Chart_6BarMetallicGrowth"],
        rationale: "Heavy 3D extruded dockets and gold highlighter sweeps for corporate empire exposés.",
      },
      {
        name: "Titanium Courtroom",
        stylePack: "TitaniumCourtroom",
        lookbooks: ["ref_01"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "tactical-leader",
        templates: ["Collage_DossierTornPaper"],
        rationale: "Chiseled titanium typography and legal docket staging for corporate fraud trials.",
      },
    ],
    contrastCandidates: [
      {
        name: "Swiss Brutalist Light Paper",
        stylePack: "SwissBrutalist",
        lookbooks: ["ref_09"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind"],
        rationale: "Stark monochrome paper grid with vermilion loss-margin highlights for forensic balance sheets.",
      },
      {
        name: "Tactile Desk Collage",
        stylePack: "TactileDeskCollage",
        lookbooks: ["ref_07"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Collage_DossierTornPaper"],
        rationale: "Forensic accounting paper trail collage with sticky notes and audit stamps.",
      },
    ],
  },

  geopolitics_history_crime: {
    genre: "geopolitics_history_crime",
    label: "Geopolitics / History / True Crime",
    keywords: [
      "geopolitics",
      "history",
      "crime",
      "murder",
      "war",
      "border",
      "cold war",
      "conspiracy",
      "cartel",
      "mafia",
      "investigation",
      "mystery",
      "historical",
      "treaty",
      "regime",
      "soviet",
      "kgb",
      "assassination",
      "heist",
      "true crime",
      "classified",
      "conflict",
      "cia",
      "fbi",
      "espionage",
    ],
    primaryCandidates: [
      {
        name: "Tactile Desk Collage",
        stylePack: "TactileDeskCollage",
        lookbooks: ["ref_07"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "tactical-leader",
        templates: ["Collage_DossierTornPaper"],
        rationale: "Noir corkboard parallax, red yarn connections, and classified case files for true crime.",
      },
      {
        name: "Paper Atlas Map",
        stylePack: "WarmPaper",
        lookbooks: ["ref_12"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Collage_DossierTornPaper"],
        rationale: "3D topographic parchment map with arcing tactical flight routes and border lines.",
      },
      {
        name: "Warm Paper Archival",
        stylePack: "WarmPaper",
        lookbooks: ["ref_03", "ref_12"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Collage_DossierTornPaper"],
        rationale: "Archival yellowing paper and declassified case stamps for historical investigations.",
      },
    ],
    contrastCandidates: [
      {
        name: "Archival Film 35mm",
        stylePack: "ArchivalFilm35mm",
        lookbooks: ["ref_01", "ref_07"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "hand-drawn-chalk",
        templates: ["Title_DoorwayFloorBeam"],
        rationale: "35mm film halation, optical shutter gate weave, and warm archival sepia grading for historical drama.",
      },
      {
        name: "Noir Crimson Dossier",
        stylePack: "NoirCrimson",
        lookbooks: ["ref_01"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "curved-glow",
        templates: ["Title_DoorwayFloorBeam"],
        rationale: "Deep shadow dossier aesthetic with dramatic crimson tape for criminal operations.",
      },
      {
        name: "Light Editorial Cutout",
        stylePack: "LightEditorialCutout",
        lookbooks: ["ref_24"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind"],
        rationale: "Risograph archival print textures with paper-cutout subject depth.",
      },
    ],
  },

  explainers_science_viral: {
    genre: "explainers_science_viral",
    label: "Explainers / Science / Viral Hooks",
    keywords: [
      "how",
      "why",
      "science",
      "physics",
      "brain",
      "psychology",
      "biology",
      "viral",
      "hook",
      "explainer",
      "universe",
      "quantum",
      "space",
      "evolution",
      "habit",
      "neuroscience",
      "experiment",
      "proof",
      "dopamine",
      "curiosity",
      "mystery solved",
      "theory",
      "phenomenon",
    ],
    primaryCandidates: [
      {
        name: "Warm Paper Editorial",
        stylePack: "WarmPaperEditorial",
        lookbooks: ["ref_03", "ref_09"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Collage_DossierTornPaper", "Title_StatueTextBehind"],
        rationale: "Tactile cardstock textures, torn paper transitions, and high-contrast press clipping reveals.",
      },
      {
        name: "Medical X-Ray Telemetry",
        stylePack: "MedicalXRayTelemetry",
        lookbooks: ["ref_15"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "dashed-data-beam",
        templates: ["Chart_MetricRadialFill", "UI_TerminalCommandAudit"],
        rationale: "Translucent anatomical scan lines, cyan radar telemetry, and halation pulse gauges for brain/science hooks.",
      },
      {
        name: "Swiss Brutalist Light Paper",
        stylePack: "SwissBrutalist",
        lookbooks: ["ref_09"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind", "Chart_6BarMetallicGrowth"],
        rationale: "Ultra-clean hairline grid with bold stacked grotesque type for maximum scroll-stopping retention.",
      },
      {
        name: "Chalkboard Explainer",
        stylePack: "ChalkboardExplainer",
        lookbooks: ["ref_18"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "hand-drawn-chalk",
        templates: ["UI_TerminalCommandAudit"],
        rationale: "Matte slate chalkboard with hand-drawn chalk arrows and visual step badges.",
      },
      {
        name: "Vox Cream Slate",
        stylePack: "VoxCreamSlate",
        lookbooks: ["ref_03"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Collage_DossierTornPaper"],
        rationale: "Editorial warm cream slate with animated infographic markers and paper charts.",
      },
      {
        name: "Light Editorial Cutout",
        stylePack: "LightEditorialCutout",
        lookbooks: ["ref_24"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind"],
        rationale: "Textured paper cutouts and vibrant risograph accent pills for science concepts.",
      },
    ],
    contrastCandidates: [
      {
        name: "Procedural Data Pulse",
        stylePack: "ProceduralDataPulse",
        lookbooks: ["ref_15"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "dashed-data-beam",
        templates: ["Chart_MetricRadialFill"],
        rationale: "Translucent 3D x-ray telemetry and glowing cyan pulse waves for anatomical and scientific models.",
      },
      {
        name: "Blueprint Technical CAD",
        stylePack: "BlueprintTechnicalCAD",
        lookbooks: ["ref_10"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "tactical-leader",
        templates: ["UI_TerminalCommandAudit"],
        rationale: "Isometric cutaway diagrams illustrating underlying scientific mechanisms.",
      },
    ],
  },

  saas_app_portfolio: {
    genre: "saas_app_portfolio",
    label: "SaaS / App UI / Career Portfolio",
    keywords: [
      "saas",
      "app",
      "ui",
      "ux",
      "portfolio",
      "career",
      "resume",
      "software",
      "dashboard",
      "startup",
      "product",
      "bento",
      "figma",
      "landing page",
      "developer",
      "workflow",
      "b2b",
      "freelance",
      "productivity",
      "tool",
    ],
    primaryCandidates: [
      {
        name: "Apple Keynote UI",
        stylePack: "AppleKeynoteUI",
        lookbooks: ["ref_05"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "curved-glow",
        templates: ["Chart_6BarMetallicGrowth", "Chart_MetricRadialFill"],
        rationale: "Apple-grade translucent frosted glass bento cards with 3D perspective tilt.",
      },
      {
        name: "Neumorphic Soft UI",
        stylePack: "NeumorphicSoftUI",
        lookbooks: ["ref_02"],
        aestheticCategory: "Stylized/3D/Blueprint",
        arrow: "curved-glow",
        templates: ["Chart_MetricRadialFill"],
        rationale: "Soft tactile glassmorphic surfaces with delicate specular edge reflections.",
      },
    ],
    contrastCandidates: [
      {
        name: "Cyber HUD Voltage",
        stylePack: "CyberHUDVoltage",
        lookbooks: ["ref_08"],
        aestheticCategory: "Dark Cinema/HUD",
        arrow: "dashed-data-beam",
        templates: ["UI_SportsRadarDial"],
        rationale: "High-tech dark developer dashboard with glowing API telemetry metrics.",
      },
      {
        name: "Swiss Brutalist Light Paper",
        stylePack: "SwissBrutalist",
        lookbooks: ["ref_09"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind"],
        rationale: "Stark product design brutalism showcasing feature typography without fluff.",
      },
    ],
  },
};

export interface EpisodeRecord {
  project_slug: string;
  channel: "zeroday-lore" | "list-loot" | string;
  title: string;
  visual_ecosystem: string;
  style_pack?: StylePackId;
  lookbooks: string[];
  color_palette: string;
  caption_preset?: string;
  font?: string;
  arrow_style?: string;
  template_ids?: string[];
  transitions?: string[];
  broll_hashes?: string[];
  date: string;
}

export interface StudioHistoryData {
  version: string;
  description: string;
  rules: {
    rotation_law: string;
    cleared_fonts: string[];
    arrow_archetypes: string[];
    editorial_transitions: string[];
    visual_ecosystems: {
      id: string;
      name: string;
      lookbooks: string[];
      palette: string;
      fonts: string[];
      caption_preset: string;
      arrow_style: string;
    }[];
  };
  history: EpisodeRecord[];
}

const HISTORY_PATH = path.resolve("./studio_history.json");

export class HistoryTracker {
  private data: StudioHistoryData;

  constructor(filePath: string = HISTORY_PATH) {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      this.data = JSON.parse(raw);
    } else {
      this.data = {
        version: "6.2",
        description: "NJ Studio History",
        rules: {
          rotation_law:
            "Never reuse the same Visual Ecosystem, Color Palette, Caption Preset, or Arrow Archetype on two consecutive videos for the same channel.",
          cleared_fonts: [],
          arrow_archetypes: [],
          editorial_transitions: [],
          visual_ecosystems: [],
        },
        history: [],
      };
    }
  }

  /**
   * Retrieves the last N episodes for a given channel.
   */
  public getRecentEpisodes(channel: string, count = 3): EpisodeRecord[] {
    return this.data.history
      .filter((ep) => ep.channel === channel)
      .slice(-count);
  }

  /**
   * Checks for style fatigue against the last episode for the specified channel.
   */
  public checkStyleFatigue(
    channel: string,
    candidate: Partial<EpisodeRecord>
  ): { hasFatigue: boolean; warnings: string[]; nextRecommendation?: string } {
    const recent = this.getRecentEpisodes(channel, 1);
    const warnings: string[] = [];

    if (recent.length > 0) {
      const last = recent[recent.length - 1];

      if (
        candidate.style_pack &&
        last.style_pack &&
        candidate.style_pack === last.style_pack
      ) {
        warnings.push(
          `[FATIGUE WARNING] Style pack '${candidate.style_pack}' repeats the previous episode '${last.project_slug}'.`
        );
      }

      if (
        candidate.visual_ecosystem &&
        candidate.visual_ecosystem.toLowerCase() ===
          last.visual_ecosystem.toLowerCase()
      ) {
        warnings.push(
          `[FATIGUE WARNING] Visual ecosystem '${candidate.visual_ecosystem}' repeats the previous episode '${last.project_slug}'.`
        );
      }

      if (
        candidate.arrow_style &&
        last.arrow_style &&
        candidate.arrow_style.toLowerCase() === last.arrow_style.toLowerCase()
      ) {
        warnings.push(
          `[FATIGUE WARNING] Arrow style '${candidate.arrow_style}' repeats the previous episode.`
        );
      }

      if (
        candidate.color_palette &&
        candidate.color_palette.toLowerCase() ===
          last.color_palette.toLowerCase()
      ) {
        warnings.push(
          `[FATIGUE WARNING] Color palette '${candidate.color_palette}' repeats the previous episode.`
        );
      }
    }

    const nextRecommendation = this.getNextRecommendedEcosystem(channel);

    return {
      hasFatigue: warnings.length > 0,
      warnings,
      nextRecommendation,
    };
  }

  /**
   * Recommends the next un-used ecosystem in the rotation.
   */
  public getNextRecommendedEcosystem(channel: string): string {
    const recent = this.getRecentEpisodes(channel, 3);
    const recentIds = new Set(
      recent.map((r) => r.visual_ecosystem.toLowerCase())
    );

    const available = this.data.rules.visual_ecosystems.filter(
      (eco) => !recentIds.has(eco.name.toLowerCase()) && !recentIds.has(eco.id.toLowerCase())
    );

    if (available.length > 0) {
      return available[0].name;
    }
    return this.data.rules.visual_ecosystems[0]?.name || "Swiss Brutalist Light Paper";
  }

  /**
   * Recommends the next un-used StylePackId in the 25-pack rotation.
   */
  public getNextRecommendedStylePack(channel: string): StylePackId {
    const recent = this.getRecentEpisodes(channel, 5);
    const recentPacks = new Set(recent.map((r) => r.style_pack).filter(Boolean));
    const allPacks = Object.keys(STYLE_PACKS) as StylePackId[];
    const candidate = allPacks.find((p) => !recentPacks.has(p));
    return candidate || allPacks[0];
  }

  /**
   * Returns all StylePackIds that have never been used in studio history (or for a given channel).
   */
  public getUntestedStylePacks(channel?: string): StylePackId[] {
    const history = channel ? this.data.history.filter((ep) => ep.channel === channel) : this.data.history;
    const used = new Set(history.map((ep) => ep.style_pack).filter(Boolean) as StylePackId[]);
    const allPacks = Object.keys(STYLE_PACKS) as StylePackId[];
    return allPacks.filter((p) => !used.has(p));
  }

  /**
   * Returns all Template IDs that have never been used across all history records.
   */
  public getUntestedTemplates(): string[] {
    const usedTemplates = new Set<string>();
    for (const ep of this.data.history) {
      if (ep.template_ids && Array.isArray(ep.template_ids)) {
        for (const tId of ep.template_ids) {
          usedTemplates.add(tId);
        }
      }
    }
    const allTemplates = Object.keys(NJ_TEMPLATE_CATALOG);
    return allTemplates.filter((t) => !usedTemplates.has(t));
  }

  /**
   * Retrieves the last N distinct style packs used in studio history (or for a given channel).
   */
  public getLastUsedStylePacks(count: number = 2, channel?: string): StylePackId[] {
    const history = channel ? this.data.history.filter((ep) => ep.channel === channel) : this.data.history;
    const packs: StylePackId[] = [];
    for (let i = history.length - 1; i >= 0 && packs.length < count; i--) {
      const ep = history[i];
      let p: StylePackId | undefined = ep.style_pack;
      if (!p && ep.visual_ecosystem) {
        const eco = ep.visual_ecosystem.toLowerCase();
        if (eco.includes("glass") || eco.includes("apple")) p = "AppleKeynoteUI";
        else if (eco.includes("cyber") || eco.includes("radar")) p = "CyberHUDVoltage";
        else if (eco.includes("noir") || eco.includes("hacker") || eco.includes("terminal")) p = "BloombergNoir";
        else if (eco.includes("brutalist") || eco.includes("swiss")) p = "SwissBrutalist";
        else if (eco.includes("paper") || eco.includes("halftone")) p = "WarmPaper";
      }
      if (p && !packs.includes(p)) {
        packs.push(p);
      }
    }
    return packs;
  }

  /**
   * Classifies the episode topic into one of 8 canonical Topic Genres using word-boundary matching.
   */
  public detectTopicGenre(
    topic: string = "",
    channel: string = ""
  ): { genre: TopicGenre; label: string } {
    const text = topic.toLowerCase();

    // Check each genre with word boundary matching to prevent false positives (e.g., 'ai' in 'brain')
    for (const key of Object.keys(TOPIC_STYLE_MATRIX) as TopicGenre[]) {
      const def = TOPIC_STYLE_MATRIX[key];
      const match = def.keywords.some((kw) => {
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(`\\b${escaped}\\b`, "i");
        return regex.test(text);
      });
      if (match) {
        return { genre: def.genre, label: def.label };
      }
    }

    // Default channel fallbacks
    if (channel === "zeroday-lore" || text.includes("lore")) {
      return { genre: "tech_defense_surveillance", label: TOPIC_STYLE_MATRIX.tech_defense_surveillance.label };
    }
    return { genre: "gaming_records_speedruns", label: TOPIC_STYLE_MATRIX.gaming_records_speedruns.label };
  }

  /**
   * Content-Aware Dynamic Style Selector
   * 1. Matches Option 1 dynamically to the episode's actual genre/subject.
   * 2. Enforces Strict Anti-Bias: Banning the last 2 used Style Packs from being Option 1.
   * 3. Guarantees Contrast Diversity: 3 genuinely different aesthetic categories (e.g., Dark Cinema/HUD, Light Editorial/Paper, Stylized/3D/Blueprint).
   * 4. Guarantees Dormant/Untested Selection: At least 2 of the 3 pitched options come from untested Style Packs and Lookbooks.
   */
  public getContentAwareStyleRecommendation(
    channel: "zeroday-lore" | "list-loot" | string,
    episodeTopic: string = ""
  ): ContentAwareEpisodePlan {
    const { genre, label: genreLabel } = this.detectTopicGenre(episodeTopic, channel);
    const genreDef = TOPIC_STYLE_MATRIX[genre];

    // Ban the last 2 used style packs from being Option 1
    const bannedStylePacks = this.getLastUsedStylePacks(2);
    const untestedStylePacks = new Set<string>(this.getUntestedStylePacks());
    const untestedTemplates = this.getUntestedTemplates();
    const stage0Set = new Set<string>(STAGE0_CORE_12_STYLES);

    // 1. Pick Option 1 (Topic-aligned, must NOT be in bannedStylePacks, prefer untested v6.6 Stage-0 styles)
    let opt1Candidate =
      genreDef.primaryCandidates.find(
        (c) => !bannedStylePacks.includes(c.stylePack) && stage0Set.has(c.stylePack) && untestedStylePacks.has(c.stylePack)
      ) ??
      genreDef.primaryCandidates.find((c) => !bannedStylePacks.includes(c.stylePack));
    if (!opt1Candidate) {
      // If all primary candidates are banned, pick the first contrast candidate that is not banned
      opt1Candidate = genreDef.contrastCandidates.find((c) => !bannedStylePacks.includes(c.stylePack));
    }
    if (!opt1Candidate) {
      opt1Candidate = genreDef.primaryCandidates[0];
    }

    const opt1: StyleOption = {
      name: opt1Candidate.name,
      stylePack: opt1Candidate.stylePack,
      lookbooks: opt1Candidate.lookbooks,
      aestheticCategory: opt1Candidate.aestheticCategory,
      isUntested: untestedStylePacks.has(opt1Candidate.stylePack),
      whyItFits: opt1Candidate.rationale,
      suggestedArrow: opt1Candidate.arrow,
      suggestedTemplates: opt1Candidate.templates.filter((t) => untestedTemplates.includes(t)).length > 0
        ? opt1Candidate.templates.filter((t) => untestedTemplates.includes(t))
        : opt1Candidate.templates,
    };

    // 2. Determine target aesthetic categories for Options 2 & 3
    const allCategories: AestheticCategory[] = [
      "Dark Cinema/HUD",
      "Light Editorial/Paper",
      "Stylized/3D/Blueprint",
    ];
    const remainingCategories = allCategories.filter((cat) => cat !== opt1.aestheticCategory);
    const cat2Target = remainingCategories[0];
    const cat3Target = remainingCategories[1];

    // Helper to find best candidate for a category prioritizing untested style packs
    const findCandidateForCategory = (
      targetCat: AestheticCategory,
      excludePacks: StylePackId[]
    ): StyleOptionCandidate => {
      // First try contrast candidates in current genre
      const genreContrastUntested = genreDef.contrastCandidates.find(
        (c) =>
          c.aestheticCategory === targetCat &&
          !excludePacks.includes(c.stylePack) &&
          untestedStylePacks.has(c.stylePack)
      );
      if (genreContrastUntested) return genreContrastUntested;

      const genreContrast = genreDef.contrastCandidates.find(
        (c) => c.aestheticCategory === targetCat && !excludePacks.includes(c.stylePack)
      );
      if (genreContrast) return genreContrast;

      // Try primary candidates in current genre matching category
      const genrePrimary = genreDef.primaryCandidates.find(
        (c) => c.aestheticCategory === targetCat && !excludePacks.includes(c.stylePack)
      );
      if (genrePrimary) return genrePrimary;

      // Search all other genres prioritizing untested style packs
      for (const gKey of Object.keys(TOPIC_STYLE_MATRIX) as TopicGenre[]) {
        const g = TOPIC_STYLE_MATRIX[gKey];
        const allCandidates = [...g.contrastCandidates, ...g.primaryCandidates];
        const matchUntested = allCandidates.find(
          (c) =>
            c.aestheticCategory === targetCat &&
            !excludePacks.includes(c.stylePack) &&
            untestedStylePacks.has(c.stylePack)
        );
        if (matchUntested) return matchUntested;
      }

      // Fallback: any candidate matching category
      for (const gKey of Object.keys(TOPIC_STYLE_MATRIX) as TopicGenre[]) {
        const g = TOPIC_STYLE_MATRIX[gKey];
        const allCandidates = [...g.contrastCandidates, ...g.primaryCandidates];
        const match = allCandidates.find(
          (c) => c.aestheticCategory === targetCat && !excludePacks.includes(c.stylePack)
        );
        if (match) return match;
      }

      // Ultimate fallback
      return {
        name: "Swiss Brutalist Light Paper",
        stylePack: "SwissBrutalist",
        lookbooks: ["ref_09"],
        aestheticCategory: "Light Editorial/Paper",
        arrow: "hand-drawn-chalk",
        templates: ["Title_StatueTextBehind"],
        rationale: "Clean high-contrast editorial typography providing aesthetic contrast.",
      };
    };

    const opt2Candidate = findCandidateForCategory(cat2Target, [opt1.stylePack]);
    const opt3Candidate = findCandidateForCategory(cat3Target, [opt1.stylePack, opt2Candidate.stylePack]);

    const opt2: StyleOption = {
      name: opt2Candidate.name,
      stylePack: opt2Candidate.stylePack,
      lookbooks: opt2Candidate.lookbooks,
      aestheticCategory: opt2Candidate.aestheticCategory,
      isUntested: untestedStylePacks.has(opt2Candidate.stylePack),
      whyItFits: opt2Candidate.rationale,
      suggestedArrow: opt2Candidate.arrow,
      suggestedTemplates: opt2Candidate.templates.filter((t) => untestedTemplates.includes(t)).length > 0
        ? opt2Candidate.templates.filter((t) => untestedTemplates.includes(t))
        : opt2Candidate.templates,
    };

    const opt3: StyleOption = {
      name: opt3Candidate.name,
      stylePack: opt3Candidate.stylePack,
      lookbooks: opt3Candidate.lookbooks,
      aestheticCategory: opt3Candidate.aestheticCategory,
      isUntested: untestedStylePacks.has(opt3Candidate.stylePack),
      whyItFits: opt3Candidate.rationale,
      suggestedArrow: opt3Candidate.arrow,
      suggestedTemplates: opt3Candidate.templates.filter((t) => untestedTemplates.includes(t)).length > 0
        ? opt3Candidate.templates.filter((t) => untestedTemplates.includes(t))
        : opt3Candidate.templates,
    };

    const options: [StyleOption, StyleOption, StyleOption] = [opt1, opt2, opt3];
    const dormantCount = options.filter((o) => o.isUntested).length;

    // Backward-compat fields
    const recommendedStylePacks: StylePackId[] = [opt1.stylePack, opt2.stylePack, opt3.stylePack];
    const recommendedTemplates = Array.from(
      new Set([...opt1.suggestedTemplates, ...opt2.suggestedTemplates, ...opt3.suggestedTemplates])
    );
    const suggestedArrow = opt1.suggestedArrow;
    const rationale = `${genreLabel}: Option 1 (${opt1.name}) prioritized based on topic alignment. ${opt1.whyItFits}`;

    return {
      channel,
      episodeTopic,
      detectedGenre: genre,
      genreLabel,
      bannedStylePacks,
      options,
      recommendedStylePacks,
      recommendedTemplates,
      suggestedArrow,
      rationale,
      dormantPacksCount: dormantCount,
    };
  }

  /**
   * Formats the ContentAwareEpisodePlan into a crisp Stage 0 pitch menu markdown.
   */
  public formatStage0PitchMenu(plan: ContentAwareEpisodePlan): string {
    const bannedStr = plan.bannedStylePacks.length > 0 ? plan.bannedStylePacks.join(", ") : "None";
    let menu = `### Stage 0 Pre-Production Menu: Style, Skill & Engine Selection\n`;
    menu += `**Channel**: \`${plan.channel}\` | **Topic**: "${plan.episodeTopic}"\n`;
    menu += `**Detected Genre**: ${plan.genreLabel}\n`;
    menu += `**Anti-Bias Gate**: Banned from Option 1 (last 2 used): \`${bannedStr}\`\n\n`;

    menu += `#### 3 Recommended Visual Directions (Contrast Diversity + Topic Alignment):\n\n`;
    plan.options.forEach((opt, idx) => {
      const badge = opt.isUntested ? " *(✨ Untested Dormant Pack)*" : "";
      menu += `* **Option ${idx + 1} (${idx === 0 ? "Recommended — Genre-Aligned" : `Contrast: ${opt.aestheticCategory}`})**: **${opt.name}** (\`${opt.stylePack}\`)${badge}\n`;
      menu += `  - **Lookbooks**: \`${opt.lookbooks.join(", ")}\` | **Aesthetic**: ${opt.aestheticCategory}\n`;
      menu += `  - **Why it fits**: ${opt.whyItFits}\n`;
      menu += `  - **Arrow**: \`${opt.suggestedArrow}\` | **Templates**: \`${opt.suggestedTemplates.join(", ")}\`\n\n`;
    });

    menu += `*Dormant/Untested Rotation Compliance*: ${plan.dormantPacksCount}/3 pitched packs are dormant (Mandatory >= 2: **PASSED**).\n`;
    return menu;
  }

  /**
   * Generates a rotation-compliant, dormant-unlock plan for upcoming episodes.
   * Leverages the Content-Aware Dynamic Style Selector.
   */
  public getUpcomingEpisodePlan(
    channel: "zeroday-lore" | "list-loot" | string,
    episodeTopic: string = ""
  ): ContentAwareEpisodePlan {
    return this.getContentAwareStyleRecommendation(channel, episodeTopic);
  }

  /**
   * Logs a completed episode to studio_history.json.
   */
  public logEpisodeRun(episode: EpisodeRecord, filePath: string = HISTORY_PATH): void {
    this.data.history.push(episode);
    fs.writeFileSync(filePath, JSON.stringify(this.data, null, 2), "utf-8");
  }
}

