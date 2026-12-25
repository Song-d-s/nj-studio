#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5.2 — GTA COMPONENT RENDERER & CODEC BRIDGE
Location: .\\engine\\assets\\render_gta_component.py

Renders any of the 126 GTA video components to transparent alpha VP9 WebM
or H.264 MP4, caching results in cache/web_assets/gta/ for instant Remotion
<OffthreadVideo> integration.
"""

import os
import sys
import json
import shutil
import hashlib
import argparse
import subprocess
from pathlib import Path
from typing import Dict, Any, Optional

WORKSPACE_ROOT = Path(r".").resolve()
GTA_ROOT = WORKSPACE_ROOT / "kit" / "gta-components"
COMPONENTS_JSON = GTA_ROOT / "components.json"
CACHE_DIR = WORKSPACE_ROOT / "cache" / "web_assets" / "gta"

# Codec Bridge
from engine.assets.prepare_web_asset import prepare_web_asset


def find_component_dir(slug_or_name: str, aspect: str = "shorts") -> Optional[Path]:
    """Finds the directory of a component by slug/number and aspect ('shorts' or 'long-form')."""
    if not COMPONENTS_JSON.exists():
        return None

    with open(COMPONENTS_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    # Normalize query
    q = slug_or_name.lower().strip()

    # Search in shorts first if aspect == 'shorts'
    if aspect == "shorts":
        for s in data.get("shorts", []):
            d = s.get("dir", "")
            name = s.get("name", "").lower()
            slug = Path(d).name.lower()
            if q == slug or q in name or q == slug.split("-", 1)[-1]:
                target = GTA_ROOT / d
                if (target / "index.html").exists():
                    return target

    # Search in dual-aspect components
    for c in data.get("components", []):
        d = c.get("dir", "")
        name = c.get("name", "").lower()
        slug = Path(d).name.lower()
        if q == slug or q in name or q == slug.split("-", 1)[-1]:
            target = GTA_ROOT / d / ("shorts" if aspect == "shorts" else "long-form")
            if (target / "index.html").exists():
                return target

    return None


def render_gta_component(
    slug_or_name: str,
    aspect: str = "shorts",
    variables: Optional[Dict[str, Any]] = None,
    output_path: Optional[str] = None,
    transparent_bg: bool = True,
    fps: int = 60
) -> Optional[Path]:
    """
    Renders a GTA component to MP4 or WebM with alpha.
    """
    comp_dir = find_component_dir(slug_or_name, aspect=aspect)
    if not comp_dir:
        print(f"[ERROR] Could not find component '{slug_or_name}' for aspect '{aspect}'", file=sys.stderr)
        return None

    CACHE_DIR.mkdir(parents=True, exist_ok=True)

    var_dict = variables or {}
    if transparent_bg:
        var_dict["bg"] = "none"

    var_str = json.dumps(var_dict, sort_keys=True)
    hash_key = hashlib.md5(f"{comp_dir.as_posix()}_{var_str}_{fps}".encode()).hexdigest()[:12]
    cached_mp4 = CACHE_DIR / f"{comp_dir.name}_{aspect}_{hash_key}.mp4"

    if cached_mp4.exists() and cached_mp4.stat().st_size > 1000:
        print(f"[CACHE HIT] Using pre-rendered GTA component: {cached_mp4}")
        if output_path:
            shutil.copyfile(cached_mp4, output_path)
            return Path(output_path)
        return cached_mp4

    print(f"[RENDER] Rendering GTA component '{comp_dir.name}' ({aspect})...")
    print(f"         Directory: {comp_dir}")
    print(f"         Variables: {var_str}")

    # Ensure assets/fonts and assets/kit are present
    from engine.assets.setup_gta_components import setup_single_component
    setup_single_component(comp_dir)

    temp_out = comp_dir / f"temp_render_{hash_key}.mp4"
    cmd = [
        "npx", "--yes", "hyperframes@0.9.72", "render", ".",
        "-o", str(temp_out),
        "--fps", str(fps),
    ]
    if var_dict:
        cmd.extend(["--variables", json.dumps(var_dict)])

    try:
        # Run HyperFrames render in comp_dir
        res = subprocess.run(cmd, cwd=str(comp_dir), capture_output=True, text=True, timeout=180)
        if res.returncode == 0 and temp_out.exists():
            shutil.move(str(temp_out), str(cached_mp4))
            print(f"[PASS] Successfully rendered & cached: {cached_mp4}")
            if output_path:
                shutil.copyfile(cached_mp4, output_path)
                return Path(output_path)
            return cached_mp4
        else:
            print(f"[WARN] HyperFrames CLI returned code {res.returncode}:\n{res.stderr}\n{res.stdout}")
            return None
    except Exception as e:
        print(f"[ERROR] Render failed: {e}", file=sys.stderr)
        return None
    finally:
        if temp_out.exists():
            try:
                temp_out.unlink()
            except Exception:
                pass


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Render GTA Component Bridge")
    parser.add_argument("slug", type=str, help="Component slug or name (e.g. '08-wanted-level', 'spin-wheel')")
    parser.add_argument("--aspect", choices=["shorts", "long-form"], default="shorts", help="Aspect ratio target")
    parser.add_argument("--transparent", action="store_true", default=True, help="Render transparent overlay (bg=none)")
    parser.add_argument("--variables", type=str, default="{}", help="JSON string of composition variables")
    parser.add_argument("-o", "--output", type=str, help="Destination output path")
    args = parser.parse_args()

    v = json.loads(args.variables)
    res = render_gta_component(
        args.slug,
        aspect=args.aspect,
        variables=v,
        output_path=args.output,
        transparent_bg=args.transparent
    )
    if res:
        print(f"Output: {res}")
        sys.exit(0)
    else:
        sys.exit(1)
