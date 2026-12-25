"""
NJ Studio OS v10.2 - Intelligent Auto Storyboarder
Accepts a raw script + beat timestamps (JSON) + channel profile and auto-assigns
non-repeating camera presets, ViralMotion2026 hooks, master_asset_catalog.json picks,
and director_foley.py SFX events.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any, Dict, List

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
MASTER_CATALOG_PATH = WORKSPACE_ROOT / "assets" / "master_asset_catalog.json"

CHANNEL_PRESETS: Dict[str, List[str]] = {
    "director_launch": [
        "hero_portal_pullout",
        "macro_dutch_left",
        "split_compare_orbit",
        "macro_dutch_right",
        "whip_pan_left",
        "hero_portal_dive",
    ],
    "faceless_story": [
        "hero_portal_pullout",
        "overhead_topdown_drift",
        "whip_pan_right",
        "low_angle_power_push",
        "macro_dutch_left",
    ],
    "rulebreak_sim": [
        "low_angle_power_push",
        "impact_slam_shake",
        "whip_pan_left",
        "split_compare_orbit",
        "hero_portal_dive",
    ],
    "zeroday_lore": [
        "overhead_topdown_drift",
        "macro_dutch_left",
        "impact_slam_shake",
        "whip_pan_right",
        "hero_portal_dive",
    ],
    "list_loot": [
        "impact_slam_shake",
        "whip_pan_left",
        "low_angle_power_push",
        "whip_pan_right",
        "split_compare_orbit",
    ],
    "ugc_demo": [
        "overhead_topdown_drift",
        "macro_dutch_right",
        "split_compare_orbit",
        "macro_dutch_left",
    ],
}

VIRAL_HOOKS_BY_CHANNEL: Dict[str, List[str]] = {
    "director_launch": ["BentoGridExpandShowcase", "ElasticPushTypography", "BWToColorFlood"],
    "faceless_story": ["MatchCutHeadlineFlash", "ElasticPushTypography", "TactileStopMotionWrapper"],
    "rulebreak_sim": ["IrisRingTunnelTransition", "Concrete3DShadowSlide", "LoadingCounterHook"],
    "zeroday_lore": ["MatchCutHeadlineFlash", "BWToColorFlood", "LoadingCounterHook"],
    "list_loot": ["LoadingCounterHook", "Concrete3DShadowSlide", "ElasticPushTypography"],
    "ugc_demo": ["ElasticPushTypography", "BentoGridExpandShowcase"],
}

SFX_BY_HOOK: Dict[str, str] = {
    "MatchCutHeadlineFlash": "match_cut_shutter",
    "ElasticPushTypography": "ios_pop",
    "BentoGridExpandShowcase": "cursor_click",
    "TactileStopMotionWrapper": "keystroke_burst",
    "IrisRingTunnelTransition": "portal_whoosh",
    "BWToColorFlood": "color_flood_swell",
    "Concrete3DShadowSlide": "portal_whoosh",
    "LoadingCounterHook": "checkbox_tick",
}


def build_storyboard(beats: List[Dict[str, Any]], channel: str, fps: int = 60) -> Dict[str, Any]:
    if channel not in CHANNEL_PRESETS:
        raise ValueError(f"Unsupported channel profile: {channel}")

    catalog: Dict[str, Any] = {}
    if MASTER_CATALOG_PATH.exists():
        catalog = json.loads(MASTER_CATALOG_PATH.read_text(encoding="utf-8"))

    plates = catalog.get("plates_manifest", [])
    cam_pool = CHANNEL_PRESETS[channel]
    hook_pool = VIRAL_HOOKS_BY_CHANNEL[channel]

    scenes: List[Dict[str, Any]] = []
    foley_events: List[Dict[str, Any]] = []
    last_cam = None

    for idx, beat in enumerate(beats):
        start_s = float(beat.get("start", idx * 2.5))
        end_s = float(beat.get("end", start_s + 2.5))
        cam = cam_pool[idx % len(cam_pool)]
        if cam == last_cam and len(cam_pool) > 1:
            cam = cam_pool[(idx + 1) % len(cam_pool)]
        last_cam = cam

        hook = hook_pool[idx % len(hook_pool)]
        plate = plates[idx % len(plates)]["file"] if plates else "plates/director_apple_silk_cobalt_16x9.png"
        sfx_event = SFX_BY_HOOK.get(hook, "ios_pop")

        scenes.append({
            "index": idx,
            "startFrame": int(round(start_s * fps)),
            "durationInFrames": max(1, int(round((end_s - start_s) * fps))),
            "text": beat.get("text", ""),
            "cameraPreset": cam,
            "viralPrimitive": hook,
            "plate": plate,
            "sfxEvent": sfx_event,
        })
        foley_events.append({
            "time": round(start_s, 3),
            "event": sfx_event,
        })

    return {
        "version": "OS v10.2",
        "channel": channel,
        "fps": fps,
        "scenes": scenes,
        "foleyEvents": foley_events,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="NJ Studio OS v10.2 Auto Storyboarder")
    parser.add_argument("--input", required=True, type=Path, help="Input script+beats JSON")
    parser.add_argument("--out", required=True, type=Path, help="Output storyboard JSON")
    parser.add_argument(
        "--channel",
        default="director_launch",
        choices=sorted(CHANNEL_PRESETS.keys()),
    )
    parser.add_argument("--fps", type=int, default=60)
    args = parser.parse_args()

    raw = json.loads(args.input.read_text(encoding="utf-8"))
    beats = raw if isinstance(raw, list) else raw.get("beats", [])
    sb = build_storyboard(beats, channel=args.channel, fps=args.fps)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(sb, indent=2), encoding="utf-8")
    print(f"[auto_storyboard] Generated {len(sb['scenes'])} scenes -> {args.out}")


if __name__ == "__main__":
    main()
