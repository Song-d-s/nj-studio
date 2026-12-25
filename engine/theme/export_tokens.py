import os
import re
import json

THEME_TOKENS_PATH = r".\engine\primitives\theme\ThemeTokens.ts"
DIST_DIR = r".\engine\dist"

os.makedirs(DIST_DIR, exist_ok=True)

with open(THEME_TOKENS_PATH, "r", encoding="utf-8") as f:
    content = f.read()

# Regular expression to extract packs
packs = {}
pack_starts = list(re.finditer(r'([A-Za-z0-9]+):\s*\{\s*id:\s*"([A-Za-z0-9]+)",\s*number:\s*(\d+),\s*label:\s*"([^"]+)",\s*mode:\s*"([^"]+)",', content))

for i, match in enumerate(pack_starts):
    pack_id = match.group(2)
    number = int(match.group(3))
    label = match.group(4)
    mode = match.group(5)
    
    start_pos = match.start()
    end_pos = pack_starts[i+1].start() if i + 1 < len(pack_starts) else content.find("export function getStylePack", start_pos)
    pack_chunk = content[start_pos:end_pos]
    
    # Extract palette (supports nested polarityFlip dict)
    palette = {}
    palette_match = re.search(r'palette:\s*\{((?:[^{}]|\{[^{}]*\})*)\}', pack_chunk)
    if palette_match:
        pal_body = palette_match.group(1)
        flip_match = re.search(r'polarityFlip:\s*\{([^}]+)\}', pal_body)
        if flip_match:
            flip_dict = {}
            for line in flip_match.group(1).splitlines():
                kv = re.search(r'(\w+):\s*"([^"]+)"', line)
                if kv:
                    flip_dict[kv.group(1)] = kv.group(2)
            palette["polarityFlip"] = flip_dict
            pal_body = pal_body[:flip_match.start()] + pal_body[flip_match.end():]
        for line in pal_body.splitlines():
            kv = re.search(r'(\w+):\s*"([^"]+)"', line)
            if kv:
                palette[kv.group(1)] = kv.group(2)

    # Extract texture (dotGridCss, hairlineBorder, dotGridSizePx)
    texture = {}
    tex_match = re.search(r'texture:\s*\{([^}]+)\}', pack_chunk)
    if tex_match:
        tex_body = tex_match.group(1)
        for line in tex_body.splitlines():
            kv_str = re.search(r'(\w+):\s*"([^"]+)"', line)
            kv_num = re.search(r'(\w+):\s*([0-9.]+)', line)
            if kv_str:
                texture[kv_str.group(1)] = kv_str.group(2)
            elif kv_num:
                texture[kv_num.group(1)] = float(kv_num.group(2))
                
    # Extract typography
    typography = {}
    typo_match = re.search(r'typography:\s*\{([^}]+)\}', pack_chunk)
    if typo_match:
        for line in typo_match.group(1).splitlines():
            kv_str = re.search(r'(\w+):\s*"([^"]+)"', line)
            kv_num = re.search(r'(\w+):\s*([0-9.]+)', line)
            if kv_str:
                typography[kv_str.group(1)] = kv_str.group(2)
            elif kv_num:
                typography[kv_num.group(1)] = float(kv_num.group(2))
                
    # Extract motion
    motion = {}
    motion_match = re.search(r'motion:\s*\{([^}]+)\}', pack_chunk)
    if motion_match:
        for line in motion_match.group(1).splitlines():
            kv = re.search(r'(\w+):\s*"([^"]+)"', line)
            if kv:
                motion[kv.group(1)] = kv.group(2)

    packs[pack_id] = {
        "id": pack_id,
        "number": number,
        "label": label,
        "mode": mode,
        "palette": palette,
        "typography": typography,
        "texture": texture,
        "motion": motion
    }

print(f"Extracted {len(packs)} style packs.")

