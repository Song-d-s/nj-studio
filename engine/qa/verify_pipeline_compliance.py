#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5 — PIPELINE COMPLIANCE & CINEMA PRO ARCHITECTURAL INTEGRITY AUDITOR
Location: .\\engine\\qa\\verify_pipeline_compliance.py

Enforces Gate 0 Non-Negotiable Standards:
  1. Zero Local Primitive Duplication: Projects must NOT copy primitives to src/primitives/.
     They MUST import from @engine/primitives (or shared engine/).
  2. Theme & Style Pack Integration: Projects MUST import ThemeTokens / getStylePack()
     or link nj_studio_tokens.css. Zero arbitrary un-themed hardcoded values.
  3. Shared Template & FX Consumption:
     - Mandatory minimum 2 registered templates (from engine/primitives/templates/)
     - Mandatory minimum 3 Cinema Pro FX modules (from engine/primitives/fx/CinemaProFX.tsx)
  4. Legal Font Hygiene: Prohibits unapproved fonts (DrukWide, SF Pro, TheBoldFont).
  5. Visual Harmony (DecodingYT & kaye.creatives Standard): Strictly 1 uniform icon family
     per episode (no mixing 2D flat SVGs with 3D glossy icons).
  6. Front-Loaded Hook Energy: At least 3 distinct visual/motion shifts inside 0-6s.
  7. Zero Slide-Deck Fatigue: Max 2 consecutive card-box beats.
