#!/usr/bin/env python3
"""
NJ STUDIO OS v8.0 — TACTILE MICRO-FOLEY AUTO-SPOTTER
Location: .\\engine\\audio\\micro_foley_spotter.py

Reads director_cut.json (and optional prop_events[]) and maps dry, tactile micro-SFX
(click, pop, slide, snip, keystroke, stamp, whoosh, sub_drop) from engine/audio/sfx_manifest.json
onto exact +/-16ms landing frames with -0.15s J-cut offsets for risers and zero consecutive repeats.
Outputs micro_foley_cues.json ready for cinema_master.py.
"""

import argparse
import json
import sys
import tempfile
from collections import deque
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ENGINE_ROOT = Path(r".")
DEFAULT_MANIFEST = ENGINE_ROOT / "engine" / "audio" / "sfx_manifest.json"
V9_CINEMA_SFX_DIR = ENGINE_ROOT / "assets" / "sfx_v9_cinema"
UI_SFX_VAULT_INDEX = ENGINE_ROOT / "assets" / "audio" / "ui_sfx_vault_index.json"

BANNED_SFX_SUBSTRINGS = (
    "digital computer chirp with riser whoosh",
)

# Studio sound profiles. Consumes the clean UI SFX vault index
# (engine/audio/index_ui_sfx_vault.py) with all indexed Motionix & UI pools.
STUDIO_PROFILES: Dict[str, Dict[str, Any]] = {
    "saas_white_mode": {
        "index_path": str(UI_SFX_VAULT_INDEX),
        "cooldown_frames": 6,
        "pitch_jitter_pct": 3.0,
        "gain_jitter_db": 1.5,
        "banned_substrings": ["digital computer chirp with riser whoosh"],
        "pools": ["ui_clicks", "ui_pops", "ui_notifications", "ui_flips", "ui_shines", "camera_shutters", "data_collect", "gear_mechanical", "money_finance", "risers", "whooshes"],
    },
    "zeroday_lore": {
        "index_path": str(UI_SFX_VAULT_INDEX),
        "cooldown_frames": 6,
        "pitch_jitter_pct": 3.0,
        "gain_jitter_db": 1.5,
        "banned_substrings": ["digital computer chirp with riser whoosh"],
        "pools": ["ui_clicks", "ui_pops", "ui_notifications", "ui_flips", "ui_shines", "camera_shutters", "data_collect", "gear_mechanical", "money_finance", "risers", "whooshes"],
    },
    "list_loot": {
        "index_path": str(UI_SFX_VAULT_INDEX),
        "cooldown_frames": 6,
        "pitch_jitter_pct": 3.0,
        "gain_jitter_db": 1.5,
        "banned_substrings": ["digital computer chirp with riser whoosh"],
        "pools": ["ui_clicks", "ui_pops", "ui_notifications", "ui_flips", "ui_shines", "camera_shutters", "data_collect", "gear_mechanical", "money_finance", "risers", "whooshes"],
    },
    "level_99_brain": {
        "index_path": str(UI_SFX_VAULT_INDEX),
        "cooldown_frames": 6,
        "pitch_jitter_pct": 3.0,
        "gain_jitter_db": 1.5,
        "banned_substrings": ["digital computer chirp with riser whoosh"],
        "pools": ["ui_clicks", "ui_pops", "ui_notifications", "ui_flips", "ui_shines", "camera_shutters", "data_collect", "gear_mechanical", "money_finance", "risers", "whooshes"],
    },
}

