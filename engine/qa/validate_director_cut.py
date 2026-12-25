#!/usr/bin/env python3
"""
NJ STUDIO OS v7.1 — PASS 1 DIRECTOR CUT PRE-FLIGHT VALIDATOR
Location: .\\engine\\qa\\validate_director_cut.py

Validates director_cut.json before Pass 2 code/render execution.
Usage:
  python engine\\qa\\validate_director_cut.py <director_cut.json> [--words words.json]
  python engine\\qa\\validate_director_cut.py --self-test
"""

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


FORBIDDEN_WIDGET_PATTERNS = [
    re.compile(r"\b\d{2}\s*//"),
    re.compile(r"\bstat_card\b", re.IGNORECASE),
    re.compile(r"\binfo_box\b", re.IGNORECASE),
    re.compile(r"\bhud_pill\b", re.IGNORECASE),
]

HEADER_CHROME_PATTERNS = [
    re.compile(r"\bEditorialTopBar\b"),
    re.compile(r"(?<!https:)(?<!http:)//"),
    re.compile(r"#00[1-4]\b"),
]


def _scan_header_chrome(obj: Any, path: str = "root") -> List[str]:
    hits: List[str] = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            hits.extend(_scan_header_chrome(v, f"{path}.{k}"))
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            hits.extend(_scan_header_chrome(item, f"{path}[{idx}]"))
    elif isinstance(obj, str):
        for pat in HEADER_CHROME_PATTERNS:
            if pat.search(obj):
                hits.append(f"{path}: matched banned header chrome '{pat.pattern}' in '{obj[:60]}'")
    return hits


def _scan_forbidden_widgets(obj: Any, path: str = "root") -> List[str]:
    hits: List[str] = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            hits.extend(_scan_forbidden_widgets(v, f"{path}.{k}"))
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            hits.extend(_scan_forbidden_widgets(item, f"{path}[{idx}]"))
    elif isinstance(obj, str):
        for pat in FORBIDDEN_WIDGET_PATTERNS:
            if pat.search(obj):
                hits.append(f"{path}: matched forbidden pattern '{pat.pattern}' in '{obj[:60]}'")
    return hits


