/**
 * NJ Studio OS v15.0  -  Universal 36-Archetype Omni Router
 * Maps 36 creator/agency video archetypes across 6 studio pillars into exact
 * camera, transition, ambience, pacing, and safe-zone blueprints.
 */

export type StudioPillar =
  | 'faceless_viral'
  | 'doc_map_timeline'
  | 'talking_head_face'
  | 'multi_char_2d'
  | 'launch_saas_3d'
  | 'data_finance_news';

export type VideoArchetype =
  // 1. Faceless Viral (6)
  | 'faceless_top5_ranking'
  | 'faceless_mystery_hook'
  | 'faceless_stoic_quote'
  | 'faceless_gaming_lore'
  | 'faceless_movie_recap'
  | 'faceless_psychology_fact'
  // 2. Documentary, Map & Timeline (6)
  | 'doc_geopolitics_map'
  | 'doc_history_timeline'
  | 'doc_crime_evidence_board'
  | 'doc_cyber_investigation'
  | 'doc_company_rise_fall'
  | 'doc_newspaper_highlight'
  // 3. Face-Based Talking Head (6)
  | 'face_hormozi_kinetic'
  | 'face_abdaal_split_broll'
  | 'face_gadzhi_dark_luxe'
  | 'face_podcast_clip_pip'
  | 'face_reaction_commentary'
  | 'face_screen_tutorial_pip'
  // 4. 2D Multi-Character & Animation (6)
  | 'char2d_two_person_debate'
  | 'char2d_stickman_explainer'
  | 'char2d_storytime_dialogue'
  | 'char2d_hinglish_comedy'
  | 'char2d_boss_employee_skit'
  | 'char2d_whiteboard_lesson'
  // 5. 3D, SaaS & Brand Launch (6)
  | 'launch_astra_120bpm'
  | 'launch_apple_bento_keynote'
  | 'launch_app_dock_demo'
  | 'launch_before_after_ai'
  | 'launch_3d_corridor_showcase'
  | 'launch_3d_whatif_sim'
  // 6. Data, Finance & Breaking News (6)
  | 'data_sales_odometer'
  | 'data_bar_chart_race'
  | 'data_market_sparkline'
  | 'data_platform_split_donut'
  | 'data_breaking_news_alert'
  | 'data_vs_speed_comparison';

export interface OmniBlueprint {
  archetype: VideoArchetype;
  pillar: StudioPillar;
  defaultBpm: number;
  maxStaticShotSec: number;
  voiceTempoRange: [number, number];
  recommendedComponents: string[];
  ambience: 'none' | 'dustMotes' | 'cyberScanlines' | 'emberSparks' | 'rainStreaks';
}

