"""
NJ Studio OS v10.2 ("Director Engine + 2026 Viral Motion + AI UGC Studio")
Unified Master Asset Catalog & Expansion Sync.

Scans all old and new asset folders inside .\\assets\\ into
assets/master_asset_catalog.json, syncs web-safe files into Remotion public/,
merges plate manifests (including Studio Display, MacBook, and Retro CRT screenRects),
and re-indexes BGM + 3-pool SFX vaults.
"""
from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
from index_brand_icons import index_all as index_brand_icons_and_plates  # noqa: E402

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
ASSETS_DIR = WORKSPACE_ROOT / "assets"
PUBLIC_DIR = WORKSPACE_ROOT / "public"

CATALOG_OUT = ASSETS_DIR / "master_asset_catalog.json"
PLATES_MANIFEST = ASSETS_DIR / "plates_manifest.json"
EXPANSION_PLATES_MANIFEST = ASSETS_DIR / "expansion_plates_manifest.json"
BGM_VAULT_INDEX = ASSETS_DIR / "audio" / "bgm_vault_index.json"
UNIFIED_SFX_INDEX = ASSETS_DIR / "audio" / "unified_sfx_index.json"

WEB_IMAGE_EXTS = {".svg", ".png", ".webp", ".jpg", ".jpeg"}
WEB_MEDIA_EXTS = WEB_IMAGE_EXTS | {".mp4", ".webm", ".json", ".glb", ".gltf"}
AUDIO_EXTS = {".mp3", ".wav", ".m4a", ".ogg", ".flac"}
BANNED_SFX_KEYWORDS = ("sci-fi", "scifi", "laser", "chirp", "alien", "clash-royale", "clash royale")


def _slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")


def _detect_dark_screen_rect(img_path: Path) -> Optional[Dict[str, int]]:
    """Auto-detect central dark screen bounding box for device plates."""
    try:
        from PIL import Image
        import numpy as np
    except ImportError:
        return None
    if not img_path.exists():
        return None
    with Image.open(img_path) as im:
        rgb = im.convert("RGB")
        w, h = rgb.size
        arr = np.asarray(rgb, dtype=np.float32)
        lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
        # Search central region for near-black screen pixels
        y0, y1 = int(h * 0.12), int(h * 0.85)
        x0, x1 = int(w * 0.15), int(w * 0.85)
        sub = lum[y0:y1, x0:x1] < 24.0
        ys, xs = np.where(sub)
        if len(xs) < 5000:
            return None
        return {
            "x": int(x0 + xs.min()),
            "y": int(y0 + ys.min()),
            "w": int(xs.max() - xs.min()),
            "h": int(ys.max() - ys.min()),
        }


def _sync_tree(src_dir: Path, dst_dir: Path, allowed_exts: set[str], prefix: str) -> List[Dict[str, Any]]:
    items: List[Dict[str, Any]] = []
    if not src_dir.exists():
        return items
    for src in sorted(src_dir.rglob("*")):
        if not src.is_file() or src.suffix.lower() not in allowed_exts:
            continue
        rel = src.relative_to(src_dir)
        dst = dst_dir / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if not dst.exists() or dst.stat().st_size != src.stat().st_size:
            shutil.copy2(src, dst)
        public_rel = f"{prefix}/{rel.as_posix()}"
        items.append({
            "key": _slug(src.stem),
            "name": src.name,
            "path": public_rel,
            "ext": src.suffix.lower(),
            "bytes": src.stat().st_size,
        })
    return items