# Cinema Pro 15 Modules Registry and GSAP/HyperFrames equivalents
CINEMA_PRO_15_MODULES = [
    {
        "name": "SpatialWorldCamera",
        "description": "Continuous multi-beat 3240x1920 spatial world camera with subpixel anti-snap & silkyOut easing",
        "gsapEquivalent": "gsap.to(world, { x: -targetX, duration: 1.2, ease: 'silkyOut', rotation: 0.01, force3D: true })",
        "cssClass": "cinema-spatial-world"
    },
    {
        "name": "MotifIrisAnchor",
        "description": "Recurring visual anchor expanding to full-screen circular iris wipe & contracting to frame CTA",
        "gsapEquivalent": "gsap.to(anchor, { clipPath: 'circle(150% at 540px 960px)', ease: 'silkyOut', duration: 0.9 })",
        "cssClass": "cinema-iris-wipe"
    },
    {
        "name": "ChromeSerifLockup",
        "description": "Editorial italic serif paired with 3D brushed chrome / gold metallic typography",
        "gsapEquivalent": "gsap.to('.chrome-text', { backgroundPosition: '200% center', duration: 2.0, repeat: -1 })",
        "cssClass": "cinema-chrome-lockup"
    },
    {
        "name": "CutoutDepthStage",
        "description": "3-layer Z-stack with transparent PNG cutout in front of oversized background typography",
        "gsapEquivalent": "gsap.timeline().to('.bg-typography', { x: -40, ease: 'none' }, 0).to('.cutout-subject', { y: -10, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 0)",
        "cssClass": "cinema-cutout-stage"
    },
    {
        "name": "MicroStoryProps",
        "description": "Interactive storytelling widgets: CursorClickPop, LaserSlashCut, StickyNotePeel, LivePromptInput, AppDockBadgePop",
        "gsapEquivalent": "gsap.fromTo('.cursor-pointer', { scale: 1 }, { scale: 0.88, yoyo: true, repeat: 1, duration: 0.15 })",
        "cssClass": "cinema-micro-props"
    },
    {
        "name": "SmearFrameEcho",
        "description": "Directional velocity smear stretch and 3-5 frame trailing ghost echo trails",
        "gsapEquivalent": "gsap.to('.hero-slam', { scaleX: 1.35, scaleY: 0.85, duration: 0.08, yoyo: true, repeat: 1 })",
        "cssClass": "cinema-smear-echo"
    },
    {
        "name": "PosterizeCelBoil",
        "description": "Selective 12fps stepped quantization and SVG organic line boil filter while camera stays 60fps",
        "gsapEquivalent": "gsap.to('#cel-boil feTurbulence', { attr: { seed: '+=1' }, repeat: -1, duration: 0.083, ease: 'steps(1)' })",
        "cssClass": "cinema-cel-boil"
    },
    {
        "name": "SquashStretchPop",
        "description": "Volume-preserving spring entrance: 3-frame anticipation dip to launch and silky settle",
        "gsapEquivalent": "gsap.timeline().to(elem, { scaleX: 1.12, scaleY: 0.89, duration: 0.05 }).to(elem, { scaleX: 0.94, scaleY: 1.07, duration: 0.1, ease: 'tactilePop' }).to(elem, { scale: 1.0, duration: 0.25, ease: 'elastic.out(1, 0.5)' })",
        "cssClass": "cinema-squash-stretch"
    },
    {
        "name": "OpticalAnamorphicFlare",
        "description": "Procedural horizontal anamorphic lens flare & specular edge rim-light sweep",
        "gsapEquivalent": "gsap.fromTo('.anamorphic-flare', { scaleX: 0.2, opacity: 0 }, { scaleX: 1.25, opacity: 1, duration: 0.4, ease: 'expo.out' })",
        "cssClass": "cinema-anamorphic-flare"
    },
    {
        "name": "RackFocusDepthField",
        "description": "Optical cinema depth of field transitioning blur smoothly across 3 Z focal planes",
        "gsapEquivalent": "gsap.to('.layer-fg', { filter: 'blur(10px)', duration: 0.8 }).to('.layer-mg', { filter: 'blur(0px)', duration: 0.8 }, '<')",
        "cssClass": "cinema-rack-focus"
    },
    {
        "name": "IsometricUIStack25D",
        "description": "Floating isometric UI dashboard cards (rotateX: 14deg, rotateY: -16deg) with multi-tier Z-elevation",
        "gsapEquivalent": "gsap.to('.isometric-card', { z: '+=12', duration: 1.5, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: 0.2 })",
        "cssClass": "cinema-isometric-25d"
    },
    {
        "name": "LiquidMorphTransition",
        "description": "SVG gooey feGaussianBlur and color matrix wave wipes melting between style packs",
        "gsapEquivalent": "gsap.to('.liquid-wave', { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', duration: 1.0, ease: 'power2.inOut' })",
        "cssClass": "cinema-liquid-morph"
    },
    {
        "name": "AudioReactivePulseRig",
        "description": "Sound-keys frame-locked peak engine driving camera micro-thumps and live EQ bars",
        "gsapEquivalent": "gsap.to('.camera-rig', { scale: 1.012, duration: 0.04, yoyo: true, repeat: 1, ease: 'power1.out' })",
        "cssClass": "cinema-audio-pulse"
    },
    {
        "name": "CinematicRelightOverlay",
        "description": "B-roll & Google Flow harmonizer with 140px crop, 1.09 scale, rim lighting, vignette, and 3% grain",
        "gsapEquivalent": "gsap.set('.flow-plate', { transform: 'scale(1.09)', transformOrigin: '50% 25%' })",
        "cssClass": "cinema-relight-overlay"
    },
    {
        "name": "VisualHarmonyAndHookGate",
        "description": "DecodingYT & kaye.creatives automated compliance gate auditing hook energy and module consumption",
        "gsapEquivalent": "// Gate 0 Automated Pipeline Compliance Check",
        "cssClass": "cinema-harmony-gate"
    },
    {
        "name": "TiltedMacroDOFStage",
        "description": "Diagonal tilted-plane macro 2.5–5x with thin 2–4 line focal band + near/far bokeh",
        "gsapEquivalent": "gsap.to('.macro-stage', { rotateX: 38, rotateY: 8, rotateZ: 14, scale: 3.5, ease: 'silkyOut' })",
        "cssClass": "cinema-tilted-macro-dof"
    },
    {
        "name": "MotivatedCameraDrift",
        "description": "Slow continuous reading-direction pan/push that never eases to a dead stop across cuts",
        "gsapEquivalent": "gsap.to('.camera-drift', { x: '+=64', scale: 1.04, ease: 'none', duration: 3.0 })",
        "cssClass": "cinema-motivated-drift"
    },
    {
        "name": "AutonomousUIAction",
        "description": "Cursorless self-acting UI, 12–13 cps live chip-typing, 0.1s staggered streaming text",
        "gsapEquivalent": "gsap.to('.type-caret', { opacity: 0, repeat: -1, yoyo: true, duration: 0.35 })",
        "cssClass": "cinema-autonomous-ui"
    },
    {
        "name": "DenseProductEvidenceCard",
        "description": "8–12 plausible data rows instead of 3 empty placeholder boxes",
        "gsapEquivalent": "gsap.from('.evidence-row', { opacity: 0, y: 15, stagger: 0.08, ease: 'tactilePop' })",
        "cssClass": "cinema-dense-evidence"
    },
    {
        "name": "OpticalShutterBlur",
        "description": "180° sub-frame motion blur + deterministic document.getAnimations() frame stepping",
        "gsapEquivalent": "gsap.to('.shutter-blur', { filter: 'blur(8px)', duration: 0.1, yoyo: true, repeat: 1 })",
        "cssClass": "cinema-optical-shutter"
    }
]

