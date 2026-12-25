#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5.2 — UNIVERSAL LOCAL ASSET & VAULT AUTO-INDEXER
Location: .\\engine\\assets\\index_local_vault.py

Recursively scans .\\assets\\ across:
  - textures/, overlays/, motion_bgs/
  - bgm/, music/, flow_music/, sfx/
  - icons/, vectors/, cutouts/
  - 3d/, models_3d/, hdri/
  - flow/, flow_plates/
  - lottie/ animations
  - fonts/

Outputs:
  - .\\assets\\vault_index.json
  - .\\assets\\vault\\vault_index.json
Ensuring all local & newly downloaded assets are immediately queryable.
"""

import os
import sys
import json
import re
import time
from pathlib import Path
from typing import Dict, List, Any

WORKSPACE_ROOT = Path(r".").resolve()
ASSETS_DIR = WORKSPACE_ROOT / "assets"
VAULT_DIR = ASSETS_DIR / "vault"

AUDIO_EXTS = {".wav", ".mp3", ".m4a", ".flac", ".aac", ".ogg"}
VIDEO_EXTS = {".mp4", ".mov", ".webm", ".mkv"}
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".svg", ".hdr", ".exr"}
MODEL_EXTS = {".glb", ".gltf", ".obj", ".fbx", ".blend"}
LOTTIE_EXTS = {".json"}
FONT_EXTS = {".ttf", ".otf", ".woff", ".woff2"}
LUT_EXTS = {".cube", ".xmp", ".dng"}
BANNED_EXTENSIONS = {".mogrt", ".prproj", ".aep", ".ds_store"}

CLEARED_GOOGLE_FONTS = {
    "montserrat", "inter", "anton", "playfair", "cinzel",
    "jetbrainsmono", "jetbrains", "instrumentserif", "instrument",
    "syne", "spacegrotesk", "space", "caveat"
}

IGNORE_DIRS = {
    ".git", "node_modules", "cache", "renders", "__pycache__", ".vscode"
}


def categorize_file(rel_path_str: str, ext: str) -> str:
    """Assigns category based on directory structure and file extension."""
    lower_path = rel_path_str.lower().replace("\\", "/")

    if ext in AUDIO_EXTS:
        if "sfx" in lower_path or "sargam" in lower_path:
            return "sfx"
        elif "music" in lower_path or "bgm" in lower_path or "flow_music" in lower_path:
            return "bgm"
        return "audio"

    if ext in VIDEO_EXTS:
        if "animated_backdrops" in lower_path:
            return "animated_backdrops"
        elif "transition" in lower_path:
            return "transitions_video"
        elif "overlay" in lower_path or "burn" in lower_path or "light leak" in lower_path or "2dfx" in lower_path:
            return "overlay_video"
        elif "green screen" in lower_path or "vfx" in lower_path:
            return "vfx_greenscreen"
        elif "flow" in lower_path:
            return "flow_plates"
        elif "motion_bg" in lower_path or "texture background" in lower_path or "background" in lower_path:
            return "motion_background"
        return "b_roll_video"

    if ext in MODEL_EXTS:
        return "models_3d"

    if ext in FONT_EXTS:
        return "fonts"

    if ext in LUT_EXTS:
        return "color_luts"

    if ext in IMAGE_EXTS:
        if "vault/backdrops/" in lower_path or lower_path.startswith("backdrops/"):
            return "master_backdrops"
        elif "vault/styleframes/" in lower_path or lower_path.startswith("styleframes/"):
            return "master_styleframes"
        elif "icon" in lower_path or "vector" in lower_path or ext == ".svg":
            return "icons_vectors"
        elif "cutout" in lower_path or "face png" in lower_path or "silhouette" in lower_path:
            return "cutouts"
        elif "emoji" in lower_path:
            return "emojis"
        elif "hand" in lower_path:
            return "3d_hands"
        elif "graph" in lower_path or "thumbnail" in lower_path or "style_ref" in lower_path:
            return "style_references"
        elif "texture" in lower_path or "halftone" in lower_path or "paper" in lower_path:
            return "textures"
        elif "hdri" in lower_path:
            return "hdri"
        return "images"

    if ext == ".json":
        if "lottie" in lower_path or "animation" in lower_path:
            return "lottie"
        return "metadata"

    return "misc"


def index_vault():
    """Main scanning and indexing routine."""
    print("=================================================================")
    print("   NJ STUDIO OS v6.5.2 — UNIVERSAL ASSET VAULT AUTO-INDEXER     ")
    print(f"   Root Target: {ASSETS_DIR}")
    print("=================================================================")

    if not ASSETS_DIR.exists():
        print(f"[ERROR] Assets directory does not exist: {ASSETS_DIR}")
        sys.exit(1)

    start_time = time.time()
    indexed_items: List[Dict[str, Any]] = []
    category_counts: Dict[str, int] = {}

    for root, dirs, files in os.walk(ASSETS_DIR):
        # Filter out ignored directories
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS and not d.startswith(".")]

        root_path = Path(root)
        for f in files:
            file_path = root_path / f
            ext = file_path.suffix.lower()

            # Skip large index files themselves to avoid recursive bloat
            if f in ("vault_index.json", "sfx_manifest.json"):
                continue

            # Strictly ignore Adobe .mogrt/.prproj/.aep files and .ds_store
            if ext in BANNED_EXTENSIONS:
                continue

            rel_to_assets = file_path.relative_to(ASSETS_DIR).as_posix()
            lower_rel = rel_to_assets.lower()

            # Strictly ignore uncleared fonts from 1 Editing Pack (enforce cleared Google Fonts only)
            if ext in FONT_EXTS:
                if "1 editing pack" in lower_rel:
                    continue
                font_clean_name = re.sub(r"[^a-z0-9]", "", file_path.stem.lower())
                is_cleared = any(clean_k in font_clean_name for clean_k in CLEARED_GOOGLE_FONTS)
                if not is_cleared:
                    continue

            try:
                stat = file_path.stat()
                size_bytes = stat.st_size
                rel_to_workspace = file_path.relative_to(WORKSPACE_ROOT).as_posix()
                category = categorize_file(rel_to_assets, ext)

                category_counts[category] = category_counts.get(category, 0) + 1

                indexed_items.append({
                    "name": file_path.stem,
                    "filename": f,
                    "extension": ext,
                    "category": category,
                    "relative_path": rel_to_workspace,
                    "assets_path": rel_to_assets,
                    "absolute_path": file_path.as_posix(),
                    "size_bytes": size_bytes,
                    "size_kb": round(size_bytes / 1024.0, 1),
                    "last_modified": int(stat.st_mtime)
                })
            except Exception as e:
                print(f"  [WARN] Failed to index {file_path.name}: {e}")

    # Build Master Index Object
    index_payload = {
        "version": "6.5.2",
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "total_assets": len(indexed_items),
        "category_counts": category_counts,
        "assets": indexed_items
    }

    # Save to assets/vault_index.json
    out_file1 = ASSETS_DIR / "vault_index.json"
    with open(out_file1, "w", encoding="utf-8") as f:
        json.dump(index_payload, f, indent=2)

    # Save mirror to assets/vault/vault_index.json
    VAULT_DIR.mkdir(parents=True, exist_ok=True)
    out_file2 = VAULT_DIR / "vault_index.json"
    with open(out_file2, "w", encoding="utf-8") as f:
        json.dump(index_payload, f, indent=2)

    elapsed = time.time() - start_time
    print(f"\n[PASS] Indexed {len(indexed_items)} total assets in {elapsed:.2f}s!")
    print("\n--- Category Breakdown ---")
    for cat, count in sorted(category_counts.items(), key=lambda x: -x[1]):
        print(f"  * {cat.ljust(22)}: {count} assets")

    print(f"\nIndex outputs generated:")
    print(f"  1. {out_file1}")
    print(f"  2. {out_file2}")
    print("=================================================================\n")
    return index_payload


if __name__ == "__main__":
    index_vault()

