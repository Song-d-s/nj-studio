"""
NJ Studio OS v10.2 ("Director Engine") - Unified 3-Pool Tactile Foley Engine
Draws across ui_sfx_vault_index.json, sfx_v9_cinema/, and sfx/ (via
assets/audio/unified_sfx_index.json), supports 9 UI/motion events with
zero back-to-back repeats, +/-4% pitch jitter, strict sci-fi chirp ban,
and masters stereo output to -14.0 LUFS / -1.5 dBTP.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cinema_master import DEFAULT_BGM_PROFILE, pick_bgm  # noqa: E402

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
UI_SFX_INDEX = WORKSPACE_ROOT / "assets" / "audio" / "ui_sfx_vault_index.json"
UNIFIED_SFX_INDEX = WORKSPACE_ROOT / "assets" / "audio" / "unified_sfx_index.json"

EVENT_TO_POOLS: Dict[str, tuple[str, ...]] = {
    "keystroke_burst": ("ui_clicks", "mechanical_clicks"),
    "ios_pop": ("ui_pops", "ui_notifications"),
    "stamp_slam": ("sub_hits", "ui_flips", "ui_pops"),
    "portal_whoosh": ("air_whooshes", "whooshes"),
    "checkbox_tick": ("ui_notifications", "ui_clicks"),
    "slider_glide": ("ui_shines", "tonal_swells"),
    "match_cut_shutter": ("camera_shutters", "mechanical_clicks", "marker_strokes"),
    "cursor_click": ("ui_clicks", "mechanical_clicks"),
    "color_flood_swell": ("tonal_swells", "risers", "air_whooshes"),
}

BANNED_KEYWORDS = ("sci-fi", "scifi", "laser", "chirp", "alien", "retro-game", "clash-royale", "clash royale")


def _load_all_stems() -> Dict[str, List[dict]]:
    by_cat: Dict[str, List[dict]] = {}
    if UNIFIED_SFX_INDEX.exists():
        data = json.loads(UNIFIED_SFX_INDEX.read_text(encoding="utf-8"))
        for stem in data.get("stems", []):
            cat = str(stem.get("category", "misc"))
            by_cat.setdefault(cat, []).append(stem)

    if UI_SFX_INDEX.exists():
        data = json.loads(UI_SFX_INDEX.read_text(encoding="utf-8"))
        for pool_name, lst in data.get("pools", {}).items():
            for item in lst:
                by_cat.setdefault(pool_name, []).append(item)

    return by_cat


def _pick_stem(
    pools: Dict[str, List[dict]],
    event_name: str,
    last_path: Optional[str],
    used_paths: set[str],
) -> Path:
    preferred_cats = EVENT_TO_POOLS.get(event_name, ("ui_clicks",))
    candidates: List[dict] = []
    for cat in preferred_cats:
        candidates.extend(pools.get(cat, []))
    if not candidates:
        candidates = pools.get("ui_clicks", [])

    clean = [
        c for c in candidates
        if not any(b in str(c.get("name", "")).lower() for b in BANNED_KEYWORDS)
        and Path(c["path"]).exists()
    ]
    if not clean:
        raise FileNotFoundError(f"No valid audio stems found for event '{event_name}'")

    # Zero back-to-back repeats, and prefer unused stems first
    non_repeat = [c for c in clean if c["path"] != last_path] or clean
    unused = [c for c in non_repeat if c["path"] not in used_paths]
    chosen = (unused or non_repeat)[0]
    used_paths.add(chosen["path"])
    return Path(chosen["path"])


def expand_events(raw_events: List[dict], fps: int = 60) -> List[dict]:
    expanded: List[dict] = []
    for ev in raw_events:
        kind = str(ev.get("event", "ios_pop"))
        t = float(ev["time"]) if "time" in ev else float(ev.get("frame", 0)) / fps
        if kind == "keystroke_burst":
            burst_count = int(ev.get("count", 4))
            for i in range(burst_count):
                expanded.append({"event": kind, "time": round(t + i * 0.065, 4), "gain": 0.48})
        elif kind == "stamp_slam":
            expanded.append({"event": kind, "time": round(t, 4), "gain": 0.92})
        else:
            expanded.append({"event": kind, "time": round(t, 4), "gain": float(ev.get("gain", 0.72))})
    return expanded


def render_foley_and_master(
    events_json: Path,
    out_wav: Path,
    duration_sec: float,
    bgm_profile: str = DEFAULT_BGM_PROFILE,
    vo_wav: Optional[Path] = None,
    include_bgm: bool = True,
    fps: int = 60,
) -> Path:
    raw_events = json.loads(events_json.read_text(encoding="utf-8"))
    if isinstance(raw_events, dict):
        raw_events = raw_events.get("events", [])
    events = expand_events(raw_events, fps=fps)

    pools = _load_all_stems()
    used_paths: set[str] = set()
    last_path: Optional[str] = None
    stems = []
    for ev in events:
        p = _pick_stem(pools, ev["event"], last_path=last_path, used_paths=used_paths)
        last_path = str(p)
        stems.append((ev, p))

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sfx_wav = out_wav.with_name(f"{out_wav.stem}_sfx_bus.wav")

    if not stems:
        subprocess.run(
            [
                "ffmpeg", "-y", "-f", "lavfi",
                "-i", f"anullsrc=r=48000:cl=stereo:d={duration_sec}",
                str(sfx_wav),
            ],
            check=True,
            capture_output=True,
        )
    else:
        cmd: List[str] = ["ffmpeg", "-y"]
        filter_parts: List[str] = []
        mix_labels: List[str] = []
        jitter_offsets = (-0.04, -0.02, 0.0, 0.02, 0.04)
        for idx, (ev, stem_path) in enumerate(stems):
            cmd.extend(["-i", str(stem_path)])
            delay_ms = max(0, int(round(ev["time"] * 1000)))
            gain = ev.get("gain", 0.72)
            jitter = 1.0 + jitter_offsets[idx % len(jitter_offsets)]
            rate = int(round(48000 * jitter))
            lbl = f"s{idx}"
            filter_parts.append(
                f"[{idx}:a]aresample=48000,asetrate={rate},aresample=48000,"
                f"aformat=sample_fmts=fltp:channel_layouts=stereo,"
                f"volume={gain},adelay={delay_ms}|{delay_ms}[{lbl}]"
            )
            mix_labels.append(f"[{lbl}]")

        filter_parts.append(
            f"{''.join(mix_labels)}amix=inputs={len(stems)}:normalize=0,"
            f"apad=whole_dur={duration_sec},atrim=0:{duration_sec}[sfx_out]"
        )
        cmd.extend(["-filter_complex", ";".join(filter_parts), "-map", "[sfx_out]", str(sfx_wav)])
        subprocess.run(cmd, check=True, capture_output=True)

    inputs = ["-i", str(sfx_wav)]
    bgm_idx: Optional[int] = None
    vo_idx: Optional[int] = None

    if include_bgm:
        bgm_meta = pick_bgm(profile=bgm_profile)
        bgm_idx = 1
        inputs.extend(["-stream_loop", "-1", "-i", bgm_meta["resolved_path"]])

    if vo_wav and vo_wav.exists():
        vo_idx = len(inputs) // 2
        inputs.extend(["-i", str(vo_wav)])

    fc: List[str] = ["[0:a]volume=1.0[sfx]"]
    bus_labels = ["[sfx]"]
    bgm_vol = 0.14 if bgm_profile == "ugc_subtle_bed" else 0.30

    if vo_idx is not None:
        fc.append(f"[{vo_idx}:a]highpass=f=80,acompressor=threshold=-18dB:ratio=3,volume=1.18[vo]")
        bus_labels.append("[vo]")
        if bgm_idx is not None:
            fc.append(
                f"[{bgm_idx}:a]atrim=0:{duration_sec},volume={bgm_vol}[bgm_raw];"
                f"[bgm_raw][vo]sidechaincompress=threshold=0.025:ratio=7:attack=15:release=260[bgm]"
            )
            bus_labels.append("[bgm]")
    elif bgm_idx is not None:
        fc.append(f"[{bgm_idx}:a]atrim=0:{duration_sec},volume={bgm_vol}[bgm]")
        bus_labels.append("[bgm]")

    fc.append(
        f"{''.join(bus_labels)}amix=inputs={len(bus_labels)}:normalize=0,"
        f"loudnorm=I=-14.0:TP=-1.5:LRA=9[master]"
    )

    subprocess.run(
        ["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "[master]", "-t", str(duration_sec), str(out_wav)],
        check=True,
        capture_output=True,
    )
    return out_wav


def main() -> None:
    parser = argparse.ArgumentParser(description="NJ Studio OS v10.2 Unified 3-Pool Foley Engine")
    parser.add_argument("--events", required=True, type=Path, help="Path to JSON array of UI events")
    parser.add_argument("--out", required=True, type=Path, help="Output mastered WAV path")
    parser.add_argument("--duration", type=float, default=9.0, help="Total duration in seconds")
    parser.add_argument("--profile", default=DEFAULT_BGM_PROFILE, help="BGM vault profile")
    parser.add_argument("--vo", type=Path, default=None, help="Optional voiceover WAV path")
    parser.add_argument("--no-bgm", action="store_true", help="Render SFX (+ optional VO) without BGM")
    args = parser.parse_args()

    out = render_foley_and_master(
        events_json=args.events,
        out_wav=args.out,
        duration_sec=args.duration,
        bgm_profile=args.profile,
        vo_wav=args.vo,
        include_bgm=not args.no_bgm,
    )
    print(f"[director_foley] Mastered audio -> {out}")


if __name__ == "__main__":
    main()
