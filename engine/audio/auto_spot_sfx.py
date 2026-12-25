"""
NJ Studio OS v6.6 — Auto SFX Spotter & Gate-0.8 Zero-Repeat Mixer
Reads storyboard.json + words.json (+ optional audio_peaks.json), maps beat cuts,
text reveals, 3D sweeps, and UI hits to the 4 curated local vault SFX buckets:
  1. shutter_whip
  2. paper_flip_tear
  3. mechanical_ui_tick
  4. sub_bass_riser
Enforces size > 500 bytes, zero duplicate stems within one episode (Gate 0.8),
BGM sidechain ducking (-12 dB under speech & SFX), and two-pass EBU R128 mastering
at -14.0 LUFS / -1.2 dBTP.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Optional

SFX_VAULT_ROOTS = [
    Path(r".\assets\new_assets\Sargam SFX 2026"),
    Path(r".\assets\sfx"),
]
SFX_MANIFEST_PATH = Path(r".\engine\audio\sfx_manifest.json")

BUCKET_KEYWORDS: Dict[str, List[str]] = {
    "shutter_whip": ["shutter", "camera", "whip", "whoosh", "swoosh", "swish", "zoom", "snap", "transition"],
    "paper_flip_tear": ["paper", "flip", "tear", "rip", "slide", "page", "book", "newspaper", "card"],
    "mechanical_ui_tick": ["click", "tick", "keyboard", "keystroke", "toggle", "switch", "pop", "glitch", "beep", "hover", "ui", "lock"],
    "sub_bass_riser": ["sub", "bass", "boom", "riser", "rise", "impact", "hit", "drop", "thud", "slam", "rumble"],
}

BUCKET_DEFAULT_GAINS = {
    "shutter_whip": -11.0,
    "paper_flip_tear": -10.0,
    "mechanical_ui_tick": -12.0,
    "sub_bass_riser": -9.5,
}


def build_bucket_pools() -> Dict[str, List[Path]]:
    """Scans local SFX vault + sfx_manifest.json into 4 clean, size-verified pools."""
    pools: Dict[str, List[Path]] = {k: [] for k in BUCKET_KEYWORDS}
    seen: set[str] = set()

    def _add_candidate(p: Path):
        if not p.exists() or p.stat().st_size <= 500:
            return
        norm = str(p.resolve()).lower()
        if norm in seen:
            return
        seen.add(norm)
        stem_lower = f"{p.parent.name} {p.stem}".lower()
        matched = False
        for bucket, kws in BUCKET_KEYWORDS.items():
            if any(kw in stem_lower for kw in kws):
                pools[bucket].append(p.resolve())
                matched = True
                break
        if not matched:
            pools["mechanical_ui_tick"].append(p.resolve())

    # 1. Manifest stems first (fast curated)
    if SFX_MANIFEST_PATH.exists():
        try:
            manifest = json.loads(SFX_MANIFEST_PATH.read_text(encoding="utf-8"))
            for cat, entries in (manifest.get("categories") or {}).items():
                for entry in entries:
                    raw_path = entry.get("path", "")
                    if not raw_path:
                        continue
                    p = Path(raw_path)
                    if not p.is_absolute():
                        p = Path(r".") / raw_path
                    if p.exists() and p.stat().st_size > 500:
                        cat_lower = cat.lower()
                        target_bucket = "mechanical_ui_tick"
                        if any(k in cat_lower for k in ("shutter", "whip", "whoosh", "reverse")):
                            target_bucket = "shutter_whip"
                        elif any(k in cat_lower for k in ("paper", "highlighter")):
                            target_bucket = "paper_flip_tear"
                        elif any(k in cat_lower for k in ("boom", "thud")):
                            target_bucket = "sub_bass_riser"
                        norm = str(p.resolve()).lower()
                        if norm not in seen:
                            seen.add(norm)
                            pools[target_bucket].append(p.resolve())
        except Exception:
            pass

    # 2. Local vault directories (Sargam SFX 2026 + assets/sfx)
    for root in SFX_VAULT_ROOTS:
        if not root.exists():
            continue
        for ext in ("*.wav", "*.mp3", "*.ogg", "*.flac"):
            for p in root.rglob(ext):
                _add_candidate(p)

    return pools


def classify_event_bucket(label: str, idx: int) -> str:
    txt = label.lower()
    if any(k in txt for k in ("paper", "dossier", "headline", "newspaper", "collage", "editorial", "highlight", "tear")):
        return "paper_flip_tear"
    if any(k in txt for k in ("3d", "bass", "drop", "impact", "boom", "phonk", "countdown", "slam", "riser")):
        return "sub_bass_riser"
    if any(k in txt for k in ("whip", "zoom", "shutter", "camera", "cut", "flash", "blur", "transition")):
        return "shutter_whip"
    if any(k in txt for k in ("ui", "terminal", "glitch", "hud", "click", "tick", "counter", "data", "stat")):
        return "mechanical_ui_tick"
    fallback_cycle = ["shutter_whip", "mechanical_ui_tick", "paper_flip_tear", "sub_bass_riser"]
    return fallback_cycle[idx % len(fallback_cycle)]


def spot_sfx_cues(
    storyboard_path: Optional[Path] = None,
    words_path: Optional[Path] = None,
    peaks_path: Optional[Path] = None,
    duration_sec: float = 10.0,
    fps: int = 60,
    min_spacing_sec: float = 0.55,
) -> dict:
    """Generates non-repeating SFX cue sheet across 4 local buckets."""
    pools = build_bucket_pools()
    raw_events: List[tuple[float, str]] = []

    if storyboard_path and storyboard_path.exists():
        sb = json.loads(storyboard_path.read_text(encoding="utf-8"))
        scenes = sb.get("scenes") or sb.get("beats") or []
        for idx, sc in enumerate(scenes):
            t = sc.get("startTime")
            if t is None and sc.get("startFrame") is not None:
                t = float(sc["startFrame"]) / float(fps)
            if t is None:
                t = 0.0
            lead_t = max(0.0, float(t) - 0.04)  # tight J-cut snap
            desc = " ".join(
                str(sc.get(k, ""))
                for k in ("id", "title", "stylePack", "template", "fx", "motion_primitive", "notes")
            )
            raw_events.append((lead_t, desc or f"beat_{idx}"))

    if words_path and words_path.exists():
        words_raw = json.loads(words_path.read_text(encoding="utf-8"))
        words_list = words_raw if isinstance(words_raw, list) else (words_raw.get("words") or [])
        emphasis_pat = re.compile(r"(\$?\d+[\d.,%BMKm]*|#?\b(one|two|three|four|five|3d|v6\.6|record|billion|million|secret|ban|glitch|depth|fps|zero)\b)", re.I)
        for w in words_list:
            if not isinstance(w, dict):
                continue
            tok = str(w.get("word") or w.get("text") or w.get("w") or "").strip()
            t_start = w.get("start") if w.get("start") is not None else w.get("s", 0.0)
            if emphasis_pat.search(tok):
                raw_events.append((float(t_start), f"word_ui_stat:{tok}"))

    if peaks_path and peaks_path.exists():
        peaks = json.loads(peaks_path.read_text(encoding="utf-8"))
        for pk in peaks:
            if pk.get("peak") and float(pk.get("bass", 0.0)) >= 0.72:
                raw_events.append((float(pk["frame"]) / float(fps), "audio_bass_impact"))

    if not raw_events:
        # Uniform beat grid fallback when no storyboard supplied
        t = 0.0
        while t < duration_sec - 0.5:
            raw_events.append((t, "beat_transition"))
            t += 1.25

    raw_events.sort(key=lambda x: x[0])

    cues = []
    used_sfx: set[str] = set()
    bucket_cursor = {k: 0 for k in BUCKET_KEYWORDS}
    last_placed_t = -99.0

    for idx, (t_sec, label) in enumerate(raw_events):
        if t_sec < 0 or t_sec > duration_sec - 0.15:
            continue
        if t_sec - last_placed_t < min_spacing_sec:
            continue

        bucket = classify_event_bucket(label, idx)
        pool = pools.get(bucket) or []
        chosen: Optional[Path] = None

        # Pick unused file from target bucket, or fall back to any other bucket with unused files
        search_order = [bucket] + [b for b in BUCKET_KEYWORDS if b != bucket]
        for b in search_order:
            b_pool = pools.get(b) or []
            start_i = bucket_cursor[b]
            for offset in range(len(b_pool)):
                cand = b_pool[(start_i + offset) % len(b_pool)]
                norm = str(cand).lower()
                if norm not in used_sfx:
                    chosen = cand
                    bucket = b
                    bucket_cursor[b] = (start_i + offset + 1) % max(1, len(b_pool))
                    break
            if chosen is not None:
                break

        if chosen is None:
            continue

        used_sfx.add(str(chosen).lower())
        last_placed_t = t_sec
        cues.append({
            "time_sec": round(t_sec, 3),
            "frame": int(round(t_sec * fps)),
            "bucket": bucket,
            "path": str(chosen),
            "gain_db": BUCKET_DEFAULT_GAINS.get(bucket, -10.5),
            "reason": label[:80],
        })

    return {
        "version": "6.6",
        "gate_0_8_zero_repeat_enforced": True,
        "total_cues": len(cues),
        "buckets_available": {k: len(v) for k, v in pools.items()},
        "cues": cues,
    }


def mix_audio_with_spotted_sfx(
    cues_payload: dict,
    out_wav: Path,
    duration_sec: float,
    voice_wav: Optional[Path] = None,
    bgm_path: Optional[Path] = None,
):
    """Mixes voice + ducked BGM (-12 dB) + spotted SFX -> two-pass EBU R128 (-14.0 LUFS / -1.2 dBTP)."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    raw_mix = out_wav.with_name(out_wav.stem + "_raw.wav")

    inputs: List[str] = []
    filter_parts: List[str] = []
    idx_counter = 0

    # 0: Base silence bed so duration is exact
    inputs += ["-f", "lavfi", "-t", f"{duration_sec:.3f}", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"]
    bed_idx = idx_counter
    idx_counter += 1

    voice_idx = None
    if voice_wav and voice_wav.exists():
        inputs += ["-i", str(voice_wav)]
        voice_idx = idx_counter
        idx_counter += 1

    bgm_idx = None
    if bgm_path and bgm_path.exists():
        inputs += ["-stream_loop", "-1", "-t", f"{duration_sec:.3f}", "-i", str(bgm_path)]
        bgm_idx = idx_counter
        idx_counter += 1

    cues = cues_payload.get("cues", [])[:28]  # cap filter graph complexity
    sfx_labels = []
    for i, cue in enumerate(cues):
        p = Path(cue["path"])
        if not p.exists():
            continue
        delay_ms = max(0, int(round(cue["time_sec"] * 1000)))
        gain_db = float(cue.get("gain_db", -10.5))
        inputs += ["-i", str(p)]
        s_idx = idx_counter
        idx_counter += 1
        lbl = f"sfx{i}"
        filter_parts.append(
            f"[{s_idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"volume={gain_db}dB,adelay={delay_ms}|{delay_ms},apad=whole_dur={duration_sec:.3f}[{lbl}]"
        )
        sfx_labels.append(f"[{lbl}]")

    # Combine SFX stems -> [sfx_bus]
    if sfx_labels:
        filter_parts.append(
            f"[{bed_idx}:a]{''.join(sfx_labels)}amix=inputs={len(sfx_labels) + 1}:normalize=0:duration=first,"
            f"alimiter=limit=-4dB[sfx_bus]"
        )
    else:
        filter_parts.append(f"[{bed_idx}:a]anull[sfx_bus]")

    # Sidechain key = voice + sfx_bus (ducks BGM -12 dB under hits and voice)
    mix_sources = ["[sfx_bus]"]
    if voice_idx is not None:
        filter_parts.append(
            f"[{voice_idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,apad=whole_dur={duration_sec:.3f}[v_clean]"
        )
        mix_sources.append("[v_clean]")

    if bgm_idx is not None:
        # Pre-Drop Vacuum Audio Rule: duck music bed to near-silence (-42 dB)
        # for 0.15s immediately preceding major climax impacts (sub_bass_riser / climax cues).
        climax_times: List[float] = []
        for cue in cues:
            t_c = float(cue.get("time_sec", 0.0))
            if t_c >= 0.35 and (
                cue.get("bucket") == "sub_bass_riser"
                or any(k in str(cue.get("reason", "")).lower() for k in ("climax", "drop", "impact", "3d", "finale"))
            ):
                if not climax_times or (t_c - climax_times[-1]) >= 1.8:
                    climax_times.append(t_c)

        vacuum_expr = ""
        if climax_times:
            guards = "+".join(
                f"between(t,{max(0.0, ct - 0.15):.3f},{max(0.01, ct - 0.005):.3f})"
                for ct in climax_times[:6]
            )
            vacuum_expr = f",volume='if(gt({guards},0),0.008,1.0)':eval=frame"

        filter_parts.append(
            f"[{bgm_idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"volume=-12dB,afade=t=in:st=0:d=0.25,afade=t=out:st={max(0.1, duration_sec - 0.6):.2f}:d=0.5"
            f"{vacuum_expr}[bgm_base]"
        )
        if voice_idx is not None:
            filter_parts.append(
                "[v_clean][sfx_bus]amix=inputs=2:normalize=0:duration=first[duck_key];"
                "[bgm_base][duck_key]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=180:makeup=1[bgm_ducked]"
            )
            mix_sources.append("[bgm_ducked]")
        else:
            filter_parts.append(
                "[bgm_base][sfx_bus]sidechaincompress=threshold=0.04:ratio=5:attack=10:release=160:makeup=1[bgm_ducked]"
            )
            mix_sources.append("[bgm_ducked]")

    filter_parts.append(
        f"{''.join(mix_sources)}amix=inputs={len(mix_sources)}:normalize=0:duration=first,"
        f"atrim=0:{duration_sec:.3f}[mixout]"
    )

    cmd_mix = ["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(filter_parts), "-map", "[mixout]", "-ar", "48000", "-ac", "2", str(raw_mix)]
    res = subprocess.run(cmd_mix, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"auto_spot_sfx mix failed:\n{res.stderr}")

    # Pass 1 measure loudnorm
    cmd_p1 = [
        "ffmpeg", "-y", "-i", str(raw_mix),
        "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=9:print_format=json",
        "-f", "null", "NUL" if sys.platform == "win32" else "/dev/null",
    ]
    r1 = subprocess.run(cmd_p1, capture_output=True, text=True)
    m = re.search(r"\{[\s\S]*\}", r1.stderr)
    if m:
        stats = json.loads(m.group(0))
        norm_filter = (
            f"loudnorm=I=-14.0:TP=-1.6:LRA=9:"
            f"measured_I={stats['input_i']}:measured_LRA={stats['input_lra']}:"
            f"measured_TP={stats['input_tp']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=false,"
            f"alimiter=limit=-1.5dB:attack=3:release=40:level=disabled"
        )
    else:
        norm_filter = "loudnorm=I=-14.0:TP=-1.6:LRA=9,alimiter=limit=-1.5dB:attack=3:release=40:level=disabled"

    subprocess.run(
        ["ffmpeg", "-y", "-i", str(raw_mix), "-af", norm_filter, "-ar", "48000", "-ac", "2", str(out_wav)],
        check=True,
        capture_output=True,
    )
    raw_mix.unlink(missing_ok=True)
    print(f"[PASS] Mastered EBU R128 audio mix saved -> {out_wav}")


def main():
    parser = argparse.ArgumentParser(description="NJ Studio v6.6 Auto SFX Spotter & Zero-Repeat Mixer")
    parser.add_argument("--project-dir", required=True, help="Episode project directory")
    parser.add_argument("--storyboard", default=None, help="Path to storyboard.json")
    parser.add_argument("--words", default=None, help="Path to words.json")
    parser.add_argument("--peaks", default=None, help="Path to audio_peaks.json")
    parser.add_argument("--voice", default=None, help="Voice WAV path")
    parser.add_argument("--bgm", default=None, help="BGM MP3/WAV path")
    parser.add_argument("--duration", type=float, default=10.0, help="Duration in seconds")
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--out-wav", default=None, help="Output mastered WAV path")
    args = parser.parse_args()

    proj = Path(args.project_dir)
    sb = Path(args.storyboard) if args.storyboard else (proj / "data" / "storyboard.json")
    words = Path(args.words) if args.words else (proj / "data" / "words.json")
    peaks = Path(args.peaks) if args.peaks else (proj / "data" / "audio_peaks.json")

    payload = spot_sfx_cues(sb, words, peaks, duration_sec=args.duration, fps=args.fps)
    cues_out = proj / "data" / "sfx_cues.json"
    cues_out.parent.mkdir(parents=True, exist_ok=True)
    cues_out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"[PASS] Wrote {payload['total_cues']} unique zero-repeat SFX cues -> {cues_out}")

    if args.out_wav:
        voice_p = Path(args.voice) if args.voice else None
        bgm_p = Path(args.bgm) if args.bgm else None
        mix_audio_with_spotted_sfx(payload, Path(args.out_wav), args.duration, voice_p, bgm_p)


if __name__ == "__main__":
    main()