GSAP_EASINGS = {
    "studioSnap": "M0,0 C0.12,0.88 0.2,1.03 1,1",
    "silkyOut": "M0,0 C0.16,1 0.3,1 1,1",
    "tactilePop": "M0,0 C0.22,1.22 0.36,1 1,1",
    "whipInOut": "M0,0 C0.76,0 0.24,1 1,1",
    "expoOut": "M0,0 C0.16,1 0.3,1 1,1",
    "whipSnap": "M0,0 C0.85,0 0.15,1 1,1",
    "elasticImpact": "M0,0 C0.34,1.56 0.64,1 1,1"
}

MASTER_VAULT_ASSETS = {
    "backdrops": {
        "paperArchivalMaster": "assets/vault/backdrops/paper_archival_master.jpg",
        "noirAtmosphericMaster": "assets/vault/backdrops/noir_atmospheric_master.jpg",
        "cadBlueprintMaster": "assets/vault/backdrops/cad_blueprint_master.jpg",
        "filmHalationScreenOverlay": "assets/vault/backdrops/film_halation_screen_overlay.jpg",
    },
    "animatedBackdrops": {
        "paperArchivalLoop": "assets/vault/animated_backdrops/paper_archival_loop_60fps.mp4",
        "noirAtmosphericLoop": "assets/vault/animated_backdrops/noir_atmospheric_loop_60fps.mp4",
        "cadBlueprintLoop": "assets/vault/animated_backdrops/cad_blueprint_loop_60fps.mp4",
        "filmHalationOverlayLoop": "assets/vault/animated_backdrops/film_halation_overlay_60fps.mp4",
    },
    "styleframes": {
        "palantirCadHero": "assets/vault/styleframes/ref_palantir_cad_hero.jpg",
        "tactileDeskEditorial": "assets/vault/styleframes/ref_tactile_desk_editorial.jpg",
        "tiltedMacroGlassUi": "assets/vault/styleframes/ref_tilted_macro_glass_ui.jpg",
        "velocityPhonkListloot": "assets/vault/styleframes/ref_velocity_phonk_listloot.jpg",
    },
    "halationOverlayRule": {
        "mixBlendMode": "screen",
        "opacity": 0.24,
    },
    "parallaxRatio": {
        "background": 0.6,
        "midground": 1.0,
        "foreground": 1.4,
    },
}