# Maps 8 tactile v8.0/v9.6 micro-foley verbs to v9 cinema pools + manifest categories
VERB_ROUTING: Dict[str, Dict[str, Any]] = {
    "click": {
        "v9_categories": ["mechanical_clicks"],
        "manifest_categories": ["mouse_click", "toggle_snap"],
        "cinema_bucket": "mechanical_ui_tick",
        "gain_db": -12.5,
        "j_cut_s": 0.0,
    },
    "pop": {
        "v9_categories": ["mechanical_clicks", "tonal_swells"],
        "manifest_categories": ["toggle_snap", "hover_tick", "mouse_click"],
        "cinema_bucket": "mechanical_ui_tick",
        "gain_db": -12.0,
        "j_cut_s": 0.0,
    },
    "slide": {
        "v9_categories": ["tactile_paper", "marker_strokes"],
        "manifest_categories": ["paper_slide"],
        "cinema_bucket": "paper_flip_tear",
        "gain_db": -11.0,
        "j_cut_s": -0.05,
    },
    "snip": {
        "v9_categories": ["tactile_paper"],
        "manifest_categories": ["paper_rip", "shutter_click"],
        "cinema_bucket": "paper_flip_tear",
        "gain_db": -10.0,
        "j_cut_s": 0.0,
    },
    "keystroke": {
        "v9_categories": ["mechanical_clicks"],
        "manifest_categories": ["keystroke_thock", "mouse_click"],
        "cinema_bucket": "mechanical_ui_tick",
        "gain_db": -13.0,
        "j_cut_s": 0.0,
    },
    "stamp": {
        "v9_categories": ["sub_hits", "tactile_paper"],
        "manifest_categories": ["stamp_thud", "sub_boom"],
        "cinema_bucket": "sub_bass_riser",
        "gain_db": -10.0,
        "j_cut_s": 0.0,
    },
    "whoosh": {
        "v9_categories": ["air_whooshes", "tonal_swells"],
        "manifest_categories": ["whip_whoosh", "reverse_suck"],
        "cinema_bucket": "shutter_whip",
        "gain_db": -11.0,
        "j_cut_s": -0.15,
    },
    "sub_drop": {
        "v9_categories": ["sub_hits", "tonal_swells"],
        "manifest_categories": ["sub_boom", "reverse_suck"],
        "cinema_bucket": "sub_bass_riser",
        "gain_db": -9.0,
        "j_cut_s": 0.0,
    },
}

# Prefer crisp dry Foley stems over loud meme/vocal clips
AVOID_KEYWORDS = (
    "meme",
    "triple kill",
    "cartoon",
    "mgs alert",
    "reloading",
    "trickshot",
    "watch your jet",
    "hey what happened",
    "mario",
    "choir",
)

DRY_PREFER_KEYWORDS = (
    "click",
    "switch",
    "rollover",
    "paper",
    "shutter",
    "whoosh",
    "riser",
    "impact_synth",
    "sub_drop",
    "thud",
    "snap",
    "swipe",
    "pop",
)


def _score_stem(entry: Dict[str, Any]) -> Tuple[int, float, str]:
    """Ranks stems so clean dry tactile foley sorts first."""
    name = str(entry.get("name", "")).lower()
    path = str(entry.get("path", "")).lower()
    dur = float(entry.get("duration", 1.0))

    bad = any(kw in name or kw in path for kw in AVOID_KEYWORDS)
    good = any(kw in name for kw in DRY_PREFER_KEYWORDS)
    short_bonus = 0 if dur <= 1.4 else (1 if dur <= 3.0 else 2)
    rank = (2 if bad else (0 if good else 1), short_bonus, name)
    return rank


def load_manifest_pools(
    manifest_path: Path = DEFAULT_MANIFEST,
    profile: Optional[str] = None,
) -> Dict[str, List[Path]]:
    """Loads size-verified local SFX pools (v9 cinema pack + vault manifest), filtering banned stems."""
    pools: Dict[str, List[Path]] = {}

    if V9_CINEMA_SFX_DIR.exists():
        for cat_dir in sorted(V9_CINEMA_SFX_DIR.iterdir()):
            if cat_dir.is_dir():
                wavs = sorted(p.resolve() for p in cat_dir.glob("*.wav") if p.stat().st_size > 500)
                if wavs:
                    pools[f"v9_{cat_dir.name}"] = wavs

    if not manifest_path.exists():
        if profile:
            pools.update(load_ui_sfx_profile(profile))
        if pools:
            return pools
        raise FileNotFoundError(f"SFX manifest not found: {manifest_path}")

    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    cats = data.get("categories") or {}

    for cat_name, cat_obj in cats.items():
        entries = list(cat_obj.get("files") or [])
        entries.sort(key=_score_stem)
        valid_paths: List[Path] = []
        for e in entries:
            raw_p = str(e.get("path", "")).strip()
            if not raw_p:
                continue
            if any(b in raw_p.lower() for b in BANNED_SFX_SUBSTRINGS):
                continue
            p = Path(raw_p)
            if not p.is_absolute():
                p = ENGINE_ROOT / raw_p
            if p.exists() and p.stat().st_size > 500:
                valid_paths.append(p.resolve())
        pools[cat_name] = valid_paths

    if profile:
        pools.update(load_ui_sfx_profile(profile))

    return pools


