#!/usr/bin/env python3
"""
NJ STUDIO OS v6.2 — SFX ASSET INDEXER & MANIFEST GENERATOR
Location: .\\engine\\audio\\index_sfx.py

Scans local SFX vaults (including Kenney UI, Master_SFX, Nilesh_SFX):
  - Classifies audio files into 15 semantic triggers
  - Probes exact duration, sample rate, channels via ffprobe
  - Assigns recommended broadcast gain targets (-11dB to -24dB)
  - Exports engine/audio/sfx_manifest.json with verified paths
  - Identifies missing triggers for CC0 library filling
"""

import os
import sys
import json
import re
import argparse
import subprocess
from pathlib import Path

# Semantic categories & keyword patterns
SFX_TRIGGER_SPECS = {
    "sub_boom": {
        "patterns": [r"sub.?drop", r"deep.?hit", r"cinematic.?hit", r"dramatic.?impact", r"explosion", r"bass.?drop", r"boom", r"impact_synth"],
        "target_gain_db": -11.0,
        "description": "Sub-bass hits, hook slams, verdict drops, post-blackout reveals"
    },
    "whip_whoosh": {
        "patterns": [r"whoosh", r"fast.?whoosh", r"deep.?whoosh", r"swipe", r"transition", r"air.?swell", r"whoosh_synth"],
        "target_gain_db": -15.0,
        "description": "Bandpass swells for clip-path mask wipes, whip-blurs, blind slices"
    },
    "paper_rip": {
        "patterns": [r"paper.?rip", r"paper.?tear", r"tear", r"rip"],
        "target_gain_db": -14.0,
        "description": "Tactile paper-tear polygon wipes & rough document edges"
    },
    "paper_slide": {
        "patterns": [r"paper", r"slide", r"rustle", r"parchment", r"page.?turn", r"card.?fan"],
        "target_gain_db": -17.0,
        "description": "Filtered noise sweeps for court exhibit entries & document fans"
    },
    "highlighter_glide": {
        "patterns": [r"marker", r"felt", r"highlighter", r"pen", r"chalk", r"draw", r"pencil"],
        "target_gain_db": -19.0,
        "description": "Felt-tip marker glides locked to 0.65s evidence sweeps"
    },
    "keystroke_thock": {
        "patterns": [r"key", r"type", r"keystroke", r"keyboard", r"switch", r"mechanical"],
        "target_gain_db": -18.0,
        "description": "Muted PBT mechanical keystroke switches with pitch-jitter"
    },
    "mouse_click": {
        "patterns": [r"1.?click.?mouse", r"mouseclick", r"click\d*", r"mouserelease", r"button"],
        "target_gain_db": -15.0,
        "description": "15ms tactile micro-transients for UI button clicks scale(0.92)"
    },
    "toggle_snap": {
        "patterns": [r"switch\d+", r"toggle", r"snap", r"lever"],
        "target_gain_db": -16.0,
        "description": "Two-tone plastic switch snaps for UI settings toggles"
    },
    "hover_tick": {
        "patterns": [r"rollover\d*", r"tick", r"hover", r"blip", r"pop"],
        "target_gain_db": -22.0,
        "description": "Ultra-quiet pointer ticks over dock icons and list rows"
    },
    "soft_chime": {
        "patterns": [r"chime", r"bell", r"alert", r"ding", r"notification", r"success", r"coin"],
        "target_gain_db": -16.0,
        "description": "Warm double-note notification / verdict alert / milestone sound"
    },
    "stamp_thud": {
        "patterns": [r"stamp", r"thud", r"gavel", r"hammer", r"clamp", r"wood", r"deep.?hit", r"dramatic.?impact", r"cinematic.?hit"],
        "target_gain_db": -11.0,
        "description": "Heavy impact drops for verdict stamps and illegal act badges"
    },
    "reverse_suck": {
        "patterns": [r"reverse", r"suck", r"vacuum", r"riser", r"cymbal.?reverse", r"swell"],
        "target_gain_db": -15.0,
        "description": "Reverse tension risers placed 0.40s before silence drops"
    },
    "clock_tick": {
        "patterns": [r"clock", r"watch", r"second", r"timer", r"metronome"],
        "target_gain_db": -22.0,
        "description": "Rhythmic clock ticks for suspense and countdown pacing"
    },
    "digital_glitch": {
        "patterns": [r"glitch", r"dialup", r"noise", r"distortion", r"digital", r"static"],
        "target_gain_db": -16.0,
        "description": "RGB split glitches, technical anomalies, cyber bursts"
    },
    "shutter_click": {
        "patterns": [r"shutter", r"camera", r"lens", r"dslr", r"photo"],
        "target_gain_db": -16.0,
        "description": "Analog and DSLR camera shutter snaps for photo card reveals"
    }
}


import wave
from concurrent.futures import ThreadPoolExecutor