def validate_director_cut(
    data: Dict[str, Any],
    words_data: Optional[Any] = None,
) -> Tuple[bool, List[Tuple[str, str]]]:
    """
    Validates a director_cut dict. Returns (passed, [(code, message), ...]).
    """
    errors: List[Tuple[str, str]] = []

    for top_key in ("project_meta", "global_grade", "pacing_arc", "shots"):
        if top_key not in data:
            errors.append(("SCHEMA_MISSING_KEY", f"Missing required top-level key: '{top_key}'"))

    shots = data.get("shots", [])
    if not isinstance(shots, list) or len(shots) == 0:
        errors.append(("SCHEMA_EMPTY_SHOTS", "'shots' must be a non-empty list."))
        return False, errors

    # 0. WEAK_SCROLL_STOP_HOOK — Must be checked before the per-shot loop
    if shots:
        s0 = shots[0]
        # Rule 1: Shot 1 duration must be <= 1.5s (mid-action start)
        s0_dur = float(s0.get("duration_s", 0))
        if s0_dur > 1.5:
            errors.append((
                "WEAK_SCROLL_STOP_HOOK",
                f"shots[0] duration_s={s0_dur} > 1.5s — Shot 1 must start mid-action (<= 1.5s).",
            ))
        # Rule 2: hero_text must exist and in_s <= 0.1
        hero0 = s0.get("hero_text")
        if not isinstance(hero0, dict) or hero0 is None:
            errors.append((
                "WEAK_SCROLL_STOP_HOOK",
                "shots[0].hero_text is missing — hook text must be visible at in_s <= 0.10s.",
            ))
        else:
            in_s0 = float(hero0.get("in_s", 999))
            if in_s0 > 0.1:
                errors.append((
                    "WEAK_SCROLL_STOP_HOOK",
                    f"shots[0].hero_text.in_s={in_s0} > 0.10s — hook text must appear at or before frame 0.10s.",
                ))
        # Rule 3: >= 2 shots must start before 3.0s
        shots_before_3s = [sh for sh in shots if float(sh.get("start_s", 999)) < 3.0]
        if len(shots_before_3s) < 2:
            errors.append((
                "WEAK_SCROLL_STOP_HOOK",
                f"Only {len(shots_before_3s)} shot(s) start before 3.0s — need >= 2 hard cuts in first 3s.",
            ))
        # Rule 4: shot[0] must have active motion/speed-ramp OR a 0.00–0.15s SFX transient
        cam0 = s0.get("camera_motion") or {}
        spd0 = s0.get("speed_curve") or {}
        has_motion = (
            bool(spd0.get("active"))
            or float(cam0.get("scale_delta", 0)) >= 0.06
            or float(cam0.get("pan_delta_norm", 0)) >= 0.06
        )
        has_transient = any(
            float(cue.get("offset_from_cut_s", 999)) <= 0.15
            for cue in (s0.get("sfx_cues") or [])
        )
        if not has_motion and not has_transient:
            errors.append((
                "WEAK_SCROLL_STOP_HOOK",
                "shots[0] lacks active motion/speed-ramp AND lacks a 0.00–0.15s SFX audio transient.",
            ))

    # 1. WIDGET_SLOP_VIOLATION & HEADER_CHROME_VIOLATION (v9.0 Clean-Frame Lock)
    widget_hits = _scan_forbidden_widgets(data)
    for wh in widget_hits:
        errors.append(("WIDGET_SLOP_VIOLATION", wh))
    chrome_hits = _scan_header_chrome(data)
    for ch in chrome_hits:
        errors.append(("HEADER_CHROME_VIOLATION", ch))

    has_vacuum = False
    has_jcut_sfx = False
    has_polarity_flip = False
    max_end_s = 0.0
    flat_stretch_s = 0.0
    monotony_run_s = 0.0
    split_run_s = 0.0
    rigid_layout_flagged = False
    prev_shot_type: Optional[str] = None

    for idx, shot in enumerate(shots):
        sid = shot.get("shot_id", f"shot_{idx}")
        start_s = float(shot.get("start_s", 0.0))
        end_s = float(shot.get("end_s", 0.0))
        dur_s = float(shot.get("duration_s", max(0.0, end_s - start_s)))
        max_end_s = max(max_end_s, end_s)

        # 2. STATIC_SHOT_VIOLATION
        cam = shot.get("camera_motion") or {}
        spd = shot.get("speed_curve") or {}
        scale_delta = float(cam.get("scale_delta", 0.0))
        pan_delta = float(cam.get("pan_delta_norm", 0.0))
        speed_active = bool(spd.get("active", False))
        has_motion = speed_active or scale_delta >= 0.06 or pan_delta >= 0.06
        if dur_s > 2.2 and not has_motion:
            errors.append((
                "STATIC_SHOT_VIOLATION",
                f"Shot '{sid}' duration_s={dur_s:.2f}s > 2.2s without active speed_curve or scale/pan delta >= 0.06.",
            ))

        # Track flat stretches for FLAT_STRETCH_VIOLATION (> 25% of total runtime)
        shot_type = str(shot.get("shot_type", ""))
        trans_in = str(shot.get("transition_in", ""))
        has_prop = bool(shot.get("prop_events"))
        is_flip = bool(
            shot.get("polarity_flip")
            or shot.get("mode_flip")
            or any(k in trans_in.lower() for k in ("polarity", "flip"))
            or any(k in str(shot.get("beat", "")).lower() for k in ("polarity_flip", "mode_flip"))
        )
        if is_flip:
            has_polarity_flip = True

        has_hero = isinstance(shot.get("hero_text"), dict) and bool(shot["hero_text"].get("text"))
        is_monotone_shot = (
            (not has_motion)
            or (
                idx > 0
                and shot_type == prev_shot_type
                and not has_hero
                and not has_prop
                and not is_flip
            )
        )
        if not has_motion:
            flat_stretch_s += dur_s
            monotony_run_s = 0.0
        elif is_monotone_shot:
            monotony_run_s += dur_s
            if monotony_run_s > 2.2:
                flat_stretch_s += dur_s
        else:
            monotony_run_s = 0.0
        prev_shot_type = shot_type

        # 2b. RIGID_LAYOUT_VIOLATION (v8.1: > 12.0s continuous split_stage without fullscreen switch)
        layout_mode = str(shot.get("layout_mode", "")).lower()
        if layout_mode == "split_stage" or shot_type == "split_card_bottom_cam":
            split_run_s += dur_s
            if split_run_s > 12.0 and not rigid_layout_flagged:
                errors.append((
                    "RIGID_LAYOUT_VIOLATION",
                    f"Talking-head layout stays in split_stage continuously for {split_run_s:.2f}s (> 12.0s max) — switch to fullscreen_speaker, fullscreen_3d_ui, or fullscreen_polarity_flip.",
                ))
                rigid_layout_flagged = True
        elif layout_mode in ("fullscreen_speaker", "fullscreen_3d_ui", "fullscreen_polarity_flip") or is_flip:
            split_run_s = 0.0

        # 3. TEXT_CLUTTER_VIOLATION + EM_DASH_VIOLATION + SAFE_ZONE_VIOLATION
        hero = shot.get("hero_text")
        if isinstance(hero, dict):
            txt = str(hero.get("text", "")).strip()
            words = [w for w in txt.split() if w]
            if len(words) > 4:
                errors.append((
                    "TEXT_CLUTTER_VIOLATION",
                    f"Shot '{sid}' hero_text has {len(words)} words (> 4 max): '{txt}'",
                ))
            # Zero Em-Dash / En-Dash Law
            if "\u2014" in txt or "\u2013" in txt:
                errors.append((
                    "EM_DASH_VIOLATION",
                    f"Shot '{sid}' hero_text contains a banned em-dash (—) or en-dash (–): '{txt}'. Use a comma, period, or space instead.",
                ))
            # v8.1 Cross-Platform Safe-Zone Lock (180..1640px)
            y_val = hero.get("y_px", hero.get("position_y"))
            if y_val is not None:
                yv = float(y_val)
                if yv < 180.0 or yv > 1640.0:
                    errors.append((
                        "SAFE_ZONE_VIOLATION",
                        f"Shot '{sid}' hero_text y={yv:.0f}px falls outside cross-platform safe zone (180..1640px).",
                    ))

        # 4. Contrast climax check
        if float(shot.get("pre_drop_vacuum_s", 0.0)) >= 0.12:
            has_vacuum = True

        # 5. J-cut SFX check
        for cue in shot.get("sfx_cues", []) or []:
            if float(cue.get("offset_from_cut_s", 0.0)) < 0.0:
                has_jcut_sfx = True

    if not has_vacuum:
        errors.append((
            "MISSING_CONTRAST_CLIMAX",
            "Zero shots define pre_drop_vacuum_s >= 0.12 before the climax hit.",
        ))

    if not has_jcut_sfx:
        errors.append((
            "FLAT_SOUND_DESIGN",
            "Zero J-cut SFX cues found with offset_from_cut_s < 0.",
        ))

    # 5b. FLAT_STRETCH_VIOLATION (v8.0: > 25% of runtime flat/monotone)
    meta = data.get("project_meta") or {}
    total_dur = max(max_end_s, float(meta.get("total_duration_s", 0.0)), 0.1)
    flat_pct = (flat_stretch_s / total_dur) * 100.0
    if flat_pct > 25.0:
        errors.append((
            "FLAT_STRETCH_VIOLATION",
            f"flat_stretch_pct={flat_pct:.1f}% exceeds 25.0% ceiling ({flat_stretch_s:.2f}s / {total_dur:.2f}s) — add motion, prop_events, or shot variety.",
        ))

    # 5c. MISSING_POLARITY_FLIP (v8.0: motion-graphics explainers require a mid-video surface flip)
    engine_name = str(meta.get("engine", "")).lower()
    style_pack_name = str(meta.get("style_pack", "")).lower()
    ep_id_name = str(meta.get("episode_id", "")).lower()
    is_mg_explainer = (
        bool(meta.get("requires_polarity_flip"))
        or (engine_name == "hyperframes" and (len(shots) >= 4 or total_dur >= 12.0))
        or any(k in f"{style_pack_name} {ep_id_name}" for k in ("explainer", "newsprint", "acidlime", "editorial"))
    )
    if is_mg_explainer and not has_polarity_flip:
        errors.append((
            "MISSING_POLARITY_FLIP",
            "Motion-graphics explainer has zero shots with polarity_flip=true (mid-video attention reset required around ~45% runtime).",
        ))

    # 6. AUDIO_DRIFT_VIOLATION
    if words_data is not None:
        w_list = words_data if isinstance(words_data, list) else words_data.get("words", [])
        if w_list:
            audio_end_s = max(float(w.get("end", w.get("e", 0.0))) for w in w_list)
            drift = abs(max_end_s - audio_end_s)
            if drift > 0.35:
                errors.append((
                    "AUDIO_DRIFT_VIOLATION",
                    f"Timeline max_end_s={max_end_s:.2f}s drifts {drift:.2f}s (> 0.35s) from audio end {audio_end_s:.2f}s.",
                ))

    return len(errors) == 0, errors


