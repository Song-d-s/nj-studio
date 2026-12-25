"""
NJ Studio OS v10.0 ("Director Engine") - On-Demand SVGL Catalog Fetcher
Fetches full-color brand icons and wordmarks from https://api.svgl.app (no API key),
caches catalog JSON in assets/svgl_catalog_cache.json (7-day TTL), downloads matching
SVGs into assets/brand_icons/, and automatically re-runs index_brand_icons.py.

Usage:
  python engine/assets/fetch_svgl.py apple chrome vscode react github
  python engine/assets/fetch_svgl.py --refresh apple chrome
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
import urllib.request
from pathlib import Path
from typing import Any, List, Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
from index_brand_icons import index_all  # noqa: E402

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
ASSETS_DIR = WORKSPACE_ROOT / "assets"
CACHE_PATH = ASSETS_DIR / "svgl_catalog_cache.json"
BRAND_ICONS_DIR = ASSETS_DIR / "brand_icons"
SVGL_API_URL = "https://api.svgl.app"
CACHE_TTL_SECONDS = 7 * 24 * 60 * 60


def _http_get_text(url: str, timeout: int = 20) -> str:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "NJ-Studio-Director-Engine/10.0"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8")


def load_catalog(force_refresh: bool = False) -> List[dict]:
    if CACHE_PATH.exists() and not force_refresh:
        age = time.time() - CACHE_PATH.stat().st_mtime
        if age < CACHE_TTL_SECONDS:
            return json.loads(CACHE_PATH.read_text(encoding="utf-8"))

    raw = _http_get_text(SVGL_API_URL)
    data = json.loads(raw)
    if not isinstance(data, list):
        raise ValueError("Unexpected SVGL API response format (expected JSON array)")
    CACHE_PATH.write_text(json.dumps(data, indent=2), encoding="utf-8")
    return data


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


def _pick_url(field: Any) -> Optional[str]:
    if isinstance(field, str) and field.startswith("http"):
        return field
    if isinstance(field, dict):
        return field.get("dark") or field.get("light") or next(iter(field.values()), None)
    return None


def _find_best_match(catalog: List[dict], query: str) -> Optional[dict]:
    aliases = {
        "vscode": "visual studio code",
        "vs_code": "visual studio code",
    }
    q = aliases.get(query.strip().lower(), query.strip().lower())
    # 1. Exact title match
    for item in catalog:
        if str(item.get("title", "")).strip().lower() == q:
            return item
    # 2. Word-boundary or prefix match
    for item in catalog:
        title = str(item.get("title", "")).strip().lower()
        if title.startswith(q) or re.search(rf"\b{re.escape(q)}\b", title):
            return item
    # 3. Substring match
    for item in catalog:
        title = str(item.get("title", "")).strip().lower()
        if q in title:
            return item
    return None


def download_brand(item: dict) -> List[Path]:
    BRAND_ICONS_DIR.mkdir(parents=True, exist_ok=True)
    slug = _slug(str(item.get("title", "brand")))
    saved: List[Path] = []

    icon_url = _pick_url(item.get("route"))
    if icon_url:
        out = BRAND_ICONS_DIR / f"{slug}.svg"
        out.write_text(_http_get_text(icon_url), encoding="utf-8")
        saved.append(out)

    wordmark_url = _pick_url(item.get("wordmark"))
    if wordmark_url:
        out_wm = BRAND_ICONS_DIR / f"{slug}_wordmark.svg"
        out_wm.write_text(_http_get_text(wordmark_url), encoding="utf-8")
        saved.append(out_wm)

    return saved


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch SVGs from api.svgl.app")
    parser.add_argument("queries", nargs="+", help="Brand names to fetch (e.g. apple chrome vscode)")
    parser.add_argument("--refresh", action="store_true", help="Force refresh SVGL catalog cache")
    args = parser.parse_args()

    catalog = load_catalog(force_refresh=args.refresh)
    print(f"[fetch_svgl] Loaded {len(catalog)} entries from SVGL catalog")

    for q in args.queries:
        match = _find_best_match(catalog, q)
        if not match:
            print(f"[fetch_svgl] No match found for '{q}'")
            continue
        files = download_brand(match)
        print(f"[fetch_svgl] '{q}' -> {match.get('title')}: {[f.name for f in files]}")

    summary = index_all()
    print(
        f"[fetch_svgl] Re-indexed {summary['total_brands']} brands "
        f"({summary['total_icons']} keys)"
    )


if __name__ == "__main__":
    main()