def probe_audio_file(file_path):
    """Fast probe: uses native python wave module for WAVs, fallback ffprobe for MP3s."""
    f_path = Path(file_path)
    ext = f_path.suffix.lower()

    if ext == ".wav":
        try:
            with wave.open(str(f_path), 'rb') as w:
                frames = w.getnframes()
                rate = w.getframerate()
                channels = w.getnchannels()
                dur = round(frames / float(rate), 3) if rate > 0 else 0.0
                return {
                    "duration": dur,
                    "sample_rate": rate,
                    "channels": channels,
                    "size_bytes": f_path.stat().st_size
                }
        except Exception:
            pass

    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration,size:stream=sample_rate,channels",
        "-of", "json",
        str(file_path)
    ]
    try:
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8")
        if res.returncode != 0:
            return None
        data = json.loads(res.stdout)
        stream = data.get("streams", [{}])[0]
        fmt = data.get("format", {})
        return {
            "duration": round(float(fmt.get("duration", 0.0)), 3),
            "sample_rate": int(stream.get("sample_rate", 44100)),
            "channels": int(stream.get("channels", 2)),
            "size_bytes": int(fmt.get("size", f_path.stat().st_size))
        }
    except Exception:
        return None


def classify_sfx_file(filename):
    """Matches a filename against our 15 semantic categories."""
    name_lower = filename.lower()
    matched_categories = []

    for cat, spec in SFX_TRIGGER_SPECS.items():
        for pat in spec["patterns"]:
            if re.search(pat, name_lower):
                matched_categories.append(cat)
                break

    return matched_categories


def scan_and_build_manifest(search_dirs, output_path):
    """
    Scans all audio files, categorizes them, and builds sfx_manifest.json.
    """
    manifest = {
        "engine_version": "NJ Studio OS v6.2",
        "total_files_scanned": 0,
        "total_categories": len(SFX_TRIGGER_SPECS),
        "categories": {cat: {**spec, "files": []} for cat, spec in SFX_TRIGGER_SPECS.items()},
        "unmatched_files": []
    }

    supported_exts = {".wav", ".mp3", ".ogg", ".flac", ".m4a", ".aac"}
    found_files = []

    for s_dir in search_dirs:
        dir_path = Path(s_dir).resolve()
        if not dir_path.exists():
            continue
        for root, _, files in os.walk(dir_path):
            for f in files:
                ext = Path(f).suffix.lower()
                if ext in supported_exts:
                    found_files.append(Path(root) / f)

    manifest["total_files_scanned"] = len(found_files)

    with ThreadPoolExecutor(max_workers=16) as executor:
        results = list(executor.map(probe_audio_file, found_files))

    for f_path, info in zip(found_files, results):
        if not info:
            continue

        cats = classify_sfx_file(f_path.name)
        entry = {
            "name": f_path.name,
            "path": str(f_path).replace("\\", "/"),
            "duration": info["duration"],
            "sample_rate": info["sample_rate"],
            "channels": info["channels"],
            "size_kb": round(info["size_bytes"] / 1024, 1)
        }

        if cats:
            for c in cats:
                manifest["categories"][c]["files"].append(entry)
        else:
            manifest["unmatched_files"].append(entry)

    # Save manifest JSON
    out_file = Path(output_path).resolve()
    out_file.parent.mkdir(parents=True, exist_ok=True)
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    return manifest


def main():
    parser = argparse.ArgumentParser(description="NJ Studio OS v6.2 — SFX Manifest Builder")
    parser.add_argument(
        "--dirs",
        nargs="+",
        default=[
            r".\assets\vault\sfx",
            r".\assets\sfx",
            r".\assets\new_assets"
        ],
        help="Directories to search for SFX files"
    )
    parser.add_argument(
        "--output",
        "-o",
        default=r".\engine\audio\sfx_manifest.json",
        help="Destination path for sfx_manifest.json"
    )

    args = parser.parse_args()

    print("=================================================================")
    print("   NJ STUDIO OS v6.2 — SFX ASSET INDEXER & MANIFEST BUILDER      ")
    print(f"   Target Directories: {args.dirs}")
    print(f"   Manifest Output:    {args.output}")
    print("=================================================================")

    manifest = scan_and_build_manifest(args.dirs, args.output)

    print("\n--- SFX Indexing Results by Category ---")
    missing_cats = []
    for cat, data in manifest["categories"].items():
        count = len(data["files"])
        gain = data["target_gain_db"]
        status = f"✓ {count} files" if count > 0 else "⚠ MISSING (0 files)"
        if count == 0:
            missing_cats.append(cat)
        print(f"  {cat:<18} [{gain:>5.1f} dB] : {status}")

    print(f"\n  Total Files Scanned: {manifest['total_files_scanned']}")
    print(f"  Unmatched Files:     {len(manifest['unmatched_files'])}")

    if missing_cats:
        print(f"\n[NOTICE] The following {len(missing_cats)} categories need CC0 assets or procedural synthesis:")
        for mc in missing_cats:
            print(f"    - {mc} ({SFX_TRIGGER_SPECS[mc]['description']})")
    else:
        print("\n[SUCCESS] 100% of semantic SFX categories mapped with local assets!")

    print(f"\nSaved manifest to: {args.output}")


if __name__ == "__main__":
    main()
