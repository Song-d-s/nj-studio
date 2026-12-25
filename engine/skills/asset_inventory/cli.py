#!/usr/bin/env python3
"""
Asset Inventory CLI - NJ Studio OS v13.3
Scans asset vault and produces deduplicated manifest with metadata.
"""
import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path
from typing import Dict, Any, List, Optional
import mimetypes


MEDIA_EXTENSIONS = {".mp4", ".mov", ".webm", ".mkv", ".avi", ".mp3", ".wav", ".flac", ".ogg", ".aac", ".m4a"}
IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tiff", ".svg"}
ALL_EXTENSIONS = MEDIA_EXTENSIONS | IMAGE_EXTENSIONS


def compute_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest()


def ffprobe_info(path: Path) -> Dict[str, Any]:
    """Get media info via ffprobe."""
    try:
        cmd = [
            "ffprobe", "-v", "quiet", "-print_format", "json",
            "-show_format", "-show_streams", str(path)
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if result.returncode == 0:
            return json.loads(result.stdout)
    except Exception:
        pass
    return {}


def get_media_metadata(path: Path, ffprobe_data: Dict[str, Any]) -> Dict[str, Any]:
    meta = {"duration": None, "width": None, "height": None, "codec": None, "fps": None, "bitrate": None}
    fmt = ffprobe_data.get("format", {})
    meta["duration"] = float(fmt.get("duration", 0)) if fmt.get("duration") else None
    meta["bitrate"] = int(fmt.get("bit_rate", 0)) if fmt.get("bit_rate") else None

    for stream in ffprobe_data.get("streams", []):
        if stream.get("codec_type") == "video":
            meta["width"] = stream.get("width")
            meta["height"] = stream.get("height")
            meta["codec"] = stream.get("codec_name")
            r = stream.get("r_frame_rate", "0/1")
            if "/" in r:
                num, den = r.split("/")
                meta["fps"] = round(int(num) / int(den), 2) if int(den) > 0 else None
            break
    return meta


def scan_directory(root: Path, include_cache: bool = False) -> List[Dict[str, Any]]:
    assets = []
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        if not include_cache and "cache" in path.parts:
            continue
        if path.suffix.lower() not in ALL_EXTENSIONS and path.suffix:
            continue

        stat = path.stat()
        rel_path = path.relative_to(root)

        entry = {
            "path": str(rel_path),
            "absolutePath": str(path),
            "size": stat.st_size,
            "mtime": stat.st_mtime,
            "extension": path.suffix.lower(),
            "mimeType": mimetypes.guess_type(str(path))[0],
            "sha256": compute_sha256(path),
        }

        if path.suffix.lower() in MEDIA_EXTENSIONS:
            ffprobe_data = ffprobe_info(path)
            entry["media"] = get_media_metadata(path, ffprobe_data)
            entry["ffprobe"] = ffprobe_data

        assets.append(entry)

    return assets


def find_duplicates(assets: List[Dict[str, Any]]) -> List[List[Dict[str, Any]]]:
    """Group assets by hash."""
    by_hash: Dict[str, List[Dict[str, Any]]] = {}
    for asset in assets:
        h = asset["sha256"]
        by_hash.setdefault(h, []).append(asset)
    return [group for group in by_hash.values() if len(group) > 1]


def tag_style_pack(assets: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Tag assets with likely style pack based on path/name."""
    style_keywords = {
        "obsidian": ["obsidian", "noir", "dark", "titanium"],
        "gold": ["gold", "luxury", "velvet", "magnate"],
        "cyber": ["cyber", "hud", "voltage", "neon", "phonk"],
        "paper": ["paper", "tactile", "collage", "warm", "editorial"],
        "brutalist": ["brutalist", "swiss", "grid", "concrete"],
        "apple": ["apple", "glass", "bento", "liquid", "keynote"],
        "chalkboard": ["chalk", "chalkboard", "handdrawn", "sketch"],
        "halftone": ["halftone", "comic", "pop", "retro"],
    }

    for asset in assets:
        path_lower = asset["path"].lower()
        tags = []
        for style, keywords in style_keywords.items():
            if any(k in path_lower for k in keywords):
                tags.append(style)
        asset["styleTags"] = tags
    return assets


def main():
    parser = argparse.ArgumentParser(
        description="Asset Inventory - NJ Studio OS v13.3",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python -m engine.skills.asset_inventory.cli --root assets --output vault_index.json
  python -m engine.skills.asset_inventory.cli --root public --include-cache --dedupe --output manifest.json
        """
    )
    parser.add_argument("--root", "-r", required=True, help="Root directory to scan")
    parser.add_argument("--output", "-o", required=True, help="Output manifest JSON")
    parser.add_argument("--include-cache", action="store_true", help="Include cache directories")
    parser.add_argument("--dedupe", action="store_true", help="Report duplicate groups")
    args = parser.parse_args()

    root = Path(args.root)
    if not root.exists():
        print(f"Error: Root not found: {root}", file=sys.stderr)
        sys.exit(2)

    print(f"Scanning {root}...")
    assets = scan_directory(root, args.include_cache)
    print(f"Found {len(assets)} assets")

    assets = tag_style_pack(assets)

    duplicates = find_duplicates(assets) if args.dedupe else []

    manifest = {
        "root": str(root),
        "assetCount": len(assets),
        "duplicateGroups": len(duplicates),
        "assets": assets,
        "duplicates": duplicates if args.dedupe else []
    }

    Path(args.output).write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Manifest written to {args.output}")
    if duplicates:
        print(f"Duplicate groups found: {len(duplicates)}")


if __name__ == "__main__":
    main()