"""
NJ Studio OS v10.0 ("Director Engine") - Brand Icons, Plates & Textures Syncer
Scans assets/brand_icons/, converts any .icns to 512x512 .png via Pillow,
normalizes URL-safe filenames into Remotion public/brand_icons/, syncs
assets/plates/ and assets/textures/ into public/plates/ and public/textures/,
and writes assets/brand_icons_index.json.
"""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path
from typing import Dict

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
ASSETS_DIR = WORKSPACE_ROOT / "assets"
PUBLIC_DIR = WORKSPACE_ROOT / "public"

BRAND_ICONS_SRC = ASSETS_DIR / "brand_icons"
PLATES_SRC = ASSETS_DIR / "plates"
TEXTURES_SRC = ASSETS_DIR / "textures"

BRAND_ICONS_DST = PUBLIC_DIR / "brand_icons"
PLATES_DST = PUBLIC_DIR / "plates"
TEXTURES_DST = PUBLIC_DIR / "textures"

INDEX_OUT = ASSETS_DIR / "brand_icons_index.json"
ALLOWED_EXTS = {".svg", ".png", ".webp", ".jpg", ".jpeg"}


def _slugify(stem: str) -> str:
    s = stem.strip().lower()
    s = re.sub(r"[^a-z0-9]+", "_", s)
    s = re.sub(r"_+", "_", s).strip("_")
    return s


def _canonical_base(slug: str) -> str:
    """Derive a clean brand key like 'claude', 'google', 'instagram', 'whatsapp'."""
    base = slug
    for suffix in (
        "_wordmark_icon_light",
        "_wordmark_icon_dark",
        "_wordmark_light",
        "_wordmark_dark",
        "_wordmark_icon",
        "_wordmark",
        "_ai_icon",
        "_icon",
        "_light",
        "_dark",
    ):
        if base.endswith(suffix):
            base = base[: -len(suffix)]
            break
    # Map common aliases (e.g., claude_ai -> claude)
    aliases = {
        "claude_ai": "claude",
    }
    return aliases.get(base, base)


def _sync_dir(src_dir: Path, dst_dir: Path, exts: set[str]) -> int:
    dst_dir.mkdir(parents=True, exist_ok=True)
    copied = 0
    if not src_dir.exists():
        return copied
    for item in sorted(src_dir.iterdir()):
        if not item.is_file() or item.suffix.lower() not in exts:
            continue
        target = dst_dir / item.name
        if not target.exists() or target.stat().st_size != item.stat().st_size:
            shutil.copy2(item, target)
            copied += 1
    return copied


def _convert_icns_to_png(icns_path: Path, out_png: Path) -> bool:
    try:
        from PIL import Image
    except ImportError:
        return False
    with Image.open(icns_path) as img:
        rgba = img.convert("RGBA").resize((512, 512), Image.Resampling.LANCZOS)
        rgba.save(out_png, format="PNG")
    return True


def index_all() -> dict:
    BRAND_ICONS_DST.mkdir(parents=True, exist_ok=True)
    brands: Dict[str, Dict[str, str]] = {}
    by_key: Dict[str, str] = {}

    if BRAND_ICONS_SRC.exists():
        for src in sorted(BRAND_ICONS_SRC.iterdir()):
            if not src.is_file():
                continue
            ext = src.suffix.lower()
            slug = _slugify(src.stem)

            if ext == ".icns":
                dst_name = f"{slug}.png"
                dst_path = BRAND_ICONS_DST / dst_name
                if not _convert_icns_to_png(src, dst_path):
                    continue
                rel_path = f"brand_icons/{dst_name}"
            elif ext in ALLOWED_EXTS:
                dst_name = f"{slug}{ext}"
                dst_path = BRAND_ICONS_DST / dst_name
                if not dst_path.exists() or dst_path.stat().st_size != src.stat().st_size:
                    shutil.copy2(src, dst_path)
                rel_path = f"brand_icons/{dst_name}"
            else:
                continue

            by_key[slug] = rel_path
            base = _canonical_base(slug)
            entry = brands.setdefault(base, {})

            if "wordmark" in slug:
                if "dark" in slug:
                    entry["wordmark_dark"] = rel_path
                    by_key.setdefault(f"{base}_wordmark_dark", rel_path)
                elif "light" in slug:
                    entry["wordmark_light"] = rel_path
                    by_key.setdefault(f"{base}_wordmark_light", rel_path)
                if "wordmark" not in entry:
                    entry["wordmark"] = rel_path
                by_key.setdefault(f"{base}_wordmark", rel_path)
            else:
                if "icon" not in entry or ext == ".svg":
                    entry["icon"] = rel_path
                by_key.setdefault(base, rel_path)

    plates_synced = _sync_dir(PLATES_SRC, PLATES_DST, ALLOWED_EXTS)
    textures_synced = _sync_dir(TEXTURES_SRC, TEXTURES_DST, ALLOWED_EXTS)

    payload = {
        "version": "10.0",
        "total_icons": len(by_key),
        "total_brands": len(brands),
        "plates_synced": plates_synced,
        "textures_synced": textures_synced,
        "brands": brands,
        "by_key": by_key,
    }
    INDEX_OUT.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


if __name__ == "__main__":
    result = index_all()
    print(
        f"[index_brand_icons] Indexed {result['total_brands']} brands "
        f"({result['total_icons']} keys) -> {INDEX_OUT}"
    )
    print(
        f"[index_brand_icons] Synced plates={result['plates_synced']}, "
        f"textures={result['textures_synced']} into {PUBLIC_DIR}"
    )