def load_ui_sfx_profile(profile: str = "saas_white_mode") -> Dict[str, List[Path]]:
    """Loads a clean UI SFX pool set from ui_sfx_vault_index.json (e.g. saas_white_mode)."""
    cfg = STUDIO_PROFILES.get(profile)
    if not cfg:
        raise ValueError(f"Unknown studio profile: {profile}")
    index_path = Path(str(cfg["index_path"]))
    if not index_path.exists():
        raise FileNotFoundError(
            f"UI SFX vault index not found: {index_path}. Run engine/audio/index_ui_sfx_vault.py"
        )
    banned = tuple(str(b).lower() for b in (cfg.get("banned_substrings") or []))
    data = json.loads(index_path.read_text(encoding="utf-8"))
    raw_pools = data.get("pools") or {}
    pools: Dict[str, List[Path]] = {}
    for pool_name in cfg.get("pools") or raw_pools.keys():
        entries = list(raw_pools.get(pool_name) or [])
        valid: List[Path] = []
        for entry in entries:
            raw_p = str(entry.get("path", "")).strip()
            if not raw_p:
                continue
            if any(b in raw_p.lower() for b in banned):
                continue
            p = Path(raw_p)
            if not p.is_absolute():
                p = ENGINE_ROOT / raw_p
            if p.exists() and p.stat().st_size > 500:
                valid.append(p.resolve())
        if valid:
            pools[str(pool_name)] = valid
    return pools


def classify_cue_verb(label: str, idx: int = 0) -> str:
    """Maps a shot/prop/stem description to one of the 8 tactile micro-foley verbs."""
    txt = label.lower()
    if any(k in txt for k in ("snip", "scissor", "cut_strip", "tear", "rip")):
        return "snip"
    if any(k in txt for k in ("keystroke", "typing", "terminal", "type", "cli")):
        return "keystroke"
    if any(k in txt for k in ("stamp", "red_x", "calendar", "thud", "slam")):
        return "stamp"
    if any(k in txt for k in ("sub_drop", "sub_boom", "climax", "vacuum", "impact_drop", "braam")):
        return "sub_drop"
    if any(k in txt for k in ("whoosh", "whip", "riser", "polarity", "zoom", "transition")):
        return "whoosh"
    if any(k in txt for k in ("slide", "folder", "fan", "paper", "card", "reel")):
        return "slide"
    if any(k in txt for k in ("click", "cursor", "dm", "button", "vote")):
        return "click"
    if any(k in txt for k in ("pop", "spring", "curve", "tick", "dot", "badge", "reveal")):
        return "pop"
    cycle = ["pop", "click", "slide", "whoosh"]
    return cycle[idx % len(cycle)]


def _quantize_frame(time_s: float, fps: int) -> Tuple[int, float]:
    """Snaps time_s to nearest video frame (<= 8.33ms at 60fps, strictly within +/-16ms)."""
    frame_idx = max(0, int(round(max(0.0, time_s) * fps)))
    aligned_s = round(frame_idx / float(fps), 3)
    return frame_idx, aligned_s


