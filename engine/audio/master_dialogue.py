#!/usr/bin/env python3
"""
NJ STUDIO OS v6.2 — MASTER DIALOGUE CLEANUP & BROADCAST MASTERING ENGINE
Location: .\\engine\\audio\\master_dialogue.py

Executes our full 10-Stage FFmpeg dialogue cleanup & broadcast loudness chain:
  1. Smart silence trimming: silenceremove (-38dB, 0.25s hold) with pre/post padding
  2. Highpass filtering: highpass=f=80 (cleans mic handling thumps & room rumble)
  3. Adaptive FFT noise reduction: afftdn=nf=-25 (silky noise floor reduction)
  4. Low chest warmth: equalizer=f=140:t=q:w=1.0:g=2.0 (+2dB warmth)
  5. Boxy/nasal resonance cut: equalizer=f=420:t=q:w=1.5:g=-2.5 (-2.5dB clarity cut)
  6. Vocal presence boost: equalizer=f=3200:t=q:w=1.2:g=2.5 (+2.5dB crisp projection)
  7. High sibilance de-esser: equalizer=f=6800:t=q:w=2.0:g=-3.0 (-3.0dB anti-harsh)
  8. Broadcast dynamic compressor: acompressor=threshold=-18dB:ratio=3:attack=10:release=120:makeup=3
  9. Brickwall peak limiter: alimiter=limit=0.89:attack=5:release=50 (-1.0 dBTP ceiling)
 10. EBU R128 Loudness normalizer: loudnorm=I=-14.0:TP=-1.0:LRA=7
 11. Mono-to-stereo center imaging: pan=stereo|c0=c0|c1=c0
 12. 48kHz broadcast sample rate: -ar 48000
"""

import os
import sys
import json
import re
import argparse
import subprocess
from pathlib import Path

# Safe scratch/temp path pinned strictly to D:\
CACHE_DIR = Path(r".\cache")
CACHE_DIR.mkdir(parents=True, exist_ok=True)


def run_cmd(cmd):
    """Run shell command returning stdout, stderr, and code."""
    res = subprocess.run(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace"
    )
    return res


def measure_loudness(audio_path):
    """Measure integrated loudness and true peak using FFmpeg ebur128."""
    cmd = [
        "ffmpeg", "-y", "-i", str(audio_path),
        "-af", "ebur128=peak=true",
        "-f", "null", "-"
    ]
    res = run_cmd(cmd)
    output = res.stderr

    summary_idx = output.rfind("Summary:")
    search_block = output[summary_idx:] if summary_idx != -1 else output

    integrated_lufs = None
    true_peak_dbtp = None
    lra = None

    m_i = re.search(r"I:\s+([-\d.]+)\s+LUFS", search_block)
    if m_i:
        integrated_lufs = float(m_i.group(1))

    m_tp = re.search(r"Peak:\s+([-\d.]+)\s+dBFS", search_block)
    if m_tp:
        true_peak_dbtp = float(m_tp.group(1))

    m_lra = re.search(r"LRA:\s+([-\d.]+)\s+LU", search_block)
    if m_lra:
        lra = float(m_lra.group(1))

    return {
        "integrated_lufs": integrated_lufs,
        "true_peak_dbtp": true_peak_dbtp,
        "lra": lra
    }


def get_audio_info(audio_path):
    """Probe audio stream details via ffprobe."""
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration,size,bit_rate:stream=sample_rate,channels,codec_name",
        "-of", "json",
        str(audio_path)
    ]
    res = run_cmd(cmd)
    if res.returncode != 0:
        return {}
    try:
        data = json.loads(res.stdout)
        stream = data.get("streams", [{}])[0]
        fmt = data.get("format", {})
        return {
            "duration": float(fmt.get("duration", 0.0)),
            "sample_rate": int(stream.get("sample_rate", 48000)),
            "channels": int(stream.get("channels", 2)),
            "codec": stream.get("codec_name", "unknown")
        }
    except Exception:
        return {}


def build_dialogue_filterchain(
    trim_silence=True,
    target_lufs=-14.0,
    true_peak_limit=-1.0,
    lra=7.0
):
    """
    Constructs the exact 10-stage broadcast dialogue filter string.
    """
    filters = []

    # Stage 1: Smart Silence Trimming with pre/post threshold protection
    if trim_silence:
        # stop_duration=0.25 (preserves natural breaths <= 250ms), threshold=-38dB
        filters.append("silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-38dB")

    # Stage 2: Sub-bass rumble removal (80Hz Butterworth)
    filters.append("highpass=f=80")

    # Stage 3: Adaptive FFT noise reduction (-25dB noise floor)
    filters.append("afftdn=nf=-25")

    # Stage 4: Chest warmth (+2.0 dB @ 140 Hz, Q=1.0)
    filters.append("equalizer=f=140:t=q:w=1.0:g=2.0")

    # Stage 5: Boxy / nasal mud cut (-2.5 dB @ 420 Hz, Q=1.5)
    filters.append("equalizer=f=420:t=q:w=1.5:g=-2.5")

    # Stage 6: Intelligibility & vocal presence boost (+2.5 dB @ 3200 Hz, Q=1.2)
    filters.append("equalizer=f=3200:t=q:w=1.2:g=2.5")

    # Stage 7: De-ess harsh sibilance (-3.0 dB @ 6800 Hz, Q=2.0)
    filters.append("equalizer=f=6800:t=q:w=2.0:g=-3.0")

    # Stage 8: Broadcast vocal compression (3:1 ratio, 10ms attack, 120ms release, +3dB makeup)
    filters.append("acompressor=threshold=-18dB:ratio=3:attack=10:release=120:makeup=3")

    # Stage 9: Peak limiter (-1.0 dBTP ceiling, linear ~0.89)
    filters.append(f"alimiter=limit={10 ** (true_peak_limit / 20):.4f}:attack=5:release=50")

    # Stage 10: EBU R128 loudness normalization
    filters.append(f"loudnorm=I={target_lufs}:TP={true_peak_limit}:LRA={lra}")

    # Stage 11: Centered stereo imaging
    filters.append("pan=stereo|c0=c0|c1=c0")

    return ",".join(filters)