def _merge_plates_manifest() -> Dict[str, Any]:
    base_data: Dict[str, Any] = {"version": "OS v10.2", "plates": [], "textures": []}
    if PLATES_MANIFEST.exists():
        base_data = json.loads(PLATES_MANIFEST.read_text(encoding="utf-8"))

    by_file: Dict[str, Dict[str, Any]] = {
        p["file"]: dict(p) for p in base_data.get("plates", []) if "file" in p
    }

    if EXPANSION_PLATES_MANIFEST.exists():
        exp_data = json.loads(EXPANSION_PLATES_MANIFEST.read_text(encoding="utf-8"))
        for p in exp_data.get("plates", []):
            f = p.get("file")
            if f:
                merged = dict(by_file.get(f, {}))
                merged.update(p)
                by_file[f] = merged

    # Ensure all 13 plates in assets/plates/ are registered
    plates_dir = ASSETS_DIR / "plates"
    if plates_dir.exists():
        for p_file in sorted(plates_dir.iterdir()):
            if not p_file.is_file() or p_file.suffix.lower() not in WEB_IMAGE_EXTS:
                continue
            rel = f"plates/{p_file.name}"
            entry = by_file.setdefault(rel, {
                "file": rel,
                "width": 1080 if "9x16" in p_file.name else 1920,
                "height": 1920 if "9x16" in p_file.name else 1080,
                "category": "expansion",
                "description": p_file.stem.replace("_", " "),
            })
            # Auto-detect screenRect for device plates if missing
            if any(k in p_file.name for k in ("studio_display", "macbook", "retro_crt")) and "screenRect" not in entry:
                rect = _detect_dark_screen_rect(p_file)
                if rect:
                    entry["screenRect"] = rect

    base_data["version"] = "OS v10.2"
    base_data["plates"] = [by_file[k] for k in sorted(by_file.keys())]
    PLATES_MANIFEST.write_text(json.dumps(base_data, indent=2), encoding="utf-8")
    return base_data


def _reindex_bgm() -> Dict[str, Any]:
    existing: Dict[str, Any] = {"version": "10.2", "total_tracks": 0, "profiles": {}, "all_tracks": []}
    if BGM_VAULT_INDEX.exists():
        existing = json.loads(BGM_VAULT_INDEX.read_text(encoding="utf-8"))

    profiles: Dict[str, List[dict]] = {k: list(v) for k, v in existing.get("profiles", {}).items()}
    seen_paths: Dict[str, dict] = {}

    for lst in profiles.values():
        for t in lst:
            if "path" in t:
                seen_paths[t["path"]] = dict(t)
    for t in existing.get("all_tracks", []):
        if "path" in t:
            seen_paths[t["path"]] = dict(t)

    # Scan bgm_vault and bgm_saas for all newly added tracks
    for sub in ("bgm_vault", "bgm_saas"):
        folder = ASSETS_DIR / "audio" / sub
        if not folder.exists():
            continue
        for f in sorted(folder.iterdir()):
            if not f.is_file() or f.suffix.lower() not in AUDIO_EXTS:
                continue
            rel = f"assets/audio/{sub}/{f.name}"
            if rel not in seen_paths:
                seen_paths[rel] = {
                    "path": rel,
                    "filename": f.name,
                    "tags": [t for t in _slug(f.stem).split("_") if len(t) > 2],
                }

    all_tracks = [seen_paths[k] for k in sorted(seen_paths.keys())]

    def _match(keywords: tuple[str, ...]) -> List[dict]:
        out = [
            t for t in all_tracks
            if any(kw in t.get("filename", "").lower() for kw in keywords)
        ]
        return out or all_tracks[:6]

    # Register OS v10.2 profiles while preserving 100% of existing profiles
    profiles["director_vocal_drop"] = _match(("chop_", "vocal", "switch", "tapestop", "tape stop", "keynote", "reveal", "beat one"))
    profiles["rulebreak_twist"] = _match(("switch", "twist", "glitch", "tension", "tapestop", "chop_04", "level99"))
    profiles["voiceless_gaming_drop"] = _match(("drop", "gaming", "phonk", "countdown", "garage", "trap", "808", "disco"))
    profiles["concrete_3d_reel"] = _match(("ukg", "garage", "disco", "bounce", "tiktok", "viral_02", "drift"))
    profiles["ugc_subtle_bed"] = _match(("lofi", "minimal", "focus", "saas_02", "sparkit", "smart_lofi", "editorial"))

    # Guarantee list_loot_general and zeroday_lore remain populated
    if not profiles.get("list_loot_general"):
        profiles["list_loot_general"] = _match(("listloot", "viral", "creator", "gaming"))
    if not profiles.get("zeroday_lore"):
        profiles["zeroday_lore"] = _match(("zeroday", "tension", "noir", "drone"))

    payload = {
        "version": "10.2",
        "total_tracks": len(all_tracks),
        "profiles": profiles,
        "all_tracks": all_tracks,
    }
    BGM_VAULT_INDEX.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def _reindex_sfx() -> Dict[str, Any]:
    stems: List[Dict[str, Any]] = []
    seen: set[str] = set()

    def _add(path_str: str, source: str, category: str) -> None:
        name = Path(path_str).name
        low = name.lower()
        if any(b in low for b in BANNED_SFX_KEYWORDS):
            return
        p = Path(path_str)
        if not p.is_absolute():
            p = WORKSPACE_ROOT / path_str
        if not p.exists() or p.suffix.lower() not in AUDIO_EXTS:
            return
        norm = str(p.resolve())
        if norm in seen:
            return
        seen.add(norm)
        stems.append({"name": name, "path": norm, "source": source, "category": category})

    ui_idx = ASSETS_DIR / "audio" / "ui_sfx_vault_index.json"
    if ui_idx.exists():
        data = json.loads(ui_idx.read_text(encoding="utf-8"))
        for pool_name, lst in data.get("pools", {}).items():
            for item in lst:
                _add(item["path"], "ui_sfx_vault", pool_name)

    for folder_name in ("sfx_v9_cinema", "sfx"):
        folder = ASSETS_DIR / folder_name
        if folder.exists():
            for f in sorted(folder.rglob("*")):
                if f.is_file() and f.suffix.lower() in AUDIO_EXTS:
                    cat = f.parent.name if f.parent != folder else folder_name
                    _add(str(f), folder_name, cat)

    out = {"version": "10.2", "total_stems": len(stems), "stems": stems}
    UNIFIED_SFX_INDEX.write_text(json.dumps(out, indent=2), encoding="utf-8")
    return out


