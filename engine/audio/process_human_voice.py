#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5.2 — REAL HUMAN VOICE PROCESSING PIPELINE (LIST LOOT)
Location: .\\engine\\audio\\process_human_voice.py

Ingests raw human vocal recordings (e.g., assets/audio/raw_voice.*).
Executes automated broadcast vocal chain:
  1. Highpass filter (80Hz) to remove plosives / low-end rumble.
  2. Adaptive FFT de-noise (afftdn).
  3. Auto-trim dead silences > 260ms down to crisp ~110ms breaths.
  4. Warm studio vocal EQ (+2 dB @ 160Hz, -1.5 dB @ 3.2kHz, +1.5 dB presence @ 6kHz).
  5. Gentle vocal compression (acompressor).
  6. EBU R128 broadcast mastering (-14.0 LUFS, -1.2 dBTP max peak).
  7. Word-level timestamp extraction via faster-whisper.
"""

import os
import sys
import json
import argparse
import subprocess
import shutil
from pathlib import Path

# Add engine directory to sys.path
ENGINE_DIR = Path(__file__).resolve().parent.parent
if str(ENGINE_DIR.parent) not in sys.path:
    sys.path.insert(0, str(ENGINE_DIR.parent))

from engine.audio.transcribe_whisper import transcribe_audio_words


def run_ffmpeg_cmd(cmd):
    """Executes FFmpeg command with error logging."""
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg execution failed:\nCommand: {' '.join(cmd)}\nError: {res.stderr}")
    return res


def find_default_raw_voice(assets_audio_dir: Path) -> Path:
    """Scans assets/audio/ for raw_voice.* files."""
    extensions = [".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg"]
    for ext in extensions:
        candidate = assets_audio_dir / f"raw_voice{ext}"
        if candidate.exists():
            return candidate
    # Scan any file starting with raw_voice
    matches = list(assets_audio_dir.glob("raw_voice*"))
    if matches:
        return matches[0]
    return None


def process_human_voice(
    input_audio: Path,
    output_audio: Path,
    words_output: Path = None,
    target_lufs: float = -14.0,
    target_peak: float = -1.2,
    fps: int = 60,
    keep_breaths: bool = False
):
    """
    Runs the full broadcast vocal chain and word transcription on input_audio.
    """
    input_path = Path(input_audio).resolve()
    if not input_path.exists():
        raise FileNotFoundError(f"Input voice recording not found: {input_path}")

    output_path = Path(output_audio).resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)

    temp_stage1 = output_path.parent / f"_temp_stage1_{output_path.stem}.wav"
    temp_stage2 = output_path.parent / f"_temp_stage2_{output_path.stem}.wav"

    print(f"\n=======================================================")
    print(f"  NJ STUDIO OS v6.5.2 — REAL VOICE PROCESSING PIPELINE")
    print(f"  Input: {input_path.name}")
    print(f"  Target: {target_lufs:.1f} LUFS / {target_peak:.1f} dBTP")
    print(f"=======================================================")

    try:
        # Step 1: Highpass, De-noise, optional Silence-Trim, Warm EQ, Gentle Compression
        # When keep_breaths=True (facecam/natural delivery), preserve timing & mid-sentence breaths 100% intact.
        silence_stage = (
            ""
            if keep_breaths
            else "silenceremove=start_periods=1:start_duration=0.08:start_threshold=-42dB:stop_periods=-1:stop_duration=0.26:stop_threshold=-42dB,"
        )
        audio_filter = (
            "highpass=f=80,"
            "afftdn=nf=-22,"
            + silence_stage +
            "equalizer=f=160:t=q:w=1.0:g=2.0,"
            "equalizer=f=3200:t=q:w=1.2:g=-1.5,"
            "equalizer=f=6000:t=q:w=1.0:g=1.5,"
            "acompressor=threshold=-18dB:ratio=2.5:attack=15:release=120:makeup=2dB"
        )

        print("  [Step 1/3] Filtering: 80Hz Highpass, afftdn, silence-trim, studio EQ & compression...")
        cmd_stage1 = [
            "ffmpeg", "-y",
            "-i", str(input_path),
            "-af", audio_filter,
            "-ar", "48000",
            "-ac", "1",
            str(temp_stage1)
        ]
        run_ffmpeg_cmd(cmd_stage1)

        # Step 2: EBU R128 Two-Pass Loudness Normalization to target_lufs and target_peak
        print("  [Step 2/3] Mastering: EBU R128 two-pass normalization...")
        # Pass 1: Measure integrated loudness
        cmd_measure = [
            "ffmpeg", "-y",
            "-i", str(temp_stage1),
            "-af", f"loudnorm=I={target_lufs}:TP={target_peak}:LRA=7:print_format=json",
            "-f", "null",
            "-"
        ]
        res_m = subprocess.run(cmd_measure, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
        
        # Parse JSON output from loudnorm
        measured_i = target_lufs
        measured_tp = target_peak
        measured_lra = 7.0
        measured_thresh = -24.0
        target_offset = 0.0

        for line in res_m.stderr.splitlines():
            if line.strip().startswith("{"):
                try:
                    start_idx = res_m.stderr.find("{")
                    end_idx = res_m.stderr.rfind("}") + 1
                    data = json.loads(res_m.stderr[start_idx:end_idx])
                    measured_i = float(data.get("input_i", target_lufs))
                    measured_tp = float(data.get("input_tp", target_peak))
                    measured_lra = float(data.get("input_lra", 7.0))
                    measured_thresh = float(data.get("input_thresh", -24.0))
                    target_offset = float(data.get("target_offset", 0.0))
                    break
                except Exception:
                    pass

        # Pass 2: Apply exact linear loudness normalization
        cmd_stage2 = [
            "ffmpeg", "-y",
            "-i", str(temp_stage1),
            "-af", (
                f"loudnorm=I={target_lufs}:TP={target_peak}:LRA=7:"
                f"measured_I={measured_i}:measured_TP={measured_tp}:"
                f"measured_LRA={measured_lra}:measured_thresh={measured_thresh}:"
                f"offset={target_offset}:linear=true"
            ),
            "-ar", "48000",
            "-ac", "2",
            str(output_path)
        ]
        run_ffmpeg_cmd(cmd_stage2)
        print(f"  [PASS] Broadcast master voice written to: {output_path}")

        # Step 3: Word Timestamps extraction via faster-whisper
        if words_output is not None:
            words_path = Path(words_output).resolve()
            words_path.parent.mkdir(parents=True, exist_ok=True)
            print(f"  [Step 3/3] Extracting word timestamps via faster-whisper (fps={fps})...")
            whisper_res = transcribe_audio_words(
                audio_path=output_path,
                model_size="base.en",
                fps=fps
            )
            
            # Format words for Remotion / HyperFrames consumption
            formatted_words = []
            for w in whisper_res.get("words", []):
                formatted_words.append({
                    "w": w["word"],
                    "s": round(w["start"], 3),
                    "e": round(w["end"], 3),
                    "start_frame": w["start_frame"],
                    "end_frame": w["end_frame"]
                })

            with open(words_path, "w", encoding="utf-8") as f:
                json.dump(formatted_words, f, indent=2)
            print(f"  [PASS] Extracted {len(formatted_words)} words to: {words_path}")

    finally:
        # Cleanup temporary files
        if temp_stage1.exists():
            temp_stage1.unlink(missing_ok=True)
        if temp_stage2.exists():
            temp_stage2.unlink(missing_ok=True)

    print("=== Human Voice Pipeline Processing Complete ===")
    return output_path


def main():
    parser = argparse.ArgumentParser(description="Process human voice recording for List Loot")
    parser.add_argument("--input", default=None, help="Path to raw voice recording (defaults to assets/audio/raw_voice.*)")
    parser.add_argument("--output", default="assets/audio/processed_voice.wav", help="Path to output mastered WAV")
    parser.add_argument("--words-out", default=None, help="Path to output words.json")
    parser.add_argument("--target-lufs", type=float, default=-14.0, help="Target LUFS (default: -14.0)")
    parser.add_argument("--target-peak", type=float, default=-1.2, help="Target true peak dBTP (default: -1.2)")
    parser.add_argument("--fps", type=int, default=60, help="Video FPS for word frame calculations (default: 60)")
    parser.add_argument("--keep-breaths", action="store_true", help="Keep natural delivery without mid-sentence breath chopping")

    args = parser.parse_args()

    input_file = None
    if args.input:
        input_file = Path(args.input)
    else:
        workspace_audio = Path(r".\assets\audio")
        input_file = find_default_raw_voice(workspace_audio)

    if not input_file or not input_file.exists():
        print(f"[ERROR] No raw voice recording found. Provide --input or place raw_voice.* in assets/audio/.")
        sys.exit(1)

    process_human_voice(
        input_audio=input_file,
        output_audio=Path(args.output),
        words_output=Path(args.words_out) if args.words_out else None,
        target_lufs=args.target_lufs,
        target_peak=args.target_peak,
        fps=args.fps,
        keep_breaths=args.keep_breaths
    )


if __name__ == "__main__":
    main()