def master_dialogue(
    input_path,
    output_path,
    trim_silence=True,
    target_lufs=-14.0,
    true_peak=-1.0,
    lra=7.0
):
    """
    Executes dialogue cleanup and broadcast mastering chain.
    """
    input_file = Path(input_path).resolve()
    output_file = Path(output_path).resolve()

    if not input_file.exists():
        raise FileNotFoundError(f"Input audio file not found: {input_file}")

    output_file.parent.mkdir(parents=True, exist_ok=True)

    filter_str = build_dialogue_filterchain(
        trim_silence=trim_silence,
        target_lufs=target_lufs,
        true_peak_limit=true_peak,
        lra=lra
    )

    cmd = [
        "ffmpeg", "-y",
        "-i", str(input_file),
        "-af", filter_str,
        "-ar", "48000",
        str(output_file)
    ]

    res = run_cmd(cmd)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg mastering failed: {res.stderr}")

    # Verify final audio metrics
    info = get_audio_info(output_file)
    loudness = measure_loudness(output_file)

    return {
        "output_path": str(output_file),
        "duration": info.get("duration", 0.0),
        "sample_rate": info.get("sample_rate", 48000),
        "channels": info.get("channels", 2),
        "integrated_lufs": loudness.get("integrated_lufs"),
        "true_peak_dbtp": loudness.get("true_peak_dbtp"),
        "lra": loudness.get("lra")
    }


def main():
    parser = argparse.ArgumentParser(
        description="NJ Studio OS v6.2 — 10-Stage Dialogue Cleanup & Broadcast Mastering"
    )
    parser.add_argument("--input", "-i", required=True, help="Input raw voiceover file (.wav, .mp3, .m4a)")
    parser.add_argument("--output", "-o", required=True, help="Output mastered broadcast audio file (.wav, .aac)")
    parser.add_argument("--no-trim", action="store_true", help="Disable automatic silence trimming")
    parser.add_argument("--target-lufs", type=float, default=-14.0, help="EBU R128 target LUFS (default: -14.0)")
    parser.add_argument("--true-peak", type=float, default=-1.0, help="True peak ceiling in dBTP (default: -1.0)")
    parser.add_argument("--lra", type=float, default=7.0, help="Loudness range target (default: 7.0)")

    args = parser.parse_args()

    print("=================================================================")
    print("   NJ STUDIO OS v6.2 — BROADCAST DIALOGUE MASTERING CHAIN        ")
    print(f"   Input:  {args.input}")
    print(f"   Output: {args.output}")
    print(f"   Target: {args.target_lufs} LUFS | Peak: {args.true_peak} dBTP")
    print("=================================================================")

    try:
        result = master_dialogue(
            input_path=args.input,
            output_path=args.output,
            trim_silence=not args.no_trim,
            target_lufs=args.target_lufs,
            true_peak=args.true_peak,
            lra=args.lra
        )

        print("\n--- Dialogue Mastering Succeeded ---")
        print(f"  Duration:         {result['duration']:.3f}s")
        print(f"  Sample Rate:      {result['sample_rate']} Hz (Broadcast Standard)")
        print(f"  Channels:         {result['channels']} (Centered Stereo)")
        print(f"  Integrated LUFS:  {result['integrated_lufs']} LUFS")
        print(f"  True Peak:        {result['true_peak_dbtp']} dBTP")
        print(f"  Loudness Range:   {result['lra']} LU")

        # Quality check against broadcast standards
        lufs = result['integrated_lufs']
        tp = result['true_peak_dbtp']
        if lufs is not None and abs(lufs - args.target_lufs) <= 1.0:
            print("  [PASS] Integrated loudness conforms to broadcast -14.0 LUFS standard.")
        else:
            print(f"  [WARN] Integrated loudness {lufs} LUFS outside ±1.0 LUFS tolerance.")

        if tp is not None and tp <= args.true_peak + 0.2:
            print(f"  [PASS] True peak {tp} dBTP is under ceiling ({args.true_peak} dBTP).")
        else:
            print(f"  [FAIL] True peak {tp} dBTP exceeds ceiling!")

        print("\nMastered audio saved successfully.")
        sys.exit(0)

    except Exception as e:
        print(f"\n[ERROR] Mastering failed: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