export const OMNI_ARCHETYPE_CATALOG: Record<VideoArchetype, Omit<OmniBlueprint, 'archetype'>> = {
  // Faceless Viral
  faceless_top5_ranking: { pillar: 'faceless_viral', defaultBpm: 132, maxStaticShotSec: 2.5, voiceTempoRange: [1.06, 1.2], recommendedComponents: ['NullCamera3D', 'LaserSlashWipe', 'KineticCaptionEngine'], ambience: 'dustMotes' },
  faceless_mystery_hook: { pillar: 'faceless_viral', defaultBpm: 118, maxStaticShotSec: 2.8, voiceTempoRange: [1.04, 1.15], recommendedComponents: ['RedactedDeclassifyReveal', 'FacelessKineticHook', 'CinemaAmbienceLayer'], ambience: 'dustMotes' },
  faceless_stoic_quote: { pillar: 'faceless_viral', defaultBpm: 96, maxStaticShotSec: 3.0, voiceTempoRange: [1.0, 1.08], recommendedComponents: ['MaskedMaterialText', 'CinemaAmbienceLayer', 'ZoomThroughPortal'], ambience: 'rainStreaks' },
  faceless_gaming_lore: { pillar: 'faceless_viral', defaultBpm: 136, maxStaticShotSec: 2.2, voiceTempoRange: [1.06, 1.2], recommendedComponents: ['NullCamera3D', 'ChromaticImpactHit', 'FloatingHUDTracker'], ambience: 'emberSparks' },
  faceless_movie_recap: { pillar: 'faceless_viral', defaultBpm: 124, maxStaticShotSec: 2.5, voiceTempoRange: [1.06, 1.18], recommendedComponents: ['FilmBurnFlash', 'KineticCaptionEngine', 'SplitShutterCut'], ambience: 'none' },
  faceless_psychology_fact: { pillar: 'faceless_viral', defaultBpm: 120, maxStaticShotSec: 2.6, voiceTempoRange: [1.05, 1.16], recommendedComponents: ['FacelessKineticHook', 'GlassBentoGrid', 'BinaryDebateCTA'], ambience: 'dustMotes' },

  // Documentary, Map & Timeline
  doc_geopolitics_map: { pillar: 'doc_map_timeline', defaultBpm: 112, maxStaticShotSec: 3.0, voiceTempoRange: [1.02, 1.12], recommendedComponents: ['GeoMapFlightRoute', 'FloatingHUDTracker', 'MorphMaskWipe'], ambience: 'dustMotes' },
  doc_history_timeline: { pillar: 'doc_map_timeline', defaultBpm: 110, maxStaticShotSec: 3.0, voiceTempoRange: [1.02, 1.12], recommendedComponents: ['InteractiveTimelineScrubber', 'FilmBurnFlash', 'DocumentHighlightScanner'], ambience: 'dustMotes' },
  doc_crime_evidence_board: { pillar: 'doc_map_timeline', defaultBpm: 105, maxStaticShotSec: 2.8, voiceTempoRange: [1.0, 1.1], recommendedComponents: ['EvidenceBoardPinZoom', 'RedactedDeclassifyReveal', 'DocumentHighlightScanner'], ambience: 'dustMotes' },
  doc_cyber_investigation: { pillar: 'doc_map_timeline', defaultBpm: 128, maxStaticShotSec: 2.5, voiceTempoRange: [1.04, 1.16], recommendedComponents: ['RedactedDeclassifyReveal', 'GlitchSliceCut', 'FloatingHUDTracker'], ambience: 'cyberScanlines' },
  doc_company_rise_fall: { pillar: 'doc_map_timeline', defaultBpm: 120, maxStaticShotSec: 2.8, voiceTempoRange: [1.04, 1.15], recommendedComponents: ['AnimatedAreaSparkline', 'InteractiveTimelineScrubber', 'DocumentHighlightScanner'], ambience: 'none' },
  doc_newspaper_highlight: { pillar: 'doc_map_timeline', defaultBpm: 115, maxStaticShotSec: 2.8, voiceTempoRange: [1.02, 1.12], recommendedComponents: ['DocumentHighlightScanner', 'ZoomThroughPortal', 'ImpactStampSlam'], ambience: 'dustMotes' },

  // Face-Based Talking Head
  face_hormozi_kinetic: { pillar: 'talking_head_face', defaultBpm: 128, maxStaticShotSec: 2.0, voiceTempoRange: [1.04, 1.15], recommendedComponents: ['FaceFocusAutoZoom', 'KineticCaptionEngine', 'ImpactStampSlam'], ambience: 'none' },
  face_abdaal_split_broll: { pillar: 'talking_head_face', defaultBpm: 118, maxStaticShotSec: 2.8, voiceTempoRange: [1.02, 1.12], recommendedComponents: ['CharacterDisplacementSplit', 'LowerThirdSpeakerTag', 'GlassBentoGrid'], ambience: 'none' },
  face_gadzhi_dark_luxe: { pillar: 'talking_head_face', defaultBpm: 112, maxStaticShotSec: 2.6, voiceTempoRange: [1.0, 1.1], recommendedComponents: ['FaceFocusAutoZoom', 'AnimatedAreaSparkline', 'FilmBurnFlash'], ambience: 'dustMotes' },
  face_podcast_clip_pip: { pillar: 'talking_head_face', defaultBpm: 116, maxStaticShotSec: 2.8, voiceTempoRange: [1.0, 1.1], recommendedComponents: ['FaceReactionPiP', 'KineticCaptionEngine', 'AudioEQVisualizer'], ambience: 'none' },
  face_reaction_commentary: { pillar: 'talking_head_face', defaultBpm: 124, maxStaticShotSec: 2.4, voiceTempoRange: [1.04, 1.15], recommendedComponents: ['FaceReactionPiP', 'CharacterDisplacementSplit', 'ImpactStampSlam'], ambience: 'none' },
  face_screen_tutorial_pip: { pillar: 'talking_head_face', defaultBpm: 110, maxStaticShotSec: 3.0, voiceTempoRange: [1.02, 1.12], recommendedComponents: ['FaceReactionPiP', 'FloatingHUDTracker', 'LowerThirdSpeakerTag'], ambience: 'none' },

  // 2D Multi-Character & Animation
  char2d_two_person_debate: { pillar: 'multi_char_2d', defaultBpm: 120, maxStaticShotSec: 2.6, voiceTempoRange: [1.02, 1.14], recommendedComponents: ['MultiCharDirectorStage', 'StickPuppetRig2D', 'BinaryDebateCTA'], ambience: 'none' },
  char2d_stickman_explainer: { pillar: 'multi_char_2d', defaultBpm: 124, maxStaticShotSec: 2.5, voiceTempoRange: [1.04, 1.16], recommendedComponents: ['MultiCharDirectorStage', 'StickPuppetRig2D', 'AnimatedBarChart'], ambience: 'none' },
  char2d_storytime_dialogue: { pillar: 'multi_char_2d', defaultBpm: 116, maxStaticShotSec: 2.8, voiceTempoRange: [1.02, 1.12], recommendedComponents: ['MultiCharDirectorStage', 'Whip3DCardFlip', 'KineticTypeStack'], ambience: 'dustMotes' },
  char2d_hinglish_comedy: { pillar: 'multi_char_2d', defaultBpm: 132, maxStaticShotSec: 2.2, voiceTempoRange: [1.05, 1.18], recommendedComponents: ['MultiCharDirectorStage', 'StickPuppetRig2D', 'ImpactStampSlam'], ambience: 'none' },
  char2d_boss_employee_skit: { pillar: 'multi_char_2d', defaultBpm: 122, maxStaticShotSec: 2.4, voiceTempoRange: [1.04, 1.14], recommendedComponents: ['MultiCharDirectorStage', 'StickPuppetRig2D', 'SplitShutterCut'], ambience: 'none' },
  char2d_whiteboard_lesson: { pillar: 'multi_char_2d', defaultBpm: 114, maxStaticShotSec: 3.0, voiceTempoRange: [1.02, 1.12], recommendedComponents: ['StickPuppetRig2D', 'AnimatedAreaSparkline', 'GlassBentoGrid'], ambience: 'none' },

  // 3D, SaaS & Brand Launch
  launch_astra_120bpm: { pillar: 'launch_saas_3d', defaultBpm: 120, maxStaticShotSec: 2.0, voiceTempoRange: [1.04, 1.15], recommendedComponents: ['AppDockLensDive', 'SplineRibbon3D', 'ScissorsFilmCut', 'VerticalFeatureWheel'], ambience: 'none' },
  launch_apple_bento_keynote: { pillar: 'launch_saas_3d', defaultBpm: 118, maxStaticShotSec: 2.6, voiceTempoRange: [1.02, 1.12], recommendedComponents: ['GlassBentoGrid', 'ZoomThroughPortal', 'KineticTypeStack'], ambience: 'none' },
  launch_app_dock_demo: { pillar: 'launch_saas_3d', defaultBpm: 120, maxStaticShotSec: 2.4, voiceTempoRange: [1.04, 1.15], recommendedComponents: ['AppDockLensDive', 'ViewfinderTimelineUI', 'PromptWaveReveal'], ambience: 'none' },
  launch_before_after_ai: { pillar: 'launch_saas_3d', defaultBpm: 124, maxStaticShotSec: 2.4, voiceTempoRange: [1.04, 1.16], recommendedComponents: ['PromptWaveReveal', 'MorphMaskWipe', 'MatchCutZoomMorph'], ambience: 'none' },
  launch_3d_corridor_showcase: { pillar: 'launch_saas_3d', defaultBpm: 126, maxStaticShotSec: 2.5, voiceTempoRange: [1.04, 1.16], recommendedComponents: ['PosterCorridor3D', 'NullCamera3D', 'LaserSlashWipe'], ambience: 'dustMotes' },
  launch_3d_whatif_sim: { pillar: 'launch_saas_3d', defaultBpm: 128, maxStaticShotSec: 2.4, voiceTempoRange: [1.05, 1.18], recommendedComponents: ['NullCamera3D', 'KineticOdometer', 'FloatingHUDTracker'], ambience: 'emberSparks' },

  // Data, Finance & Breaking News
  data_sales_odometer: { pillar: 'data_finance_news', defaultBpm: 134, maxStaticShotSec: 2.5, voiceTempoRange: [1.04, 1.2], recommendedComponents: ['KineticOdometer', 'AnimatedBarChart', 'RadialDonutGauge', 'BinaryDebateCTA'], ambience: 'cyberScanlines' },
  data_bar_chart_race: { pillar: 'data_finance_news', defaultBpm: 128, maxStaticShotSec: 2.4, voiceTempoRange: [1.04, 1.16], recommendedComponents: ['AnimatedBarChart', 'KineticOdometer', 'ImpactStampSlam'], ambience: 'none' },
  data_market_sparkline: { pillar: 'data_finance_news', defaultBpm: 122, maxStaticShotSec: 2.6, voiceTempoRange: [1.02, 1.14], recommendedComponents: ['AnimatedAreaSparkline', 'FloatingHUDTracker', 'AudioEQVisualizer'], ambience: 'none' },
  data_platform_split_donut: { pillar: 'data_finance_news', defaultBpm: 124, maxStaticShotSec: 2.6, voiceTempoRange: [1.04, 1.15], recommendedComponents: ['RadialDonutGauge', 'GlassBentoGrid', 'BinaryDebateCTA'], ambience: 'none' },
  data_breaking_news_alert: { pillar: 'data_finance_news', defaultBpm: 134, maxStaticShotSec: 2.2, voiceTempoRange: [1.06, 1.2], recommendedComponents: ['ImpactStampSlam', 'KineticCaptionEngine', 'GlitchSliceCut'], ambience: 'cyberScanlines' },
  data_vs_speed_comparison: { pillar: 'data_finance_news', defaultBpm: 130, maxStaticShotSec: 2.4, voiceTempoRange: [1.05, 1.18], recommendedComponents: ['AnimatedBarChart', 'ImpactStampSlam', 'BinaryDebateCTA'], ambience: 'none' },
};

export function resolveOmniBlueprint(archetype: VideoArchetype): OmniBlueprint {
  return { archetype, ...OMNI_ARCHETYPE_CATALOG[archetype] };
}
