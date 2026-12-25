#!/usr/bin/env python3
"""
NJ Studio OS v9.7 - PERMANENT UI SFX VAULT INDEXER
Location: .\\engine\\audio\\index_ui_sfx_vault.py

Scans assets/audio/New Assets/, measures every .wav/.mp3 with ffprobe, and writes
assets/audio/ui_sfx_vault_index.json with clean UI SFX pools for the saas_white_mode
profile. Strictly excludes meme stems and full songs (> 3.5s). Pools only accept
stems with duration <= 3.0s.
"""

import json
import re
import subprocess
from pathlib import Path
from typing import Dict, List, Optional

ENGINE_ROOT = Path(r".")
SOURCE_DIR = ENGINE_ROOT / "assets" / "audio" / "New Assets"
OUTPUT_PATH = ENGINE_ROOT / "assets" / "audio" / "ui_sfx_vault_index.json"

MAX_POOL_DURATION_S = 3.0
MAX_ALLOWED_DURATION_S = 3.5
BANNED_SUBSTRINGS = ("clash-royale", "clash royale")
AUDIO_EXTS = (".wav", ".mp3")

# Explicitly required stems for the Flyeng white-mode sound design. These are
# pinned by exact filename so a long natural tail (shine / notification) still
# resolves even though it exceeds the strict 3.0s auto-pool window.
PINNED_STEMS: Dict[str, str] = {
    "hook_click": "App Click 1.wav",
    "chat_click": "App Click 11.wav",
    "confirm_tap": "confirm-tap-394001.mp3",
    "bubble_pop": "bubble_pop_1-476367.mp3",
    "plop": "creatorshome-plop-333525.mp3",
    "notification": "bright-notification-352449.mp3",
    "flipcard": "flipcard-91468.mp3",
    "button": "button-202966.mp3",
    "shine": "benkirb-shine-1-268902.mp3",
}

# Ordered rules: first match wins. Patterns are lowercase substring / regex matches.
POOL_RULES: List[Dict[str, object]] = [
    {
        "pool": "ui_clicks",
        "substrings": ["app click", "button-", "confirm-tap", "button"],
        "regex": [r"click", r"tap", r"mouse-click", r"keyboard-click"],
    },
    {
        "pool": "ui_pops",
        "substrings": ["bubble_pop", "bubble-", "creatorshome-plop", "creatorshome-sharp-po"],
        "regex": [r"(^|[^a-z])pop", r"plop"],
    },
    {
        "pool": "ui_notifications",
        "substrings": ["bright-notification", "handy-mitteilung", "chime", "notification", "message-envoye"],
        "regex": [r"notification", r"ping"],
    },
    {
        "pool": "ui_flips",
        "substrings": ["flipcard", "whoosh", "swoosh", "swipe", "swish", "woosh"],
        "regex": [r"flip", r"whoosh", r"swoosh", r"swipe", r"swish"],
    },
    {
        "pool": "ui_shines",
        "substrings": ["benkirb-shine", "shine", "sparkle", "success", "sfx-acceptation"],
        "regex": [r"shine", r"sparkle", r"success"],
    },
]


def probe_duration_seconds(path: Path) -> Optional[float]:
    """Returns duration in seconds via ffprobe, or None if unreadable."""
    try:
        out = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=nw=1:nk=1",
                str(path),
            ],
            capture_output=True,
            text=True,
            timeout=30,
            check=True,
        )
        raw = out.stdout.strip().splitlines()[0] if out.stdout.strip() else ""
        return round(float(raw), 3)
    except Exception:
        return None


def classify(name: str) -> Optional[str]:
    """Maps a filename to a UI SFX pool name, or None when it is not clean UI."""
    low = name.lower()
    for rule in POOL_RULES:
        for sub in rule["substrings"]:  # type: ignore[union-attr]
            if str(sub) in low:
                return str(rule["pool"])
        for rx in rule["regex"]:  # type: ignore[union-attr]
            if re.search(str(rx), low):
                return str(rule["pool"])
    return None


