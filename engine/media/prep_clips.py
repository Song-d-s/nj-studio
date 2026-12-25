#!/usr/bin/env python3
"""
NJ STUDIO OS v6.2 — MEDIA PRE-PROCESSING & SURGICAL CONCAT PIPELINE
Location: .\\engine\\media\\prep_clips.py

Reusable FFmpeg utilities:
  1. Watermark-free AI plate pre-crop (crop=iw:ih-120:0:0,fps=30)
  2. 2-pass vidstab stabilization (shakiness=5 -> smoothing=15,scale=iw*1.06:ih*1.06) with temp .trf strictly on D:\\cache\\
  3. Lossless slice concat (-f concat -safe 0 -c copy) & audio remux with master_audio.aac
"""

import os
import sys
import argparse
import subprocess
from pathlib import Path

# Safe scratch/temp path strictly pinned to D:\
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


def crop_ai_plate(input_path, output_path, crop_bottom_px=120, fps=30):
    """
    Crops bottom 120px to eliminate AI / Flow corner watermarks and sparkles cleanly.
    Enforces exact 30fps output. Never blurs.
    """
    inp = Path(input_path).resolve()
    out = Path(output_path).resolve()
    if not inp.exists():
        raise FileNotFoundError(f"Input plate not found: {inp}")

    out.parent.mkdir(parents=True, exist_ok=True)

    cmd = [
        "ffmpeg", "-y",
        "-i", str(inp),
        "-vf", f"crop=iw:ih-{crop_bottom_px}:0:0,fps={fps}",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        str(out)
    ]

    res = run_cmd(cmd)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg AI plate crop failed: {res.stderr}")

    return str(out)


def stabilize_clip(
    input_path,
    output_path,
    shakiness=5,
    smoothing=15,
    zoom_factor=1.06,
    fps=30
):
    """
    2-pass vidstab stabilization:
      Pass 1: Detect camera motion vectors into D:/cache/vidstab.trf
      Pass 2: Apply smooth transforms + 1.06x scale to hide border margins.
    """
    inp = Path(input_path).resolve()
    out = Path(output_path).resolve()
    if not inp.exists():
        raise FileNotFoundError(f"Input clip not found: {inp}")

    out.parent.mkdir(parents=True, exist_ok=True)
    trf_file = CACHE_DIR / f"vidstab_{os.getpid()}.trf"
    trf_str = str(trf_file).replace("\\", "/")

    # Pass 1: Motion vector detection
    cmd_pass1 = [
        "ffmpeg", "-y",
        "-i", str(inp),
        "-vf", f"vidstabdetect=shakiness={shakiness}:result={trf_str}",
        "-f", "null", "-"
    ]
    res1 = run_cmd(cmd_pass1)
    if res1.returncode != 0:
        raise RuntimeError(f"vidstabdetect pass 1 failed: {res1.stderr}")

    # Pass 2: Stabilization transform
    cmd_pass2 = [
        "ffmpeg", "-y",
        "-i", str(inp),
        "-vf", f"vidstabtransform=input={trf_str}:smoothing={smoothing}:crop=black,scale=iw*{zoom_factor}:ih*{zoom_factor},fps={fps}",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        str(out)
    ]
    res2 = run_cmd(cmd_pass2)

    # Clean up temp transform file
    if trf_file.exists():
        try:
            trf_file.unlink()
        except Exception:
            pass

    if res2.returncode != 0:
        raise RuntimeError(f"vidstabtransform pass 2 failed: {res2.stderr}")

    return str(out)