def build_master_catalog() -> Dict[str, Any]:
    brand_summary = index_brand_icons_and_plates()
    plates_manifest = _merge_plates_manifest()

    characters = _sync_tree(ASSETS_DIR / "characters", PUBLIC_DIR / "characters", WEB_MEDIA_EXTS, "characters")
    lottie = _sync_tree(ASSETS_DIR / "lottie", PUBLIC_DIR / "lottie", {".json"}, "lottie")
    overlays = _sync_tree(ASSETS_DIR / "overlays", PUBLIC_DIR / "overlays", WEB_MEDIA_EXTS, "overlays")
    icons = _sync_tree(ASSETS_DIR / "icons", PUBLIC_DIR / "icons", WEB_IMAGE_EXTS, "icons")
    new_assets = _sync_tree(ASSETS_DIR / "new_assets", PUBLIC_DIR / "new_assets", WEB_MEDIA_EXTS, "new_assets")
    textures = _sync_tree(ASSETS_DIR / "textures", PUBLIC_DIR / "textures", WEB_IMAGE_EXTS, "textures")
    plates = _sync_tree(ASSETS_DIR / "plates", PUBLIC_DIR / "plates", WEB_IMAGE_EXTS, "plates")

    bgm_data = _reindex_bgm()
    sfx_data = _reindex_sfx()

    catalog = {
        "version": "OS v10.2",
        "counts": {
            "brand_icons_files": brand_summary["total_icons"],
            "brand_icons_brands": brand_summary["total_brands"],
            "plates": len(plates),
            "plates_with_screenRect": sum(1 for p in plates_manifest.get("plates", []) if "screenRect" in p),
            "textures": len(textures),
            "characters": len(characters),
            "lottie": len(lottie),
            "overlays": len(overlays),
            "icons": len(icons),
            "new_assets": len(new_assets),
            "bgm_tracks": bgm_data["total_tracks"],
            "bgm_profiles": len(bgm_data["profiles"]),
            "sfx_stems": sfx_data["total_stems"],
        },
        "plates_manifest": plates_manifest.get("plates", []),
        "characters": characters,
        "lottie": lottie,
        "overlays": overlays,
        "icons": icons,
        "new_assets": new_assets,
        "textures": textures,
    }
    CATALOG_OUT.write_text(json.dumps(catalog, indent=2), encoding="utf-8")
    return catalog


if __name__ == "__main__":
    res = build_master_catalog()
    print("[master_asset_indexer] OS v10.2 Master Asset Catalog counts:")
    for k, v in res["counts"].items():
        print(f"  - {k}: {v}")
