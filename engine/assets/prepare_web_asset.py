#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5.2 — HYGIENE & BROWSER-READY CODEC BRIDGE
Location: .\\engine\\assets\\prepare_web_asset.py

Converts raw studio assets (.mov with ProRes/Alpha, .mkv overlays) into browser-safe,
hardware-accelerated formats for Remotion (<OffthreadVideo>) and HyperFrames:
  1. Alpha VFX (e.g. CinePacks 2DFX, cutout transitions, alpha bursts):
     Transcodes to VP9 WebM with alpha channel (-c:v libvpx-vp9 -pix_fmt yuva420p).
  2. Screen-Blend / Background Overlays (e.g. LIGHT LEAKS, Overlays Video, textures):
     Transcodes to fast High-Profile H.264 MP4 (-c:v libx264 -pix_fmt yuv420p -crf 18).
  3. Caches converted files inside .\\cache\\web_assets\\ using a
     fast hash key so every asset is transcoded at most ONCE.
"""

import os
import sys
import json
import hashlib
import argparse
import subprocess
from pathlib import Path
from typing import Optional, Tuple, List, Dict, Any
from concurrent.futures import ThreadPoolExecutor, as_completed

WORKSPACE_ROOT = Path(r".").resolve()
CACHE_DIR = WORKSPACE_ROOT / "cache" / "web_assets"


def get_asset_hash(file_path: Path) -> str:
    """Generates a fast unique hash based on file size, mtime, and first 64KB."""
    stat = file_path.stat()
    hasher = hashlib.md5()
    hasher.update(str(stat.st_size).encode())
    hasher.update(str(stat.st_mtime).encode())
    try:
        with open(file_path, "rb") as f:
            chunk = f.read(65536)
            hasher.update(chunk)
    except Exception:
        pass
    return hasher.hexdigest()[:12]


def probe_video_stream(file_path: Path) -> Tuple[str, bool]:
    """Probes video codec and checks if an alpha channel exists."""
    cmd = [
        "ffprobe", "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=codec_name,pix_fmt",
        "-of", "json",
        str(file_path)
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8")
    if res.returncode != 0:
        return "unknown", False

    try:
        data = json.loads(res.stdout)
        stream = data.get("streams", [{}])[0]
        codec = stream.get("codec_name", "").lower()
        pix_fmt = stream.get("pix_fmt", "").lower()
        has_alpha = ("a" in pix_fmt or "rgba" in pix_fmt or "yuva" in pix_fmt or "prores" in codec)
        return codec, has_alpha
    except Exception:
        return "unknown", False


def prepare_web_asset(source_path: str, mode: str = "auto") -> Path:
    """
    Ensures the source video is 100% browser-safe and returns cached web asset Path.
    """
    src_file = Path(source_path).resolve()
    if not src_file.exists():
        raise FileNotFoundError(f"Source asset not found: {src_file}")

    ext = src_file.suffix.lower()
    lower_path = str(src_file).lower().replace("\\", "/")

    # If already a web-safe .mp4 or .webm without need for conversion
    if ext == ".mp4" and "overlay" not in lower_path and "leak" not in lower_path and "transition" not in lower_path:
        # Check if already yuv420p
        codec, has_alpha = probe_video_stream(src_file)
        if codec == "h264" and not has_alpha:
            return src_file

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_key = get_asset_hash(src_file)

    # Determine conversion mode
    if mode == "auto":
        # Check if alpha is required
        if "2dfx" in lower_path or "alpha" in lower_path or "cutout" in lower_path or "greenscreen" in lower_path:
            mode = "alpha"
        elif "light leak" in lower_path or "overlay" in lower_path or "burn" in lower_path:
            mode = "screen"
        else:
            _, has_alpha = probe_video_stream(src_file)
            mode = "alpha" if has_alpha else "screen"

    clean_stem = "".join(c if c.isalnum() or c in "-_" else "_" for c in src_file.stem)

    if mode == "alpha":
        dest_file = CACHE_DIR / f"{clean_stem}_{cache_key}.webm"
        if dest_file.exists() and dest_file.stat().st_size > 0:
            return dest_file

        print(f"  [Transcode] Converting Alpha Asset to VP9 WebM: {src_file.name} -> {dest_file.name}...")
        cmd = [
            "ffmpeg", "-y",
            "-i", str(src_file),
            "-vf", "scale=1080:-2",
            "-c:v", "libvpx-vp9",
            "-pix_fmt", "yuva420p",
            "-b:v", "2M",
            "-auto-alt-ref", "0",
            "-an",
            str(dest_file)
        ]
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8")
        if res.returncode != 0:
            raise RuntimeError(f"VP9 transcode failed for {src_file.name}: {res.stderr}")

        print(f"  [PASS] Cached VP9 Alpha WebM ({dest_file.stat().st_size / 1024:.1f} KB): {dest_file.name}")
        return dest_file

    else:
        # mode == "screen" or standard H.264
        dest_file = CACHE_DIR / f"{clean_stem}_{cache_key}.mp4"
        if dest_file.exists() and dest_file.stat().st_size > 0:
            return dest_file

        print(f"  [Transcode] Converting Overlay Asset to H.264 MP4: {src_file.name} -> {dest_file.name}...")
        cmd = [
            "ffmpeg", "-y",
            "-i", str(src_file),
            "-vf", "scale=1080:-2",
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-crf", "18",
            "-preset", "fast",
            "-an",
            str(dest_file)
        ]
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8")
        if res.returncode != 0:
            raise RuntimeError(f"H.264 transcode failed for {src_file.name}: {res.stderr}")

        print(f"  [PASS] Cached H.264 MP4 ({dest_file.stat().st_size / 1024:.1f} KB): {dest_file.name}")
        return dest_file


def find_all_raw_video_assets() -> List[Path]:
    """Finds all raw .mov and .mkv video assets across assets/new_assets and assets/vault."""
    assets_dir = WORKSPACE_ROOT / "assets"
    targets: List[Path] = []
    
    # Priority folders
    priority_dirs = [
        assets_dir / "new_assets" / "LIGHT LEAKS",
        assets_dir / "new_assets" / "Premium transitions",
        assets_dir / "new_assets" / "CinePacks 2DFX Free Sample Pack",
        assets_dir / "new_assets" / "Overlays Video",
        assets_dir / "new_assets" / "1 Editing Pack",
        assets_dir / "vault",
    ]
    
    seen = set()
    for d in priority_dirs:
        if d.exists():
            for f in d.rglob("*"):
                if f.is_file() and f.suffix.lower() in {".mov", ".mkv"}:
                    p_str = f.resolve().as_posix()
                    if p_str not in seen:
                        seen.add(p_str)
                        targets.append(f)
                        
    return targets


def batch_prebake_all_assets(max_workers: int = 4) -> Dict[str, Any]:
    """
    Pre-bakes all .mov and .mkv assets into browser-ready MP4 / VP9 WebM files in cache/web_assets/.
    """
    raw_files = find_all_raw_video_assets()
    print("=================================================================")
    print("   NJ STUDIO OS v6.5.2 — BROWSER ASSET PRE-BAKE ENGINE          ")
    print(f"   Target: Pre-caching {len(raw_files)} raw video assets...")
    print(f"   Cache Directory: {CACHE_DIR}")
    print("=================================================================")

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    results = {"total": len(raw_files), "cached": 0, "failed": 0, "details": []}

    def process_file(src: Path):
        try:
            cached_path = prepare_web_asset(str(src))
            return True, src.name, cached_path.name
        except Exception as e:
            return False, src.name, str(e)

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {executor.submit(process_file, f): f for f in raw_files}
        for idx, fut in enumerate(as_completed(futures), start=1):
            success, src_name, result = fut.result()
            if success:
                results["cached"] += 1
                print(f"  [{idx}/{len(raw_files)}] [PASS] Pre-baked: {src_name} -> {result}")
            else:
                results["failed"] += 1
                print(f"  [{idx}/{len(raw_files)}] [FAIL] Error on {src_name}: {result}")
            results["details"].append({"file": src_name, "success": success, "result": result})

    print("\n=================================================================")
    print(f"   PRE-BAKE COMPLETE: {results['cached']}/{results['total']} cached successfully.")
    if results['failed'] > 0:
        print(f"   Warnings: {results['failed']} files failed transcode.")
    print("=================================================================\n")
    return results


def main():
    parser = argparse.ArgumentParser(description="Prepare browser-ready video asset (.webm / .mp4)")
    parser.add_argument("--input", help="Input video file path (.mov, .mkv, .mp4)")
    parser.add_argument("--mode", choices=["auto", "alpha", "screen"], default="auto", help="Conversion mode")
    parser.add_argument("--batch-all", action="store_true", help="Pre-bake all raw .mov and .mkv assets")
    parser.add_argument("--workers", type=int, default=4, help="Number of worker threads (default: 4)")
    args = parser.parse_args()

    if args.batch_all:
        batch_prebake_all_assets(max_workers=args.workers)
        return

    if not args.input:
        parser.error("Either --input or --batch-all must be provided.")

    out_path = prepare_web_asset(args.input, mode=args.mode)
    print(f"OUTPUT_PATH={out_path.as_posix()}")


if __name__ == "__main__":
    main()