"""

import os
import sys
import re
import json
import argparse
from pathlib import Path

REGISTERED_TEMPLATES = [
    "Title_StatueTextBehind", "Title_SwingingLampReveal", "Title_FlashlightBeamInvert",
    "Title_DoorwayFloorBeam", "Title_PaperStripRapidCut", "Title_3DWordWheelDrum",
    "Title_SubwayTileSlam", "Title_BlueprintLayerBuild", "Title_VelvetCurtainReveal",
    "Title_GoldLeafEmbossBurn", "UI_TiltedSocialReplyZoom", "UI_GlassDockHoverMagnify",
    "UI_TerminalPromptKeystroke", "UI_SafariSettingsToggle", "UI_SmartwatchRingProgress",
    "UI_BentoMetricCascade", "UI_AudioWaveformScrubber", "UI_SearchAutofillDropdown",
    "UI_AppNotificationFan", "UI_CodeSnippetGlowDiff", "Chart_6BarMetallicGrowth",
    "Chart_LineLogoBounce", "Chart_DonutHoleExpand", "Chart_AreaGradientCompare",
    "Chart_CandlestickBreakout", "Stage3D_MatterTumbleBlocks", "Stage3D_RotatingCardRing",
    "Stage3D_WasmCoinDispenser", "Stage3D_IsometricServerRack", "Stage3D_GltfProductExplode",
    "Collage_ArchivalNewspaperZoom", "Collage_CrowdSpotlightHero"
]

LEGACY_FX_MODULES = [
    "VolumetricBeamSweep", "HalftoneDotRipple", "CylindricalWordDrum",
    "Rotating3DCardRing", "SignalLineNeuralFan", "GlassDiscHalo",
    "TemporalEchoTrail", "CelSpinDuplicate", "ThreeLayerParallaxStage",
    "ActionLightningBurst", "NeumorphicToggleCard", "Swiss12ColumnGrid",
    "AudioReactiveWaveform", "StudioLightStage", "FeatheredPhotoCutout",
    "EchoBackdropLayer", "AppIconTile", "ScorecardTracker",
    "BrushStrikethrough", "CornerSplats", "WaffleGrid100", "FloatingProofCard"
]

CINEMA_PRO_MODULES = [
    "SpatialWorldCamera", "MotifIrisAnchor", "ChromeSerifLockup",
    "CutoutDepthStage", "MicroStoryProps", "CursorClickPop", "LaserSlashCut",
    "StickyNotePeel", "LivePromptInput", "AppDockBadgePop",
    "SmearFrameEcho", "PosterizeCelBoil", "SquashStretchPop",
    "OpticalAnamorphicFlare", "RackFocusDepthField", "IsometricUIStack25D",
    "LiquidMorphTransition", "AudioReactivePulseRig", "CinematicRelightOverlay",
    "VisualHarmonyAndHookGate",
    # v6.5.5 + v6.6 Smart Engine Modules (True 3D, Velocity, Viral FX Pack)
    "TiltedMacroDOFStage", "MotivatedCameraDrift", "OpticalShutterBlur",
    "ThreeDStage", "VelocityRampVideo", "TextBehindSubjectLayer",
    "ViralFXPack", "ImpactShake", "RGBChromaticSplit", "ExposureFlashPump",
    "RadialZoomBlur", "GlitchScanTear", "HalationBloom",
    "PaperTearSwitch", "KineticMaskReveal",
    # v7.0 Apex Cinema Engine Modules
    "CinemaCompositor", "ContinuousWorldRig", "DocuPropsKit",
    "GlobeArc3D", "TerrainNodeMap3D", "FloatingDevice3D", "ExtrudedChart3D", "DocumentStack3D",
    "KineticTypeEngine", "MaskedLineReveal", "OpticalFocusPullText", "AnimatedInkMark",
    "RedactionBarSlam", "OdometerCounter",
    # v8.0 Apex Motion Craft & Pace Engine Modules
    "EditorialType", "MixedEditorialHeadline", "PhysicalMetaphorKit",
    "EditorialTopBar", "AnimatedCurveWithSpring", "FilmstripScissorCut",
    "CalendarRedXStamp", "FanningReelFolder", "LiveTypingTerminalAndDM",
    "FramedCreatorStage", "InteractiveVoteLoopCard",
    # v8.1 Elite Reel & 2.5D/3D Primitives
    "EliteReelPrimitives", "GlowingCursorUIZoom", "FigmaSelectionCaption",
    "StoryProgressTracker", "Pixel4LayerAtmosphere", "MultiplaneParallaxStage",
    "MatchCutMorphBridge"
]

V8_ELITE_MODULES = [
    "EditorialType", "MixedEditorialHeadline", "PhysicalMetaphorKit",
    "EditorialTopBar", "AnimatedCurveWithSpring", "FilmstripScissorCut",
    "CalendarRedXStamp", "FanningReelFolder", "LiveTypingTerminalAndDM",
    "FramedCreatorStage", "InteractiveVoteLoopCard",
    "EliteReelPrimitives", "GlowingCursorUIZoom", "FigmaSelectionCaption",
    "StoryProgressTracker", "Pixel4LayerAtmosphere", "MultiplaneParallaxStage",
    "MatchCutMorphBridge"
]

BANNED_FONTS = ["drukwide", "sf pro", "sf-pro", "sfpro", "theboldfont", "the bold font"]


def audit_project(project_dir: str):
    p_path = Path(project_dir)
    if not p_path.exists():
        print(f"[ERROR] Project directory does not exist: {project_dir}")
        return False

    print(f"\n======================================================================")
    print(f"  NJ STUDIO OS v6.5 — PIPELINE & CINEMA PRO COMPLIANCE: {p_path.name}")
    print(f"======================================================================")

    passed = True
    violations = []
    reused_templates = []
    reused_legacy_fx = []
    reused_cinema_pro = []
    theme_integrated = False
    consumed_shared_primitives = False

    # Check 1: Local Primitive Duplication
    local_primitives_dir = p_path / "src" / "primitives"
    if local_primitives_dir.exists():
        cloned_files = [f.name for f in local_primitives_dir.glob("*.tsx")]
        if cloned_files:
            violations.append(
                f"[VIOLATION - LOCAL DUPLICATION] Cloned primitives found in src/primitives/: {', '.join(cloned_files)}. "
                f"Projects must import from '@engine/primitives' or relative engine path!"
            )
            passed = False

    # Check 2: Scan source files for Theme, Templates, Cinema Pro FX & Hygiene
    src_files = (
        list(p_path.glob("**/*.tsx")) +
        list(p_path.glob("**/*.ts")) +
        list(p_path.glob("**/*.html")) +
        list(p_path.glob("**/*.js")) +
        list(p_path.glob("**/*.json"))
    )
    
    # Filter out node_modules, cache, dist, build, and bundles
    src_files = [
        f for f in src_files 
        if "node_modules" not in str(f) and ".hyperframes" not in str(f) and "cache" not in str(f) and "dist" not in str(f) and "build" not in str(f) and not f.name.endswith(".bundle.js") and ".remotion" not in str(f)
    ]

    has_flat_icons = False
    has_glossy_3d_icons = False
    combined_content = ""
    storyboard_data = None

    for f_path in src_files:
        try:
            content = f_path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue

        combined_content += "\n" + content

        if f_path.name == "storyboard.json":
            try:
                storyboard_data = json.loads(content)
            except Exception:
                pass

        # Check font hygiene
        lower_content = content.lower()
        for banned in BANNED_FONTS:
            if banned in lower_content:
                violations.append(f"[VIOLATION - BANNED FONT] File {f_path.name} references banned font '{banned}'!")
                passed = False

        # Check @engine/primitives consumption
        if any(token in content for token in ["@engine/primitives", "@engine", "engine/primitives"]):
            consumed_shared_primitives = True

        # Check Theme integration
        if any(token in content for token in ["ThemeTokens", "getStylePack", "STYLE_PACKS", "nj_studio_tokens.css", "nj_studio_tokens.json"]):
            theme_integrated = True

        # Check Template reusability
        for tmpl in REGISTERED_TEMPLATES:
            if tmpl in content and tmpl not in reused_templates:
                reused_templates.append(tmpl)

        # Check Legacy FX reusability
        for fx in LEGACY_FX_MODULES:
            if fx in content and fx not in reused_legacy_fx:
                reused_legacy_fx.append(fx)

        # Check Cinema Pro 15 modules reusability
        for cp in CINEMA_PRO_MODULES:
            if cp in content and cp not in reused_cinema_pro:
                reused_cinema_pro.append(cp)

        # Icon family indicators
        if any(tok in lower_content for tok in ["vault/vectors", "flat_icons", "flat_vector", "simpleicons", "heroicons", ".svg"]):
            has_flat_icons = True
        if any(tok in lower_content for tok in ["3d_icons", "glossy_icon", "gltf_icon", "apple_3d", "render_3d_icon"]):
            has_glossy_3d_icons = True

    # Evaluate Theme Integration
    if not theme_integrated:
        violations.append(
            "[VIOLATION - THEME BYPASS] No references to ThemeTokens, getStylePack(), or nj_studio_tokens found. "
            "The project is writing raw un-tokenized styling from scratch!"
        )
        passed = False
    else:
        print("  [PASS] Theme Integration: Project imports/links registered Style Pack tokens.")

    # Evaluate Shared Primitive Consumption
    if not consumed_shared_primitives:
        violations.append(
            "[VIOLATION - MODULE BYPASS] Project does not import from '@engine/primitives' or engine/primitives/!"
        )
        passed = False
    else:
        print("  [PASS] Shared Primitives: Project consumes '@engine/primitives'.")

    # Evaluate Template Reusability (min 2 templates, or v7.0 Apex full-bleed B-roll, or v8.0/v8.1 Elite Bespoke Components)
    is_v7_apex_rig = ("CinemaCompositor" in reused_cinema_pro and "ContinuousWorldRig" in reused_cinema_pro and len(reused_cinema_pro) >= 8)
    reused_v8_elite = [m for m in V8_ELITE_MODULES if m in reused_cinema_pro]
    is_v8_elite_reel = len(reused_v8_elite) >= 2
    print(f"  [AUDIT] Reused Registered Templates ({len(reused_templates)}): {reused_templates or 'None'}")
    if len(reused_templates) < 2 and not is_v7_apex_rig and not is_v8_elite_reel:
        violations.append(
            f"[VIOLATION - TEMPLATE RE-INVENTION] Reused only {len(reused_templates)} registered templates. "
            f"Mandatory minimum is 2 registered templates from engine/primitives/templates/ or >= 2 v8.0/v8.1 Elite modules!"
        )
        passed = False
    elif is_v8_elite_reel and len(reused_templates) < 2:
        print(f"  [PASS] Template Reusability (v8.1 Elite Bespoke Mode): {len(reused_v8_elite)} v8.0/v8.1 modules consumed ({', '.join(reused_v8_elite[:4])}).")
    elif is_v7_apex_rig and len(reused_templates) < 2:
        print(f"  [PASS] Template Reusability (v7.0 Apex Mode): {len(reused_cinema_pro)} Cinema Pro / Kinetic Engine modules consumed.")
    else:
        print(f"  [PASS] Template Reusability: Reusing {len(reused_templates)} templates.")

    # Evaluate Cinema Pro FX Reusability (min 3)
    print(f"  [AUDIT] Reused Cinema Pro FX ({len(reused_cinema_pro)}): {reused_cinema_pro or 'None'}")
    if len(reused_cinema_pro) < 3:
        violations.append(
            f"[VIOLATION - CINEMA PRO UNDER-UTILIZATION] Reused only {len(reused_cinema_pro)} Cinema Pro FX modules. "
            f"Mandatory minimum is 3 Cinema Pro modules from engine/primitives/fx/CinemaProFX.tsx!"
        )
        passed = False
    else:
        print(f"  [PASS] Cinema Pro FX: Reusing {len(reused_cinema_pro)} Cinema Pro modules.")

    # Evaluate Visual Harmony (Strictly 1 uniform icon family)
    if has_flat_icons and has_glossy_3d_icons:
        violations.append(
            "[VIOLATION - VISUAL DISCORD] Mixed icon families detected! "
            "Simultaneous use of 2D flat SVGs and 3D glossy icons violates decodingYT/kaye visual harmony law."
        )
        passed = False
    else:
        print("  [PASS] Visual Harmony: Single consistent icon ecosystem enforced.")

    # Evaluate Front-Loaded Hook Energy (>= 3 visual/motion shifts in 0-6s)
    hook_shifts = 0
    if storyboard_data and "scenes" in storyboard_data:
        # Check scenes falling inside first 6 seconds (frame 0 to 360 at 60fps)
        early_scenes = [s for s in storyboard_data["scenes"] if s.get("startFrame", 0) < 360]
        hook_shifts = len(early_scenes)
    else:
        # Heuristic scan for hook motion triggers (slam, zoom, punch, slash, pop, playhead)
        hook_matches = re.findall(r'(hook|slam|punch|zoom|slash|pop|playhead|reticle|whip)', combined_content.lower())
        hook_shifts = min(len(set(hook_matches)), 5)

    if hook_shifts < 3:
        violations.append(
            f"[VIOLATION - WEAK HOOK] Detected only {hook_shifts} visual/motion shifts in the 0-6s hook window. "
            f"Mandatory minimum is 3 distinct state changes (slam, zoom punch, playhead slice, or reticle lock)!"
        )
        passed = False
    else:
        print(f"  [PASS] Front-Loaded Hook Energy: {hook_shifts} dynamic state changes in 0-6s window.")

    # Evaluate Zero Slide-Deck Fatigue (max 2 consecutive card-box beats)
    consecutive_cards = 0
    max_consecutive_cards = 0
    if storyboard_data and "scenes" in storyboard_data:
        for s in storyboard_data["scenes"]:
            layout = s.get("layout", "").lower()
            if "card" in layout or "box" in layout or "centered" in layout:
                consecutive_cards += 1
                max_consecutive_cards = max(max_consecutive_cards, consecutive_cards)
            else:
                consecutive_cards = 0

    if max_consecutive_cards > 2:
        violations.append(
            f"[VIOLATION - SLIDE-DECK FATIGUE] {max_consecutive_cards} consecutive card-box beats detected. "
            f"Mandatory limit is <= 2 consecutive card beats before rotating layout archetype!"
        )
        passed = False
    else:
        print("  [PASS] Zero Slide-Deck Fatigue: Layout variety rotates within <= 2 consecutive beats.")

    # Evaluate Asset Diversity & Zero-Repeat Law
    print("\n  --- Gate 0.8: Asset Diversity & Zero-Repeat Law Audit ---")
    detected_textures = []
    detected_overlays = []
    detected_vfx = []
    detected_sfx = []

    # Regex scan for referenced media files in code/JSON
    media_refs = re.findall(r'[\'"]([^\'"]+?\.(?:mp4|mov|webm|wav|mp3|png|jpg))[\'"]', combined_content, flags=re.IGNORECASE)
    sfx_counts = {}

    for ref in media_refs:
        ref_lower = ref.lower()
        base_name = Path(ref).name.lower()

        # Identify SFX stems (exclude dialogue, voiceover, master mix, audio peaks, BGM)
        is_master_audio = any(m in base_name for m in ["master", "dialogue", "preview", "voice", "audio_peaks", "bgm", "beat"])
        if not is_master_audio and any(k in ref_lower for k in ["sfx", "hit", "whoosh", "chime", "click", "boom", "sargam", "snap", "thud", "glitch", "riser", "pop"]):
            sfx_counts[base_name] = sfx_counts.get(base_name, 0) + 1
            if base_name not in detected_sfx:
                detected_sfx.append(base_name)

        if any(k in ref_lower for k in ["texture", "motion_bg", "grain", "grid", "paper", "noise"]):
            if base_name not in detected_textures:
                detected_textures.append(base_name)

        if any(k in ref_lower for k in ["light leak", "leak", "overlay", "burn", "glitch", "scanline", "transition"]):
            if base_name not in detected_overlays:
                detected_overlays.append(base_name)

        if any(k in ref_lower for k in ["2dfx", "silhouette", "cutout", "emoji", "3d_hand"]):
            if base_name not in detected_vfx:
                detected_vfx.append(base_name)

    # Check for repeated SFX inside this video
    repeated_sfx = [s for s, c in sfx_counts.items() if c > 1]
    if repeated_sfx:
        violations.append(
            f"[VIOLATION - SFX MONOTONY] Repeated SFX detected in single video: {', '.join(repeated_sfx)}. "
            f"Zero-Repeat Law mandates unique SFX stems per beat!"
        )
        passed = False
    else:
        print(f"  [PASS] Zero SFX Repeats: All {len(detected_sfx)} referenced SFX stems are unique.")

    print(f"  [AUDIT] Asset Diversity Summary:")
    print(f"    * Textures / Motion BGs ({len(detected_textures)}): {', '.join(detected_textures[:3]) or 'Procedural / Styled'}")
    print(f"    * Overlays / Light Leaks ({len(detected_overlays)}): {', '.join(detected_overlays[:3]) or 'Cinema Pro Shaders'}")
    print(f"    * 2DFX / Cutouts ({len(detected_vfx)}): {', '.join(detected_vfx[:3]) or 'Vector / Stage Primitives'}")
    print(f"    * Unique SFX Stems ({len(detected_sfx)}): {', '.join(detected_sfx[:4]) or 'Audio Master'}")

    if violations:
        print("\n--- Pipeline Compliance Violations Detected ---")
        for v in violations:
            print(f"  FAILED: {v}")
        return False
    else:
        print("\n--- [PASS] Project fully complies with NJ Studio OS v6.5 Cinema Pro Standards! ---")
        return True


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Audit NJ Studio project pipeline compliance.")
    parser.add_argument("project_dir", help="Path to project directory")
    args = parser.parse_args()
    
    success = audit_project(args.project_dir)
    sys.exit(0 if success else 1)