def main() -> int:
    if not SOURCE_DIR.exists():
        print(f"[FAIL] Source directory not found: {SOURCE_DIR}")
        return 1

    files = sorted(
        p for p in SOURCE_DIR.iterdir() if p.is_file() and p.suffix.lower() in AUDIO_EXTS
    )

    pools: Dict[str, List[Dict[str, object]]] = {r["pool"]: [] for r in POOL_RULES}  # type: ignore[index]
    all_files: List[Dict[str, object]] = []
    excluded: List[Dict[str, object]] = []
    unmeasured: List[str] = []
    measured_by_name: Dict[str, Dict[str, object]] = {}
    pinned_names = set(PINNED_STEMS.values())

    for path in files:
        duration = probe_duration_seconds(path)
        if duration is None:
            unmeasured.append(path.name)
            continue

        low = path.name.lower()
        banned = any(b in low for b in BANNED_SUBSTRINGS)
        too_long = duration > MAX_ALLOWED_DURATION_S
        pool = classify(path.name)

        is_pinned = path.name in pinned_names
        entry: Dict[str, object] = {
            "name": path.name,
            "path": str(path),
            "duration_s": duration,
            "pool": pool,
            "is_meme": banned,
            "is_full_song": too_long,
            "is_pinned": is_pinned,
        }
        all_files.append(entry)
        measured_by_name[path.name] = entry

        if banned or pool is None or duration > MAX_POOL_DURATION_S:
            # Pinned stems are allowed to be longer than 3.0s and are not treated
            # as full songs; they live in the dedicated pinned_stems section.
            if not (is_pinned and not banned):
                excluded.append(
                    {
                        "name": path.name,
                        "duration_s": duration,
                        "reason": (
                            "meme"
                            if banned
                            else "full_song_over_3.5s"
                            if too_long
                            else "uncategorized_or_over_3.0s"
                        ),
                    }
                )
            continue

        pools[pool].append(entry)

    pool_summary = {k: len(v) for k, v in pools.items()}
    indexed_count = sum(pool_summary.values())

    pinned_stems: Dict[str, Dict[str, object]] = {}
    for key, filename in PINNED_STEMS.items():
        rec = measured_by_name.get(filename)
        if rec is None:
            pinned_stems[key] = {"name": filename, "path": None, "duration_s": None, "resolved": False}
        else:
            pinned_stems[key] = {
                "name": filename,
                "path": rec["path"],
                "duration_s": rec["duration_s"],
                "pool": rec["pool"],
                "resolved": True,
            }

    payload: Dict[str, object] = {
        "version": "9.7",
        "generated_by": "engine/audio/index_ui_sfx_vault.py",
        "source_dir": str(SOURCE_DIR),
        "profile": "saas_white_mode",
        "max_pool_duration_s": MAX_POOL_DURATION_S,
        "max_allowed_duration_s": MAX_ALLOWED_DURATION_S,
        "banned_substrings": list(BANNED_SUBSTRINGS),
        "total_scanned": len(files),
        "total_measured": len(all_files),
        "total_indexed": indexed_count,
        "total_excluded": len(excluded),
        "pool_summary": pool_summary,
        "pools": pools,
        "pinned_stems": pinned_stems,
        "excluded": excluded,
        "unmeasured": unmeasured,
        "all_files": all_files,
    }

    OUTPUT_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    print(f"[PASS] Scanned {len(files)} files, measured {len(all_files)}.")
    print(f"[PASS] Indexed {indexed_count} clean UI SFX -> {OUTPUT_PATH}")
    for name, count in pool_summary.items():
        print(f"       - {name}: {count}")
    print(f"[PASS] Excluded {len(excluded)} stems (memes, songs, uncategorized/over 3.0s).")
    if unmeasured:
        print(f"[WARN] Could not measure {len(unmeasured)} files: {unmeasured}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