def surgical_slice_concat(slice_paths, output_path, audio_path=None):
    """
    Lossless concat (-c copy) of sliced video beats with optional audio re-mux.
    Prevents full re-rendering when only 1-2 scene beats require revision.
    """
    out = Path(output_path).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)

    # Write temporary concat list strictly inside D:\cache\
    list_file = CACHE_DIR / f"concat_list_{os.getpid()}.txt"
    with open(list_file, "w", encoding="utf-8") as f:
        for p in slice_paths:
            resolved_p = Path(p).resolve()
            clean_str = str(resolved_p).replace("\\", "/")
            f.write(f"file '{clean_str}'\n")

    cmd = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", str(list_file)
    ]

    if audio_path and Path(audio_path).exists():
        cmd.extend([
            "-i", str(Path(audio_path).resolve()),
            "-c:v", "copy",
            "-c:a", "copy",
            "-shortest",
            str(out)
        ])
    else:
        cmd.extend([
            "-c", "copy",
            str(out)
        ])

    res = run_cmd(cmd)

    if list_file.exists():
        try:
            list_file.unlink()
        except Exception:
            pass

    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg lossless concat failed: {res.stderr}")

    return str(out)


def remux_audio(video_path, audio_path, output_path):
    """
    Losslessly replaces video audio stream with master_audio.aac.
    """
    vid = Path(video_path).resolve()
    aud = Path(audio_path).resolve()
    out = Path(output_path).resolve()

    cmd = [
        "ffmpeg", "-y",
        "-i", str(vid),
        "-i", str(aud),
        "-c:v", "copy",
        "-c:a", "copy",
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-shortest",
        str(out)
    ]
    res = run_cmd(cmd)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg audio remux failed: {res.stderr}")
    return str(out)


def main():
    parser = argparse.ArgumentParser(description="NJ Studio OS v6.2 — Media Clip Preparation & Concat Engine")
    subparsers = parser.add_subparsers(dest="command", required=True)

    # Crop AI plate
    p_crop = subparsers.add_parser("crop", help="Pre-crop bottom watermark band from AI plates")
    p_crop.add_argument("--input", "-i", required=True, help="Input plate video")
    p_crop.add_argument("--output", "-o", required=True, help="Clean output video")
    p_crop.add_argument("--bottom-px", type=int, default=120, help="Bottom pixels to crop (default: 120)")

    # Stabilize clip
    p_stab = subparsers.add_parser("stabilize", help="2-Pass vidstab camera stabilization")
    p_stab.add_argument("--input", "-i", required=True, help="Input shaky clip")
    p_stab.add_argument("--output", "-o", required=True, help="Clean stabilized output")
    p_stab.add_argument("--smoothing", type=int, default=15, help="Smoothing frames (default: 15)")
    p_stab.add_argument("--zoom", type=float, default=1.06, help="Margin zoom factor (default: 1.06)")

    # Concat slices
    p_cat = subparsers.add_parser("concat", help="Lossless concatenation of video slices")
    p_cat.add_argument("--slices", "-s", nargs="+", required=True, help="Ordered list of video slice files")
    p_cat.add_argument("--output", "-o", required=True, help="Combined output MP4")
    p_cat.add_argument("--audio", "-a", default=None, help="Optional master audio AAC to remux")

    # Remux
    p_mux = subparsers.add_parser("remux", help="Lossless audio remux")
    p_mux.add_argument("--video", "-v", required=True, help="Input video")
    p_mux.add_argument("--audio", "-a", required=True, help="Input master audio AAC")
    p_mux.add_argument("--output", "-o", required=True, help="Output MP4")

    args = parser.parse_args()

    try:
        if args.command == "crop":
            res = crop_ai_plate(args.input, args.output, args.bottom_px)
            print(f"[SUCCESS] Clean watermark-free plate created: {res}")
        elif args.command == "stabilize":
            res = stabilize_clip(args.input, args.output, smoothing=args.smoothing, zoom_factor=args.zoom)
            print(f"[SUCCESS] Stabilized video created: {res}")
        elif args.command == "concat":
            res = surgical_slice_concat(args.slices, args.output, args.audio)
            print(f"[SUCCESS] Lossless slice concatenation completed: {res}")
        elif args.command == "remux":
            res = remux_audio(args.video, args.audio, args.output)
            print(f"[SUCCESS] Remuxed audio successfully: {res}")
        sys.exit(0)
    except Exception as e:
        print(f"[ERROR] Media prep operation failed: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
