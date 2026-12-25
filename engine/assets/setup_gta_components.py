#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5.2 — GTA COMPONENTS AUTOMATED SETUP & ASSET INJECTOR
Location: .\\engine\\assets\\setup_gta_components.py

Automates the provisioning of shared fonts, motion kits, and sample video plates
across all 126 GTA Video Components (HyperFrames + GSAP + Three.js).
"""

import os
import sys
import shutil
import argparse
from pathlib import Path
from typing import List, Dict, Any
from concurrent.futures import ThreadPoolExecutor

WORKSPACE_ROOT = Path(r".").resolve()
GTA_ROOT = WORKSPACE_ROOT / "kit" / "gta-components"
SHARED_FONTS = GTA_ROOT / "shared" / "fonts"
SHARED_KIT = GTA_ROOT / "shared" / "kit"
SHARED_KIT_SHORTS = GTA_ROOT / "shared" / "kit-shorts"
FOOTAGE_DIR = WORKSPACE_ROOT / "footage"


def find_all_components(root: Path) -> List[Path]:
    """Finds all component directories that contain an index.html file."""
    targets = []
    
    # 1. components/*/long-form and components/*/shorts
    components_dir = root / "components"
    if components_dir.exists():
        for comp in sorted(components_dir.iterdir()):
            if comp.is_dir():
                for sub in ["long-form", "shorts"]:
                    sub_path = comp / sub
                    if (sub_path / "index.html").exists():
                        targets.append(sub_path)
    
    # 2. shorts/*
    shorts_dir = root / "shorts"
    if shorts_dir.exists():
        for s in sorted(shorts_dir.iterdir()):
            if s.is_dir() and (s / "index.html").exists():
                targets.append(s)
                
    return targets


def setup_single_component(comp_dir: Path, inject_sample_footage: bool = False) -> bool:
    """Provisions assets/fonts, assets/kit, assets/shots, assets/plates for a single component."""
    try:
        fonts_dest = comp_dir / "assets" / "fonts"
        kit_dest = comp_dir / "assets" / "kit"
        shots_dest = comp_dir / "assets" / "shots"
        plates_dest = comp_dir / "assets" / "plates"
        clips_dest = comp_dir / "assets" / "clips"
        
        # Ensure directories exist
        for d in [fonts_dest, kit_dest, shots_dest, plates_dest, clips_dest]:
            d.mkdir(parents=True, exist_ok=True)
            
        # Copy fonts
        if SHARED_FONTS.exists():
            for f in SHARED_FONTS.iterdir():
                if f.is_file():
                    shutil.copy2(f, fonts_dest / f.name)
                    
        # Copy kit (shorts vs long-form)
        is_shorts = "shorts" in str(comp_dir).lower()
        kit_src = SHARED_KIT_SHORTS if (is_shorts and SHARED_KIT_SHORTS.exists()) else SHARED_KIT
        
        if kit_src.exists():
            # Copy look and motion folders
            for sub in ["look", "motion"]:
                src_sub = kit_src / sub
                if src_sub.exists():
                    dest_sub = kit_dest / sub
                    if dest_sub.exists():
                        shutil.rmtree(dest_sub)
                    shutil.copytree(src_sub, dest_sub)

        # Optionally copy/link sample footage if directory is empty
        if inject_sample_footage and FOOTAGE_DIR.exists():
            sample_short = FOOTAGE_DIR / "ListLoot_GTA6_Sample_Short.mp4"
            if sample_short.exists():
                for dest_fld in [shots_dest, plates_dest]:
                    sample_target = dest_fld / "sample_bg.mp4"
                    if not sample_target.exists():
                        try:
                            # Use hardlink or copy
                            shutil.copyfile(sample_short, sample_target)
                        except Exception:
                            pass

        return True
    except Exception as e:
        print(f"[ERROR] Failed setting up {comp_dir}: {e}", file=sys.stderr)
        return False


def batch_setup_all(max_workers: int = 8, inject_footage: bool = False):
    """Batch-provisions all discovered GTA components concurrently."""
    targets = find_all_components(GTA_ROOT)
    total = len(targets)
    print("=" * 65)
    print(f"   NJ STUDIO OS v6.5.2 — GTA COMPONENTS BATCH PROVISIONER")
    print(f"   Discovered Components: {total} projects")
    print(f"   Fonts Source: {SHARED_FONTS}")
    print(f"   Kit Source: {SHARED_KIT}")
    print(f"   Inject Sample Footage: {inject_footage}")
    print("=" * 65)
    
    success_count = 0
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {executor.submit(setup_single_component, t, inject_footage): t for t in targets}
        for i, future in enumerate(futures, 1):
            target = futures[future]
            rel_path = target.relative_to(GTA_ROOT)
            ok = future.result()
            if ok:
                success_count += 1
                if i % 10 == 0 or i == total:
                    print(f"  [{i}/{total}] Provisioned: {rel_path}")
            else:
                print(f"  [{i}/{total}] [FAILED] {rel_path}", file=sys.stderr)

    print("=" * 65)
    print(f"   SETUP COMPLETE: {success_count}/{total} components provisioned.")
    print("=" * 65)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="GTA Components Asset Provisioner")
    parser.add_argument("--all", action="store_true", help="Batch setup all components")
    parser.add_argument("--target", type=str, help="Specific component directory to setup")
    parser.add_argument("--workers", type=int, default=8, help="Concurrent workers for batch")
    parser.add_argument("--inject-footage", action="store_true", help="Inject sample GTA 6 footage")
    args = parser.parse_args()

    if args.all:
        batch_setup_all(max_workers=args.workers, inject_footage=args.inject_footage)
    elif args.target:
        p = Path(args.target)
        if not p.is_absolute():
            p = GTA_ROOT / args.target
        if not (p / "index.html").exists():
            print(f"[ERROR] No index.html found at {p}", file=sys.stderr)
            sys.exit(1)
        ok = setup_single_component(p, args.inject_footage)
        if ok:
            print(f"[PASS] Successfully provisioned: {p}")
        else:
            sys.exit(1)
    else:
        parser.print_help()