# Complete Master JSON Structure
master_tokens_payload = {
    "version": "8.0",
    "engine": "NJ Studio OS v8.0 Apex Motion Craft — Master Visual Assets, 43 Style Packs & Tactile Editorial Palettes",
    "v8TactileEditorialStyles": [
        "EditorialNewsprint",
        "CarbonAcidLime",
        "AmberDocumentaryStage",
        "ObsidianPaperCollage",
    ],
    "stage0Core12Styles": [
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
    ],
    "viralFxPack": [
        "ImpactShake",
        "RGBChromaticSplit",
        "ExposureFlashPump",
        "RadialZoomBlur",
        "GlitchScanTear",
        "LaserSlashCut",
        "OpticalShutterBlur",
        "HalationBloom",
        "PaperTearSwitch",
        "KineticMaskReveal",
        "TextBehindSubjectLayer",
    ],
    "masterVaultAssets": MASTER_VAULT_ASSETS,
    "gsapEasings": GSAP_EASINGS,
    "cinemaProModules": CINEMA_PRO_15_MODULES,
    "stylePacks": packs
}

# Save JSON
json_path = os.path.join(DIST_DIR, "nj_studio_tokens.json")
with open(json_path, "w", encoding="utf-8") as f:
    json.dump(master_tokens_payload, f, indent=2)
print(f"Saved Master Tokens JSON: {json_path}")

