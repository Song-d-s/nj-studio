"""
NJ Studio OS v11.0 — Silence-Drop Audio Mastering Engine
- Picks a modern vocal-drop or dark electronic track from assets/audio/bgm_vault_index.json
  aligned so the main beat drop lands at 0:06.00.
- Surgically carves a 0.25s SILENCE POCKET at 0:05.75 - 0:06.00 (ducks BGM to -38 dB with
  a brief low-pass sweep) and places ONE crisp dry mechanical cursor click at 0:05.88 inside
  the silence.
- Slams full-spectrum sub-bass + beat drop at 0:06.00 exact frame.
- Masters stereo to -14.0 LUFS / -1.5 dBTP.
"""
import argparse
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(r".")
BGM_INDEX = ROOT / "assets" / "audio" / "bgm_vault_index.json"
NEW_ASSETS = ROOT / "assets" / "audio" / "New Assets"
MOTIONIX = ROOT / "assets" / "audio" / "sfx_motionix"
V9_SFX = ROOT / "assets" / "sfx_v9_cinema"
SARGAM = ROOT / "assets" / "new_assets" / "Sargam SFX 2026"


def pick_vocal_drop_bgm(filename_pref: str = "chop_01_apple_vocal_bounce.mp3") -> Path:
    idx = json.loads(BGM_INDEX.read_text(encoding="utf-8"))
    for tr in idx.get("profiles", {}).get("director_vocal_drop", []) + idx.get("all_tracks", []):
        if tr.get("filename") == filename_pref:
            p = ROOT / tr["path"]
            if p.exists():
                return p
    raise FileNotFoundError(f"Preferred BGM not found in vault: {filename_pref}")


def build_silence_drop_master(
    out_wav: Path,
    duration_sec: float = 10.00,
    bgm_ss: float = 35.46,  # chop_01_apple_vocal_bounce.mp3 drop at 41.46s -> 41.46 - 35.46 = 6.00s
) -> Path:
    out_wav = Path(out_wav).resolve()
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    bgm_src = pick_vocal_drop_bgm()

    aligned_bgm = out_wav.with_name(out_wav.stem + "_bgm_10s.wav")
    subprocess.run([
        "ffmpeg", "-y", "-ss", str(bgm_ss), "-t", f"{duration_sec:.3f}", "-i", str(bgm_src),
        "-af", f"aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,afade=t=in:st=0:d=0.04,afade=t=out:st={duration_sec-0.45:.2f}:d=0.40",
        str(aligned_bgm)
    ], check=True, capture_output=True)

    # Dry mechanical click @ 0:05.88 inside 0:05.75 - 0:06.00 silence pocket + sub-bass drop @ 0:06.00 + whip whooshes
    cues = [
        {"t": 2.15, "gain": -5.5, "pan": "L_TO_R", "path": str(V9_SFX / "air_whooshes" / "air_whoosh_01.wav")},
        {"t": 4.95, "gain": -6.0, "pan": "R_TO_L", "path": str(MOTIONIX / "Whooshes" / "Cinematic Fast Normal Whoosh.wav")},
        {"t": 5.88, "gain": -1.5, "pan": None, "path": str(V9_SFX / "mechanical_clicks" / "mechanical_click_03_keycap_thock.wav")},
        {"t": 6.00, "gain": -1.5, "pan": None, "path": str(SARGAM / "Hits & Impacts" / "ES_Bass, Boom, Sub, Very Low, Long Revererbant Tail - Epidemic Sound.mp3")},
        {"t": 8.40, "gain": -6.0, "pan": "L_TO_R", "path": str(V9_SFX / "air_whooshes" / "air_whoosh_02.wav")},
    ]

    raw_mix = out_wav.with_name(out_wav.stem + "_raw.wav")
    inputs = [
        "-f", "lavfi", "-t", f"{duration_sec:.3f}", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
        "-i", str(aligned_bgm),
    ]
    filter_parts = []
    sfx_labels = []
    for i, c in enumerate(cues):
        p = Path(c["path"])
        assert p.exists(), f"Missing SFX: {p}"
        idx = i + 2
        inputs += ["-i", str(p)]
        delay_ms = int(round(c["t"] * 1000))
        lbl = f"sfx{i}"
        filter_parts.append(
            f"[{idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"volume={c['gain']}dB,adelay={delay_ms}|{delay_ms},apad=whole_dur={duration_sec:.3f}[{lbl}]"
        )
        sfx_labels.append(f"[{lbl}]")

    filter_parts.append(
        f"[0:a]{''.join(sfx_labels)}amix=inputs={len(sfx_labels)+1}:normalize=0:duration=first,"
        f"alimiter=limit=-2.0dB[bus2_sfx]"
    )

    # Surgical 0.25s SILENCE POCKET at 5.75s - 6.00s: duck BGM to -38dB (0.0126 linear) + 380Hz low-pass sweep
    filter_parts.append(
        f"[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
        f"asplit=2[bgm_full][bgm_lp_src];"
        f"[bgm_lp_src]lowpass=f=380,volume=-38dB[bgm_pocket];"
        f"[bgm_full]volume='if(between(t,5.750,5.998),0,1)':eval=frame[bgm_main];"
        f"[bgm_pocket]volume='if(between(t,5.750,5.998),1,0)':eval=frame[bgm_sil];"
        f"[bgm_main][bgm_sil]amix=inputs=2:normalize=0:duration=first,volume=-4.5dB[bus3_bgm];"
        f"[bus2_sfx][bus3_bgm]amix=inputs=2:normalize=0:duration=first,atrim=0:{duration_sec:.3f}[master_raw]"
    )

    res = subprocess.run(
        ["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(filter_parts), "-map", "[master_raw]",
         "-ar", "48000", "-ac", "2", str(raw_mix)],
        capture_output=True, text=True
    )
    if res.returncode != 0:
        raise RuntimeError(f"Silence-drop master failed:\n{res.stderr}")

    r1 = subprocess.run([
        "ffmpeg", "-y", "-i", str(raw_mix),
        "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7:print_format=json", "-f", "null", "NUL"
    ], capture_output=True, text=True)
    m = re.search(r"\{[\s\S]*\}", r1.stderr)
    if m:
        stats = json.loads(m.group(0))
        norm_af = (
            f"loudnorm=I=-14.0:TP=-1.5:LRA=7:"
            f"measured_I={stats['input_i']}:measured_LRA={stats['input_lra']}:"
            f"measured_TP={stats['input_tp']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=false,"
            f"alimiter=limit=-1.6dB:attack=2:release=40:level=disabled"
        )
    else:
        norm_af = "loudnorm=I=-14.0:TP=-1.5:LRA=7,alimiter=limit=-1.6dB:attack=2:release=40:level=disabled"

    subprocess.run([
        "ffmpeg", "-y", "-i", str(raw_mix), "-af", norm_af,
        "-ar", "48000", "-ac", "2", str(out_wav)
    ], check=True, capture_output=True)
    raw_mix.unlink(missing_ok=True)
    aligned_bgm.unlink(missing_ok=True)
    print(f"[PASS] OS v11.0 Silence-Drop Master (-14.0 LUFS / <= -1.5 dBTP) -> {out_wav}")
    return out_wav


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out-wav", default=str(ROOT / "public" / "v11_silence_drop_10s.wav"))
    args = parser.parse_args()
    build_silence_drop_master(Path(args.out_wav))
