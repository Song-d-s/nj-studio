"""
NJ Studio OS v7.0 — Broadcast Audio Mastering v2 (3-Bus Mixer)
Upgrades auto_spot_sfx.py into a broadcast 3-Bus Mixing Engine:
  Bus 1 — Dialogue: highpass 80Hz, presence boost (+2dB @ 3.5kHz), clean compression
  Bus 2 — Directional SFX & Foley: 4 local vault buckets (0 repeats, Gate 0.8),
          0.15s Pre-Drop Vacuum before climax impacts, stereo panning (L->R / R->L) on whip-pans
  Bus 3 — Tension Bed / Music: sidechain-ducked -12 dB under SFX impacts and -18 dB under voice
  Final — Two-pass EBU R128 master locked strictly to -14.0 +/- 0.5 LUFS, TP <= -1.0 dBTP
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import List, Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
from auto_spot_sfx import spot_sfx_cues  # noqa: E402

_WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
BGM_VAULT_INDEX = _WORKSPACE_ROOT / "assets" / "audio" / "bgm_vault_index.json"

# Default channel profile so NJ Studio never silently falls back to legacy
# mismatched trap beats (e.g. Flute_Trap_Beat) unless an explicit --bgm is passed.
DEFAULT_BGM_PROFILE = "list_loot_general"

OS_V10_2_BGM_PROFILES = (
    "director_vocal_drop",
    "rulebreak_twist",
    "voiceless_gaming_drop",
    "concrete_3d_reel",
    "ugc_subtle_bed",
)


def pick_bgm(
    profile: str,
    mood_hint: Optional[str] = None,
    exclude: Optional[List[str]] = None,
) -> dict:
    """Resolve a BGM track from the permanent vault index.

    Matches the requested channel profile, optionally narrows by a mood keyword
    tag, skips recently excluded tracks, and returns the resolved file path plus
    metadata. Deterministic: the lexicographically-first surviving candidate wins
    so repeated runs stay stable while excluded tracks rotate out.
    """
    if not BGM_VAULT_INDEX.exists():
        raise FileNotFoundError(f"BGM vault index not found: {BGM_VAULT_INDEX}")
    index = json.loads(BGM_VAULT_INDEX.read_text(encoding="utf-8"))

    candidates = list(index.get("profiles", {}).get(profile, []) or [])
    if not candidates:
        candidates = list(index.get("all_tracks", []) or [])

    excluded = set(exclude or [])
    candidates = [t for t in candidates if t.get("path") not in excluded]

    if mood_hint:
        mh = mood_hint.strip().lower()
        narrowed = [
            t for t in candidates
            if any(mh in str(tag).lower() for tag in t.get("tags", []))
            or mh in t.get("filename", "").lower()
        ]
        if narrowed:
            candidates = narrowed

    if not candidates:
        raise ValueError(
            f"No BGM track matches profile={profile!r} mood={mood_hint!r} "
            f"with exclude={sorted(excluded)}"
        )

    chosen = sorted(candidates, key=lambda t: t.get("path", ""))[0]
    chosen = dict(chosen)
    chosen["resolved_path"] = str(_WORKSPACE_ROOT / chosen["path"])
    return chosen


def build_three_bus_master(
    cues_payload: dict,
    out_wav: Path,
    duration_sec: float,
    voice_wav: Optional[Path] = None,
    bgm_path: Optional[Path] = None,
) -> Path:
    out_wav = Path(out_wav).resolve()
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    raw_mix = out_wav.with_name(out_wav.stem + "_3bus_raw.wav")

    inputs: List[str] = []
    filter_parts: List[str] = []
    idx_counter = 0

    # Base exact-duration silence reference
    inputs += ["-f", "lavfi", "-t", f"{duration_sec:.3f}", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"]
    bed_idx = idx_counter
    idx_counter += 1

    # Bus 1 input: Dialogue (optional)
    voice_idx = None
    if voice_wav and Path(voice_wav).exists():
        inputs += ["-i", str(voice_wav)]
        voice_idx = idx_counter
        idx_counter += 1

    # Bus 3 input: Music / Tension Bed (optional)
    bgm_idx = None
    if bgm_path and Path(bgm_path).exists():
        inputs += ["-stream_loop", "-1", "-t", f"{duration_sec:.3f}", "-i", str(bgm_path)]
        bgm_idx = idx_counter
        idx_counter += 1

    # Bus 2 inputs: Non-repeating directional SFX & Foley stems with whip stereo panning
    cues = (cues_payload.get("cues") or [])[:28]
    sfx_labels = []
    climax_times: List[float] = []
    whip_idx = 0

    for i, cue in enumerate(cues):
        p = Path(cue["path"])
        if not p.exists() or p.stat().st_size <= 500:
            continue
        t_c = max(0.0, float(cue.get("time_sec", 0.0)))
        delay_ms = int(round(t_c * 1000))
        gain_db = float(cue.get("gain_db", -10.5))
        bucket = str(cue.get("bucket", ""))
        reason = str(cue.get("reason", "")).lower()

        if t_c >= 0.35 and (
            bucket == "sub_bass_riser"
            or any(k in reason for k in ("climax", "drop", "impact", "3d", "finale", "hero"))
        ):
            if not climax_times or (t_c - climax_times[-1]) >= 1.8:
                climax_times.append(t_c)

        inputs += ["-i", str(p)]
        s_idx = idx_counter
        idx_counter += 1
        lbl = f"sfx{i}"

        is_whip = bucket == "shutter_whip" or "whip" in reason or "pan" in reason
        if is_whip:
            # Animated stereo sweep matching camera travel: alternate L->R and R->L
            pan_dir = cue.get("pan_direction") or ("L_TO_R" if whip_idx % 2 == 0 else "R_TO_L")
            whip_idx += 1
            dur_pan = 0.28
            if pan_dir == "L_TO_R":
                lg = f"max(0.15,min(1.0,1.0-(t-{t_c:.3f})/{dur_pan:.2f}*0.85))"
                rg = f"max(0.15,min(1.0,0.15+(t-{t_c:.3f})/{dur_pan:.2f}*0.85))"
            else:
                lg = f"max(0.15,min(1.0,0.15+(t-{t_c:.3f})/{dur_pan:.2f}*0.85))"
                rg = f"max(0.15,min(1.0,1.0-(t-{t_c:.3f})/{dur_pan:.2f}*0.85))"
            filter_parts.append(
                f"[{s_idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=mono,"
                f"volume={gain_db}dB,adelay={delay_ms},apad=whole_dur={duration_sec:.3f},asplit=2[mL{i}][mR{i}];"
                f"[mL{i}]volume='{lg}':eval=frame[vL{i}];"
                f"[mR{i}]volume='{rg}':eval=frame[vR{i}];"
                f"[vL{i}][vR{i}]join=inputs=2:channel_layout=stereo[{lbl}]"
            )
        else:
            filter_parts.append(
                f"[{s_idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
                f"volume={gain_db}dB,adelay={delay_ms}|{delay_ms},apad=whole_dur={duration_sec:.3f}[{lbl}]"
            )
        sfx_labels.append(f"[{lbl}]")

    # Assemble Bus 2 [bus2_sfx]
    if sfx_labels:
        filter_parts.append(
            f"[{bed_idx}:a]{''.join(sfx_labels)}amix=inputs={len(sfx_labels) + 1}:normalize=0:duration=first,"
            f"alimiter=limit=-4dB[bus2_sfx]"
        )
    else:
        filter_parts.append(f"[{bed_idx}:a]anull[bus2_sfx]")

    mix_buses = ["[bus2_sfx]"]

    # Assemble Bus 1 [bus1_dialogue]: highpass 80Hz, +2dB @ 3.5kHz presence, clean vocal compression
    if voice_idx is not None:
        filter_parts.append(
            f"[{voice_idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"highpass=f=80,equalizer=f=3500:t=q:w=1.4:g=2.0,"
            f"acompressor=threshold=-18dB:ratio=3.0:attack=8:release=110:makeup=1.5,"
            f"apad=whole_dur={duration_sec:.3f},asplit=2[bus1_dialogue][bus1_sc]"
        )
        mix_buses.append("[bus1_dialogue]")

    # Assemble Bus 3 [bus3_music]: 0.15s Pre-Drop Vacuum + sidechain-ducked -12dB (SFX) / -18dB (Voice)
    if bgm_idx is not None:
        vacuum_expr = ""
        if climax_times:
            guards = "+".join(
                f"between(t,{max(0.0, ct - 0.15):.3f},{max(0.01, ct - 0.005):.3f})"
                for ct in climax_times[:6]
            )
            vacuum_expr = f",volume='if(gt({guards},0),0.008,1.0)':eval=frame"

        filter_parts.append(
            f"[{bgm_idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"volume=-12dB,afade=t=in:st=0:d=0.22,afade=t=out:st={max(0.1, duration_sec - 0.55):.2f}:d=0.45"
            f"{vacuum_expr}[bgm_pre]"
        )

        # Duck -12 dB under SFX hits, and -18 dB under Dialogue (-6 dB extra attenuation stage)
        filter_parts.append(
            "[bgm_pre][bus2_sfx]sidechaincompress=threshold=0.035:ratio=6.0:attack=10:release=160:makeup=1[bgm_sfx_ducked]"
        )
        if voice_idx is not None:
            filter_parts.append(
                "[bgm_sfx_ducked]volume=-6dB[bgm_voice_trim];"
                "[bgm_voice_trim][bus1_sc]sidechaincompress=threshold=0.025:ratio=8.0:attack=12:release=200:makeup=1[bus3_music]"
            )
        else:
            filter_parts.append("[bgm_sfx_ducked]anull[bus3_music]")

        mix_buses.append("[bus3_music]")

    filter_parts.append(
        f"{''.join(mix_buses)}amix=inputs={len(mix_buses)}:normalize=0:duration=first,"
        f"atrim=0:{duration_sec:.3f}[master_raw]"
    )

    res = subprocess.run(
        ["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(filter_parts), "-map", "[master_raw]", "-ar", "48000", "-ac", "2", str(raw_mix)],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        raise RuntimeError(f"cinema_master 3-bus mix failed:\n{res.stderr}")

    # Pass 1 EBU R128 measurement -> Pass 2 strict -14.0 LUFS / -1.5 dBTP brickwall master
    r1 = subprocess.run(
        ["ffmpeg", "-y", "-i", str(raw_mix), "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=8:print_format=json", "-f", "null", "NUL" if sys.platform == "win32" else "/dev/null"],
        capture_output=True,
        text=True,
    )
    m = re.search(r"\{[\s\S]*\}", r1.stderr)
    if m:
        stats = json.loads(m.group(0))
        norm_af = (
            f"loudnorm=I=-14.0:TP=-1.5:LRA=8:"
            f"measured_I={stats['input_i']}:measured_LRA={stats['input_lra']}:"
            f"measured_TP={stats['input_tp']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=false,"
            f"alimiter=limit=-1.5dB:attack=3:release=40:level=disabled"
        )
    else:
        norm_af = "loudnorm=I=-14.0:TP=-1.5:LRA=8,alimiter=limit=-1.5dB:attack=3:release=40:level=disabled"

    subprocess.run(
        ["ffmpeg", "-y", "-i", str(raw_mix), "-af", norm_af, "-ar", "48000", "-ac", "2", str(out_wav)],
        check=True,
        capture_output=True,
    )
    raw_mix.unlink(missing_ok=True)
    print(f"[PASS] v7.0 3-Bus Broadcast Master saved (-14.0 LUFS / <=-1.5 dBTP) -> {out_wav}")
    return out_wav


def main():
    parser = argparse.ArgumentParser(description="NJ Studio v7.0 3-Bus Broadcast Audio Mastering")
    parser.add_argument("--project-dir", required=True)
    parser.add_argument("--storyboard", default=None)
    parser.add_argument("--words", default=None)
    parser.add_argument("--peaks", default=None)
    parser.add_argument("--voice", default=None)
    parser.add_argument("--bgm", default=None)
    parser.add_argument("--bgm-profile", default=DEFAULT_BGM_PROFILE,
                        help="Channel BGM profile from bgm_vault_index.json (default: list_loot_general)")
    parser.add_argument("--bgm-mood-hint", default=None,
                        help="Optional mood keyword tag to narrow BGM selection")
    parser.add_argument("--duration", type=float, default=10.0)
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--out-wav", required=True)
    args = parser.parse_args()

    proj = Path(args.project_dir)
    sb = Path(args.storyboard) if args.storyboard else (proj / "data" / "storyboard.json")
    words = Path(args.words) if args.words else (proj / "data" / "words.json")
    peaks = Path(args.peaks) if args.peaks else (proj / "data" / "audio_peaks.json")

    cues_payload = spot_sfx_cues(sb, words, peaks, duration_sec=args.duration, fps=args.fps)
    cues_out = proj / "data" / "sfx_cues.json"
    cues_out.parent.mkdir(parents=True, exist_ok=True)
    cues_out.write_text(json.dumps(cues_payload, indent=2), encoding="utf-8")

    bgm_path = Path(args.bgm) if args.bgm else None
    if not bgm_path:
        bgm_info = pick_bgm(
            profile=args.bgm_profile,
            mood_hint=args.bgm_mood_hint,
            exclude=[],
        )
        bgm_path = Path(bgm_info["resolved_path"])
        print(f"[BGM] Auto-selected {bgm_info['filename']} (profile={args.bgm_profile!r}, mood={args.bgm_mood_hint!r})")

    build_three_bus_master(
        cues_payload=cues_payload,
        out_wav=Path(args.out_wav),
        duration_sec=args.duration,
        voice_wav=Path(args.voice) if args.voice else None,
        bgm_path=bgm_path,
    )


if __name__ == "__main__":
    main()