def _build_valid_fixture() -> Dict[str, Any]:
    return {
        "project_meta": {
            "episode_id": "SELFTEST_001",
            "channel": "@ZeroDayLoreHQ",
            "engine": "hyperframes",
            "fps": 60,
            "aspect": "9:16",
            "total_duration_s": 5.6,
            "style_pack": "BlueprintTechnicalCAD",
        },
        "global_grade": {
            "lut_or_palette": "BlueprintTechnicalCAD",
            "grain_opacity": 0.12,
            "contrast_target": "WCAG >= 4.5:1",
        },
        "pacing_arc": {
            "hook_end_s": 1.8,
            "climax_start_s": 3.6,
            "avg_shot_s": 1.87,
        },
        "shots": [
            {
                "shot_id": "S01",
                "beat": "hook",
                "start_s": 0.0,
                "end_s": 1.4,
                "duration_s": 1.4,
                "trigger_word": "Three",
                "source_clip": "clip_01.mp4",
                "clip_in_s": 0.0,
                "clip_out_s": 1.4,
                "shot_type": "wide_establish",
                "crop_anchor": {"x": 0.45, "y": 0.35, "scale": 1.18},
                "camera_motion": {"type": "push_in", "scale_delta": 0.08, "pan_delta_norm": 0.02},
                "speed_curve": {"active": True, "start_rate": 2.0, "end_rate": 0.9},
                "transition_in": "hard_cut",
                "hero_text": {"text": "THREE SECONDS", "in_s": 0.05, "hold_s": 1.3, "position_y": 320},
                "sfx_cues": [{"stem": "whip_whoosh_01", "offset_from_cut_s": -0.15, "gain_db": -8}],
                "pre_drop_vacuum_s": 0.0,
                "mute_test_intent": "Hook lands crisp 2-word punch on clean top canvas.",
            },
            {
                "shot_id": "S02",
                "beat": "buildup",
                "start_s": 1.4,
                "end_s": 3.2,
                "duration_s": 1.8,
                "trigger_word": "failed",
                "source_clip": "clip_02.mp4",
                "clip_in_s": 1.0,
                "clip_out_s": 2.8,
                "shot_type": "tight_punch_in",
                "crop_anchor": {"x": 0.55, "y": 0.30, "scale": 1.24},
                "camera_motion": {"type": "pan_left", "scale_delta": 0.06, "pan_delta_norm": 0.07},
                "speed_curve": {"active": False, "start_rate": 1.0, "end_rate": 1.0},
                "transition_in": "whip_pan",
                "hero_text": None,
                "sfx_cues": [{"stem": "reverse_suck_01", "offset_from_cut_s": -0.15, "gain_db": -9}],
                "pre_drop_vacuum_s": 0.15,
                "mute_test_intent": "Tight punch-in leads into 0.15s pre-drop vacuum.",
            },
            {
                "shot_id": "S03",
                "beat": "climax",
                "start_s": 3.6,
                "end_s": 5.6,
                "duration_s": 2.0,
                "trigger_word": "zero",
                "source_clip": "clip_03.mp4",
                "clip_in_s": 0.5,
                "clip_out_s": 2.5,
                "shot_type": "hero_slowmo_hold",
                "crop_anchor": {"x": 0.5, "y": 0.4, "scale": 1.15},
                "camera_motion": {"type": "slow_drift", "scale_delta": 0.07, "pan_delta_norm": 0.01},
                "speed_curve": {"active": True, "start_rate": 1.8, "end_rate": 0.85},
                "transition_in": "impact_slam",
                "hero_text": {"text": "ZERO TRACE", "hold_s": 1.8, "position_y": 320},
                "sfx_cues": [{"stem": "sub_boom_01", "offset_from_cut_s": 0.0, "gain_db": -6}],
                "pre_drop_vacuum_s": 0.0,
                "mute_test_intent": "Climax detonates after vacuum with 2-word kinetic hit.",
            },
        ],
    }