# Generate Master CSS with HyperFrames Equivalents
css_path = os.path.join(DIST_DIR, "nj_studio_tokens.css")
with open(css_path, "w", encoding="utf-8") as f:
    f.write("/* NJ STUDIO OS v8.0 — Apex Motion Craft, Zero Edge-Scrims, 43 Style Packs & Tactile Editorial Palettes */\n\n")
    
    # Global root defaults (ObsidianGold + Cinema Pro Easings)
    def_pack = packs.get("ObsidianGold", list(packs.values())[0])
    f.write(":root {\n")
    f.write("  /* Master Cinema Pro & HyperFrames Physics Easings (zero linear on entrances) */\n")
    f.write("  --ease-studio-snap: cubic-bezier(0.12, 0.88, 0.2, 1.03);\n")
    f.write("  --ease-silky-out: cubic-bezier(0.16, 1, 0.3, 1);\n")
    f.write("  --ease-tactile-pop: cubic-bezier(0.22, 1.22, 0.36, 1);\n")
    f.write("  --ease-whip-in-out: cubic-bezier(0.76, 0, 0.24, 1);\n")
    f.write("  --ease-whip-snap: cubic-bezier(0.85, 0, 0.15, 1);\n")
    f.write("  --ease-expo-out: cubic-bezier(0.16, 1, 0.3, 1);\n\n")
    f.write("  /* Agency Card Lighting & Depth */\n")
    f.write("  --agency-card-shadow: 0 4px 12px rgba(0,0,0,0.45), 0 32px 80px rgba(0,0,0,0.78);\n")
    f.write("  --agency-card-top-rim: 1px solid rgba(255,255,255,0.16);\n\n")
    f.write("  /* 8 Master Visual Assets + 4 Animated Backdrops */\n")
    f.write("  --bg-paper-archival-master: url('../../assets/vault/backdrops/paper_archival_master.jpg');\n")
    f.write("  --bg-noir-atmospheric-master: url('../../assets/vault/backdrops/noir_atmospheric_master.jpg');\n")
    f.write("  --bg-cad-blueprint-master: url('../../assets/vault/backdrops/cad_blueprint_master.jpg');\n")
    f.write("  --overlay-film-halation-screen: url('../../assets/vault/backdrops/film_halation_screen_overlay.jpg');\n")
    f.write("  --styleframe-palantir-cad: url('../../assets/vault/styleframes/ref_palantir_cad_hero.jpg');\n")
    f.write("  --styleframe-tactile-desk: url('../../assets/vault/styleframes/ref_tactile_desk_editorial.jpg');\n")
    f.write("  --styleframe-tilted-macro: url('../../assets/vault/styleframes/ref_tilted_macro_glass_ui.jpg');\n")
    f.write("  --styleframe-velocity-phonk: url('../../assets/vault/styleframes/ref_velocity_phonk_listloot.jpg');\n\n")

    f.write("  /* Default Palette (ObsidianGold) */\n")
    for k, v in def_pack.get("palette", {}).items():
        if isinstance(v, dict):
            for fk, fv in v.items():
                f.write(f"  --polarity-flip-{fk}: {fv};\n")
        else:
            f.write(f"  --{k}: {v};\n")
    f.write("\n  /* Default Typography */\n")
    for k, v in def_pack.get("typography", {}).items():
        f.write(f"  --font-{k}: {v};\n")
    f.write("\n  /* Default Motion */\n")
    for k, v in def_pack.get("motion", {}).items():
        f.write(f"  --{k}: {v};\n")
    f.write("}\n\n")
    
    # Per-theme classes
    for pack_id, p in packs.items():
        f.write(f"/* #{p['number']}: {p['label']} ({p['mode']}) */\n")
        f.write(f".theme-{pack_id} {{\n")
        for k, v in p.get("palette", {}).items():
            if isinstance(v, dict):
                for fk, fv in v.items():
                    f.write(f"  --polarity-flip-{fk}: {fv};\n")
            else:
                f.write(f"  --{k}: {v};\n")
        for k, v in p.get("texture", {}).items():
            if k in ("dotGridCss", "hairlineBorder", "dotGridSizePx"):
                val = f"{int(v)}px" if k == "dotGridSizePx" else v
                f.write(f"  --{k}: {val};\n")
        for k, v in p.get("typography", {}).items():
            f.write(f"  --font-{k}: {v};\n")
        for k, v in p.get("motion", {}).items():
            f.write(f"  --{k}: {v};\n")
        f.write("}\n\n")

    # HyperFrames & Cinema Pro Utility Classes
    f.write("/* ==========================================================================\n")
    f.write("   CINEMA PRO 15 HYPERFRAMES & CSS UTILITIES\n")
    f.write("   ========================================================================== */\n\n")

    f.write("/* 1. Spatial World Camera */\n")
    f.write(".cinema-spatial-world {\n")
    f.write("  transform: rotate(0.01deg);\n")
    f.write("  will-change: transform;\n")
    f.write("  backface-visibility: hidden;\n")
    f.write("  transition: transform 1.2s var(--ease-silky-out);\n")
    f.write("}\n\n")

    f.write("/* 2. Motif Iris Anchor Wipe */\n")
    f.write(".cinema-iris-wipe {\n")
    f.write("  transition: clip-path 0.9s var(--ease-silky-out);\n")
    f.write("}\n\n")

    f.write("/* 3. Chrome Serif 3D Lockup */\n")
    f.write(".cinema-chrome-lockup {\n")
    f.write("  font-style: italic;\n")
    f.write("  letter-spacing: -0.02em;\n")
    f.write("}\n")
    f.write(".cinema-chrome-lockup .impact {\n")
    f.write("  font-style: normal;\n")
    f.write("  font-weight: 900;\n")
    f.write("  background: linear-gradient(135deg, #FFFFFF 0%, var(--accentPrimary, #D4AF37) 50%, #FFFFFF 100%);\n")
    f.write("  -webkit-background-clip: text;\n")
    f.write("  -webkit-text-fill-color: transparent;\n")
    f.write("  text-shadow: 0 1px 0 #FFF, 0 2px 0 rgba(0,0,0,0.5);\n")
    f.write("}\n\n")

    f.write("/* 4. Cutout Depth Stage */\n")
    f.write(".cinema-cutout-stage {\n")
    f.write("  position: relative;\n")
    f.write("  perspective: 1200px;\n")
    f.write("}\n")
    f.write(".cinema-cutout-stage .cutout-subject {\n")
    f.write("  filter: drop-shadow(0 30px 45px rgba(0,0,0,0.8));\n")
    f.write("}\n\n")

    f.write("/* 6. Smear Frame Echo */\n")
    f.write(".cinema-smear-echo {\n")
    f.write("  will-change: transform, opacity;\n")
    f.write("}\n\n")

    f.write("/* 7. Posterize Cel Boil */\n")
    f.write(".cinema-cel-boil {\n")
    f.write("  animation: cel-step-boil 0.4s steps(5) infinite;\n")
    f.write("}\n\n")

    f.write("/* 8. Squash & Stretch Pop */\n")
    f.write(".cinema-squash-stretch {\n")
    f.write("  transform-origin: center bottom;\n")
    f.write("  transition: transform 0.3s var(--ease-tactile-pop);\n")
    f.write("}\n\n")

    f.write("/* 9. Optical Anamorphic Flare */\n")
    f.write(".cinema-anamorphic-flare {\n")
    f.write("  mix-blend-mode: screen;\n")
    f.write("  filter: blur(2px);\n")
    f.write("}\n\n")

    f.write("/* 10. Cinema Aperture Rack Focus */\n")
    f.write(".cinema-rack-focus {\n")
    f.write("  transition: filter 0.6s var(--ease-silky-out);\n")
    f.write("}\n\n")

    f.write("/* 11. Isometric 2.5D Stack */\n")
    f.write(".cinema-isometric-25d {\n")
    f.write("  transform: rotateX(14deg) rotateY(-16deg) rotateZ(3deg);\n")
    f.write("  transform-style: preserve-3d;\n")
    f.write("}\n\n")

    f.write("/* 13. Audio Reactive Pulse */\n")
    f.write(".cinema-audio-pulse {\n")
    f.write("  transition: transform 0.05s ease-out;\n")
    f.write("}\n\n")

    f.write("/* 14. Cinematic Flow & B-Roll Relight Harmonizer */\n")
    f.write(".cinema-relight-overlay {\n")
    f.write("  position: relative;\n")
    f.write("  overflow: hidden;\n")
    f.write("}\n")
    f.write(".cinema-relight-overlay.flow-plate {\n")
    f.write("  transform: scale(1.09);\n")
    f.write("  transform-origin: 50% 25%; /* Eliminates bottom 140px watermark cleanly */\n")
    f.write("}\n\n")

    f.write("/* 16. Tilted Macro DOF Stage */\n")
    f.write(".cinema-tilted-macro-dof {\n")
    f.write("  perspective: 1300px;\n")
    f.write("  perspective-origin: 50% 50%;\n")
    f.write("  transform-style: preserve-3d;\n")
    f.write("  will-change: transform;\n")
    f.write("}\n\n")

    f.write("/* 17. Motivated Camera Drift */\n")
    f.write(".cinema-motivated-drift {\n")
    f.write("  will-change: transform;\n")
    f.write("  transition: transform 3.0s linear;\n")
    f.write("}\n\n")

    f.write("/* 18. Autonomous UI Action */\n")
    f.write(".cinema-autonomous-ui {\n")
    f.write("  position: relative;\n")
    f.write("  font-family: var(--font-mono, monospace);\n")
    f.write("}\n")
    f.write(".cinema-autonomous-ui .caret-pulse {\n")
    f.write("  animation: caret-blink 0.4s steps(2) infinite;\n")
    f.write("}\n\n")

    f.write("/* 19. Dense Product Evidence Card */\n")
    f.write(".cinema-dense-evidence {\n")
    f.write("  display: flex;\n")
    f.write("  flex-direction: column;\n")
    f.write("  border-radius: 14px;\n")
    f.write("  overflow: hidden;\n")
    f.write("  box-shadow: 0 22px 48px rgba(0,0,0,0.5);\n")
    f.write("}\n\n")

    f.write("/* 20. Optical Shutter Blur */\n")
    f.write(".cinema-optical-shutter {\n")
    f.write("  will-change: filter, transform;\n")
    f.write("}\n\n")

    f.write("/* 21. v6.6.1 Agency Cinema Slab Card (Multi-Layer Shadow + 1px Specular Rim + Overhead Spotlight) */\n")
    f.write(".cinema-card-slab {\n")
    f.write("  background: radial-gradient(ellipse 80% 48% at 50% 0%, rgba(255,255,255,0.11) 0%, transparent 72%), linear-gradient(180deg, rgba(22, 27, 38, 0.92) 0%, rgba(10, 13, 20, 0.96) 100%);\n")
    f.write("  backdrop-filter: blur(18px);\n")
    f.write("  -webkit-backdrop-filter: blur(18px);\n")
    f.write("  border: 1px solid rgba(255, 255, 255, 0.08);\n")
    f.write("  border-top: 1px solid rgba(255, 255, 255, 0.16);\n")
    f.write("  box-shadow: 0 4px 12px rgba(0,0,0,0.45), 0 32px 80px rgba(0,0,0,0.78);\n")
    f.write("  border-radius: 18px;\n")
    f.write("}\n\n")

    f.write("/* 22. v6.6.1 Dark-Beat Film Halation Foreground Layer */\n")
    f.write(".master-halation-overlay {\n")
    f.write("  position: absolute;\n")
    f.write("  inset: 0;\n")
    f.write("  background-image: var(--overlay-film-halation-screen);\n")
    f.write("  background-size: cover;\n")
    f.write("  background-position: center;\n")
    f.write("  mix-blend-mode: screen;\n")
    f.write("  opacity: 0.24;\n")
    f.write("  pointer-events: none;\n")
    f.write("}\n")

print(f"Saved Master Tokens CSS: {css_path}")