def spot_micro_foley(
    director_cut: Dict[str, Any],
    prop_events: Optional[List[Dict[str, Any]]] = None,
    manifest_path: Path = DEFAULT_MANIFEST,
    fps: Optional[int] = None,
    min_spacing_s: float = 0.14,
    profile: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Generates frame-locked micro_foley_cues.json from director_cut.json + optional prop_events[].
    Pass profile="saas_white_mode" to source clean UI stems from ui_sfx_vault_index.json.
    """
    pools = load_manifest_pools(manifest_path, profile=profile)
    meta = director_cut.get("project_meta") or {}
    eff_fps = int(fps or meta.get("fps") or 60)
    total_dur_s = float(meta.get("total_duration_s") or 0.0)
    shots = director_cut.get("shots") or []
    if total_dur_s <= 0 and shots:
        total_dur_s = max(float(s.get("end_s", 0.0)) for s in shots)

    raw_events: List[Dict[str, Any]] = []

    # 1. Extract explicit sfx_cues & visual transition/prop triggers from shots
    for idx, shot in enumerate(shots):
        sid = str(shot.get("shot_id", f"S{idx+1:02d}"))
        start_s = float(shot.get("start_s", 0.0))
        trans = str(shot.get("transition_in", "hard_cut"))
        beat = str(shot.get("beat", ""))

        # Transition whoosh / J-cut riser (-0.15s) on dynamic transitions
        if idx > 0 and any(k in trans.lower() for k in ("whip", "pan", "zoom", "slide", "flip", "iris")):
            raw_events.append({
                "target_s": max(0.0, start_s - 0.15),
                "verb": "whoosh",
                "reason": f"{sid} {trans} j_cut_riser",
                "is_j_cut": True,
                "pan_direction": "L_TO_R" if idx % 2 == 0 else "R_TO_L",
            })

        # Explicit sfx_cues on the shot
        for cue in shot.get("sfx_cues") or []:
            stem_hint = str(cue.get("stem", ""))
            off_s = float(cue.get("offset_from_cut_s", 0.0))
            verb = classify_cue_verb(f"{stem_hint} {beat} {trans}", idx)
            raw_events.append({
                "target_s": max(0.0, start_s + off_s),
                "verb": verb,
                "reason": f"{sid} cue:{stem_hint}",
                "gain_override": cue.get("gain_db"),
                "is_j_cut": off_s < 0,
            })

        # Hero text / polarity flip / pre-drop vacuum landings
        if shot.get("polarity_flip"):
            raw_events.append({
                "target_s": start_s,
                "verb": "sub_drop" if float(shot.get("pre_drop_vacuum_s", 0.0)) >= 0.12 else "pop",
                "reason": f"{sid} polarity_flip",
            })
        elif shot.get("hero_text") and isinstance(shot.get("hero_text"), dict):
            in_off = float(shot["hero_text"].get("in_s", 0.0))
            raw_events.append({
                "target_s": start_s + in_off,
                "verb": "pop" if idx > 0 else "sub_drop",
                "reason": f"{sid} hero_text:{shot['hero_text'].get('text', '')}",
            })

        # Inline per-shot prop_events[]
        for pe in shot.get("prop_events") or []:
            t_ev = float(pe.get("time_s", start_s + float(pe.get("offset_s", 0.0))))
            verb = str(pe.get("verb") or classify_cue_verb(str(pe.get("action", pe.get("prop", ""))), idx))
            if verb not in VERB_ROUTING:
                verb = classify_cue_verb(verb, idx)
            raw_events.append({
                "target_s": max(0.0, t_ev),
                "verb": verb,
                "reason": f"{sid} prop:{pe.get('prop', pe.get('action', verb))}",
            })

    # 2. Top-level prop_events[] in director_cut.json or external prop_events.json
    merged_props = list(director_cut.get("prop_events") or []) + list(prop_events or [])
    for idx, pe in enumerate(merged_props):
        t_ev = float(pe.get("time_s", 0.0))
        verb = str(pe.get("verb") or classify_cue_verb(str(pe.get("action", pe.get("prop", ""))), idx))
        if verb not in VERB_ROUTING:
            verb = classify_cue_verb(verb, idx)
        j_off = VERB_ROUTING[verb]["j_cut_s"] if pe.get("apply_j_cut") else float(pe.get("offset_s", 0.0))
        raw_events.append({
            "target_s": max(0.0, t_ev + j_off),
            "verb": verb,
            "reason": f"prop_event:{pe.get('prop', pe.get('action', verb))}",
        })

    # Sort chronologically and enforce tight frame alignment + zero consecutive repeats
    raw_events.sort(key=lambda e: e["target_s"])

    cues: List[Dict[str, Any]] = []
    cursors: Dict[str, int] = {k: 0 for k in pools}
    used_ever: set[str] = set()
    recent_cooldown: deque[str] = deque(maxlen=6)
    last_placed_s = -99.0

    for ev in raw_events:
        t_raw = max(0.0, float(ev["target_s"]))
        if total_dur_s > 0 and t_raw > total_dur_s - 0.05:
            continue
        if t_raw - last_placed_s < min_spacing_s:
            continue

        verb = ev["verb"] if ev["verb"] in VERB_ROUTING else "pop"
        route = VERB_ROUTING[verb]
        frame_idx, aligned_s = _quantize_frame(t_raw, eff_fps)

        # Pick stem: prefer v9_cinema pools, then vault, enforcing cooldown >= 6 cues
        search_cats = [f"v9_{c}" for c in route.get("v9_categories", [])] + list(
            route["manifest_categories"]
        )
        chosen: Optional[Path] = None
        for cat in search_cats:
            pool = pools.get(cat) or []
            if not pool:
                continue
            start_i = cursors.get(cat, 0)
            # Pass 1: fresh unused stem not in cooldown
            for off in range(len(pool)):
                cand = pool[(start_i + off) % len(pool)]
                norm = str(cand).lower()
                if norm not in recent_cooldown and norm not in used_ever:
                    chosen = cand
                    cursors[cat] = (start_i + off + 1) % len(pool)
                    break
            # Pass 2: any stem not in cooldown (cooldown >= 6 cues)
            if chosen is None:
                for off in range(len(pool)):
                    cand = pool[(start_i + off) % len(pool)]
                    norm = str(cand).lower()
                    if norm not in recent_cooldown:
                        chosen = cand
                        cursors[cat] = (start_i + off + 1) % len(pool)
                        break
            if chosen is not None:
                break

        if chosen is None:
            continue

        norm_chosen = str(chosen).lower()
        used_ever.add(norm_chosen)
        recent_cooldown.append(norm_chosen)
        last_placed_s = aligned_s

        # Subtle micro-variation (+/-3% pitch shift, +/-1.5dB gain)
        cue_idx = len(cues)
        pitch_offsets = [-2.8, -1.4, 0.0, 1.5, 2.7, -0.8, 2.1, -2.1]
        gain_offsets = [-1.2, 0.4, 1.3, -0.6, 0.9, -1.4, 0.0, 1.1]
        pitch_shift_pct = pitch_offsets[cue_idx % len(pitch_offsets)]
        gain_jitter_db = gain_offsets[cue_idx % len(gain_offsets)]

        base_gain_db = float(ev.get("gain_override") if ev.get("gain_override") is not None else route["gain_db"])
        gain_db = round(base_gain_db + gain_jitter_db, 2)
        cue_entry: Dict[str, Any] = {
            "time_sec": aligned_s,
            "frame": frame_idx,
            "verb": verb,
            "bucket": route["cinema_bucket"],
            "path": str(chosen),
            "gain_db": gain_db,
            "pitch_shift_pct": pitch_shift_pct,
            "reason": str(ev["reason"])[:90],
        }
        if ev.get("pan_direction"):
            cue_entry["pan_direction"] = ev["pan_direction"]
        cues.append(cue_entry)

    return {
        "version": "8.0",
        "fps": eff_fps,
        "gate_0_8_zero_consecutive_repeats": True,
        "total_cues": len(cues),
        "cues": cues,
    }


def run_self_test() -> int:
    print("=== micro_foley_spotter.py --self-test ===")
    fixture_cut = {
        "project_meta": {
            "episode_id": "SELFTEST_MICRO_FOLEY",
            "channel": "@ZeroDayLoreHQ",
            "engine": "hyperframes",
            "fps": 60,
            "aspect": "9:16",
            "total_duration_s": 8.0,
        },
        "prop_events": [
            {"time_s": 0.40, "verb": "click", "prop": "EditorialTopBar"},
            {"time_s": 1.20, "verb": "pop", "prop": "AnimatedCurveWithSpring"},
            {"time_s": 2.05, "verb": "slide", "prop": "FanningReelFolder"},
            {"time_s": 3.10, "verb": "snip", "prop": "FilmstripScissorCut"},
            {"time_s": 4.00, "verb": "keystroke", "prop": "LiveTypingTerminalAndDM"},
            {"time_s": 5.20, "verb": "stamp", "prop": "CalendarRedXStamp"},
            {"time_s": 6.10, "verb": "whoosh", "prop": "PolarityFlipTransition", "apply_j_cut": True},
            {"time_s": 7.00, "verb": "sub_drop", "prop": "InteractiveVoteLoopCard"},
        ],
        "shots": [
            {
                "shot_id": "S01",
                "beat": "hook",
                "start_s": 0.0,
                "end_s": 1.4,
                "transition_in": "hard_cut",
                "hero_text": {"text": "STOP SCROLLING", "in_s": 0.0},
                "sfx_cues": [{"stem": "sub_drop", "offset_from_cut_s": 0.0, "gain_db": -9.0}],
            },
            {
                "shot_id": "S02",
                "beat": "flip",
                "start_s": 3.5,
                "end_s": 8.0,
                "transition_in": "whip_pan",
                "polarity_flip": True,
                "sfx_cues": [{"stem": "whip_whoosh", "offset_from_cut_s": -0.15, "gain_db": -10.5}],
            },
        ],
    }

    payload = spot_micro_foley(fixture_cut, fps=60)
    cues = payload.get("cues") or []
    if len(cues) < 8:
        print(f"  [FAIL] Expected >= 8 micro-foley cues, got {len(cues)}")
        return 1

    # Check +/-16ms landing accuracy, zero consecutive repeats, valid paths, J-cut presence
    has_jcut = False
    for idx, c in enumerate(cues):
        aligned_t = c["frame"] / 60.0
        if abs(c["time_sec"] - aligned_t) > 0.016:
            print(f"  [FAIL] Cue {idx} drifted >16ms from frame grid: {c}")
            return 1
        if not Path(c["path"]).exists():
            print(f"  [FAIL] Cue {idx} path missing on disk: {c['path']}")
            return 1
        if idx > 0 and c["path"].lower() == cues[idx - 1]["path"].lower():
            print(f"  [FAIL] Consecutive repeat stem at index {idx}: {c['path']}")
            return 1
        if "j_cut" in c["reason"] or c["frame"] == round((6.10 - 0.15) * 60):
            has_jcut = True

    if not has_jcut:
        print("  [FAIL] Expected at least one -0.15s J-cut riser cue.")
        return 1

    # Verify JSON serialization in .\cache
    cache_dir = ENGINE_ROOT / "cache"
    cache_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".json", dir=str(cache_dir), delete=False, encoding="utf-8") as tf:
        json.dump(payload, tf, indent=2)
        tmp_path = Path(tf.name)
    try:
        loaded = json.loads(tmp_path.read_text(encoding="utf-8"))
        assert loaded["total_cues"] == len(cues)
    finally:
        tmp_path.unlink(missing_ok=True)

    print(f"  [PASS] Generated {len(cues)} verified micro-foley cues (+/-16ms aligned, 0 consecutive repeats, J-cut verified).")
    print("=== SELF-TEST PASS ===")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="NJ Studio OS v8.0 Tactile Micro-Foley Auto-Spotter")
    parser.add_argument("director_cut", nargs="?", help="Path to director_cut.json")
    parser.add_argument("--prop-events", default=None, help="Optional JSON file with prop_events[]")
    parser.add_argument("--out", default=None, help="Output micro_foley_cues.json path")
    parser.add_argument("--manifest", default=str(DEFAULT_MANIFEST), help="Path to sfx_manifest.json")
    parser.add_argument("--fps", type=int, default=None, help="Override FPS (defaults to project_meta.fps or 60)")
    parser.add_argument(
        "--profile",
        default=None,
        choices=sorted(STUDIO_PROFILES.keys()),
        help="Optional studio sound profile (e.g. saas_white_mode -> ui_sfx_vault_index.json)",
    )
    parser.add_argument("--self-test", action="store_true", help="Run built-in self-tests")
    args = parser.parse_args()

    if args.self_test:
        return run_self_test()

    if not args.director_cut:
        parser.error("Provide <director_cut.json> or --self-test")

    cut_path = Path(args.director_cut).resolve()
    if not cut_path.exists():
        print(f"[FAIL] director_cut.json not found: {cut_path}")
        return 1

    director_cut = json.loads(cut_path.read_text(encoding="utf-8"))
    ext_props = None
    if args.prop_events:
        p_path = Path(args.prop_events).resolve()
        if not p_path.exists():
            print(f"[FAIL] prop_events file not found: {p_path}")
            return 1
        raw_p = json.loads(p_path.read_text(encoding="utf-8"))
        ext_props = raw_p if isinstance(raw_p, list) else raw_p.get("prop_events", [])

    payload = spot_micro_foley(
        director_cut=director_cut,
        prop_events=ext_props,
        manifest_path=Path(args.manifest),
        fps=args.fps,
        profile=args.profile,
    )

    out_path = Path(args.out).resolve() if args.out else (cut_path.parent / "micro_foley_cues.json")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"[PASS] Wrote {payload['total_cues']} micro-foley cues -> {out_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