def run_self_test() -> int:
    print("=== validate_director_cut.py --self-test ===")
    valid = _build_valid_fixture()
    ok, errs = validate_director_cut(valid, words_data=[{"word": "zero", "start": 5.0, "end": 5.5}])
    if not ok:
        print(f"  [FAIL] Valid fixture unexpectedly failed: {errs}")
        return 1
    print("  [PASS] Valid synthetic fixture passed all checks.")

    # Intentional violations: static shot (>2.2s, no speed/motion), >4-word clutter, missing vacuum, widget slop
    broken = _build_valid_fixture()
    broken["shots"][0]["duration_s"] = 3.1
    broken["shots"][0]["speed_curve"]["active"] = False
    broken["shots"][0]["camera_motion"]["scale_delta"] = 0.01
    broken["shots"][0]["camera_motion"]["pan_delta_norm"] = 0.01
    broken["shots"][0]["hero_text"]["text"] = "THIS HEADLINE HAS WAY TOO MANY WORDS"
    broken["shots"][1]["pre_drop_vacuum_s"] = 0.0
    broken["shots"][2]["beat"] = "01 // stat_card"

    ok2, errs2 = validate_director_cut(broken)
    codes = {c for c, _ in errs2}
    expected = {"STATIC_SHOT_VIOLATION", "TEXT_CLUTTER_VIOLATION", "MISSING_CONTRAST_CLIMAX", "WIDGET_SLOP_VIOLATION", "WEAK_SCROLL_STOP_HOOK"}
    missing = expected - codes
    if ok2 or missing:
        print(f"  [FAIL] Broken fixture did not trigger expected codes. Got={codes}, Missing={missing}")
        return 1
    print(f"  [PASS] Broken fixture caught all expected violations: {sorted(codes)}")

    # Em-dash violation fixture
    em_broken = _build_valid_fixture()
    em_broken["shots"][0]["hero_text"]["text"] = "BEAT \u2014 THIS NOW"  # em-dash in hero_text

    ok_em, errs_em = validate_director_cut(em_broken)
    codes_em = {c for c, _ in errs_em}
    if "EM_DASH_VIOLATION" not in codes_em:
        print(f"  [FAIL] Em-dash fixture did NOT trigger EM_DASH_VIOLATION. Got={codes_em}")
        return 1
    print(f"  [PASS] Em-dash fixture correctly triggered EM_DASH_VIOLATION.")

    # En-dash violation fixture
    en_broken = _build_valid_fixture()
    en_broken["shots"][2]["hero_text"]["text"] = "ZERO \u2013 TRACE"  # en-dash in hero_text

    ok_en, errs_en = validate_director_cut(en_broken)
    codes_en = {c for c, _ in errs_en}
    if "EM_DASH_VIOLATION" not in codes_en:
        print(f"  [FAIL] En-dash fixture did NOT trigger EM_DASH_VIOLATION. Got={codes_en}")
        return 1
    print(f"  [PASS] En-dash fixture correctly triggered EM_DASH_VIOLATION.")

    # Hook-specific violation fixture — slow 2.5s opening shot, no motion, no transient, no hero_text
    hook_broken = _build_valid_fixture()
    hook_broken["shots"][0]["duration_s"] = 2.5
    hook_broken["shots"][0]["speed_curve"]["active"] = False
    hook_broken["shots"][0]["camera_motion"]["scale_delta"] = 0.01
    hook_broken["shots"][0]["camera_motion"]["pan_delta_norm"] = 0.01
    hook_broken["shots"][0]["sfx_cues"] = []   # strip transient
    hook_broken["shots"][0]["hero_text"] = None  # strip hook text

    ok3, errs3 = validate_director_cut(hook_broken)
    codes3 = {c for c, _ in errs3}
    if "WEAK_SCROLL_STOP_HOOK" not in codes3:
        print(f"  [FAIL] Hook-broken fixture did NOT trigger WEAK_SCROLL_STOP_HOOK. Got={codes3}")
        return 1
    print(f"  [PASS] Hook-broken fixture correctly triggered WEAK_SCROLL_STOP_HOOK: {sorted(codes3)}")

    # Hook-compliant fixture — duration_s=1.4, in_s=0.05, motion active (from _build_valid_fixture)
    hook_ok = _build_valid_fixture()
    ok4, errs4 = validate_director_cut(hook_ok, words_data=[{"word": "zero", "start": 5.0, "end": 5.5}])
    if not ok4:
        print(f"  [FAIL] Hook-compliant fixture unexpectedly failed: {errs4}")
        return 1
    print(f"  [PASS] Hook-compliant fixture (duration_s=1.4, hero_text.in_s=0.05) passed all checks.")

    # v8.0 FLAT_STRETCH_VIOLATION + MISSING_POLARITY_FLIP fixture
    v8_broken = _build_valid_fixture()
    v8_broken["project_meta"]["total_duration_s"] = 14.0
    v8_broken["shots"][2]["end_s"] = 14.0
    v8_broken["shots"][2]["duration_s"] = 10.4
    v8_broken["shots"][2]["speed_curve"]["active"] = False
    v8_broken["shots"][2]["camera_motion"]["scale_delta"] = 0.01
    v8_broken["shots"][2]["camera_motion"]["pan_delta_norm"] = 0.01
    ok_v8, errs_v8 = validate_director_cut(v8_broken)
    codes_v8 = {c for c, _ in errs_v8}
    if "FLAT_STRETCH_VIOLATION" not in codes_v8 or "MISSING_POLARITY_FLIP" not in codes_v8:
        print(f"  [FAIL] v8.0 fixture missing FLAT_STRETCH_VIOLATION or MISSING_POLARITY_FLIP. Got={codes_v8}")
        return 1
    print(f"  [PASS] v8.0 fixture correctly triggered FLAT_STRETCH_VIOLATION & MISSING_POLARITY_FLIP.")

    # v8.1 RIGID_LAYOUT_VIOLATION + SAFE_ZONE_VIOLATION fixture
    v81_broken = _build_valid_fixture()
    v81_broken["shots"][0]["layout_mode"] = "split_stage"
    v81_broken["shots"][1]["layout_mode"] = "split_stage"
    v81_broken["shots"][2]["layout_mode"] = "split_stage"
    v81_broken["shots"][2]["end_s"] = 14.5
    v81_broken["shots"][2]["duration_s"] = 10.9
    v81_broken["shots"][0]["hero_text"]["y_px"] = 120
    v81_broken["shots"][2]["hero_text"]["y_px"] = 1720
    ok_v81, errs_v81 = validate_director_cut(v81_broken)
    codes_v81 = {c for c, _ in errs_v81}
    if "RIGID_LAYOUT_VIOLATION" not in codes_v81 or "SAFE_ZONE_VIOLATION" not in codes_v81:
        print(f"  [FAIL] v8.1 fixture missing RIGID_LAYOUT_VIOLATION or SAFE_ZONE_VIOLATION. Got={codes_v81}")
        return 1
    print(f"  [PASS] v8.1 fixture correctly triggered RIGID_LAYOUT_VIOLATION & SAFE_ZONE_VIOLATION.")

    print("=== SELF-TEST PASS ===")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="NJ Studio OS v7.1 Director Cut Validator")
    parser.add_argument("director_cut", nargs="?", help="Path to director_cut.json")
    parser.add_argument("--words", default=None, help="Optional path to words.json for audio drift check")
    parser.add_argument("--self-test", action="store_true", help="Run in-memory self-tests")
    args = parser.parse_args()

    if args.self_test:
        return run_self_test()

    if not args.director_cut:
        parser.error("Provide <director_cut.json> or --self-test")

    cut_path = Path(args.director_cut)
    if not cut_path.exists():
        print(f"[FAIL] File not found: {cut_path}")
        return 1

    with open(cut_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    words_data = None
    if args.words:
        w_path = Path(args.words)
        if not w_path.exists():
            print(f"[FAIL] words.json not found: {w_path}")
            return 1
        with open(w_path, "r", encoding="utf-8") as f:
            words_data = json.load(f)

    ok, errs = validate_director_cut(data, words_data=words_data)
    if ok:
        print(f"[PASS] {cut_path.name} passed all NJ Studio OS v7.1 director_cut checks.")
        return 0

    print(f"[FAIL] {cut_path.name} failed {len(errs)} check(s):")
    for code, msg in errs:
        print(f"  [{code}] {msg}")
    return 2


if __name__ == "__main__":
    sys.exit(main())
