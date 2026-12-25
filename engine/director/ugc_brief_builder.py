"""
NJ Studio OS v10.2 - AI UGC Brief Validator & 4-Hook A/B Variant Builder
Validates a UGC JSON brief (45-65 word check, banned hype/prompt words,
unverified personal-use claims) and outputs 4 A/B hook variant configs
(problem_first, demo_first, detail_first, question_first) ready for batch render.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any, Dict, List

BANNED_HYPE = (
    "game-changer",
    "game changer",
    "revolutionary",
    "you need this",
    "flawless model",
    "stunning",
    "cinematic",
    "beauty lighting",
)

UNVERIFIED_CLAIM_PATTERNS = (
    r"\bi used this for\b",
    r"\bfor \d+ (days|weeks|months)\b",
    r"\bchanged my life\b",
    r"\bguaranteed\b",
)


def validate_ugc_brief(brief: Dict[str, Any]) -> List[str]:
    warnings: List[str] = []
    script = str(brief.get("script", "")).strip()
    words = script.split()
    if len(words) < 45 or len(words) > 65:
        warnings.append(f"Script word count is {len(words)} (target: 45 to 65 words for 20-30s).")

    low = script.lower()
    for term in BANNED_HYPE:
        if term in low:
            warnings.append(f"Banned hype/prompt phrase detected: '{term}'.")

    for pat in UNVERIFIED_CLAIM_PATTERNS:
        if re.search(pat, low):
            warnings.append(f"Potential unverified personal-use claim matching '{pat}'. Use demo phrasing instead.")

    if not brief.get("realScreenRecordingOrCutawayClips"):
        warnings.append("Missing realScreenRecordingOrCutawayClips (Real Footage Rule).")

    return warnings


def build_four_hook_variants(brief: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
    hooks = brief.get("hooks", {})
    defaults = {
        "problem_first": brief.get("problemHook", "Still doing this workflow manually every day?"),
        "demo_first": brief.get("demoHook", "Watch how this handles the entire workflow in 10 seconds."),
        "detail_first": brief.get("detailHook", "Look closely at this one output detail."),
        "question_first": brief.get("questionHook", "How do you ship this without burning hours?"),
    }

    variants: Dict[str, Dict[str, Any]] = {}
    for variant_key, fallback_text in defaults.items():
        variants[variant_key] = {
            "hookVariant": variant_key,
            "hookText": hooks.get(variant_key, fallback_text),
            "presenterClips": brief.get("presenterClips", ["plates/saas_light_studio_desk_16x9.png"]),
            "realScreenRecordingOrCutawayClips": brief.get(
                "realScreenRecordingOrCutawayClips",
                ["plates/director_iphone_walnut_desk_16x9.png"],
            ),
            "spokenCaptions": brief.get("spokenCaptions", []),
            "aiDisclosureLabel": brief.get("aiDisclosureLabel", "AI Presenter Demo"),
            "ctaText": brief.get("ctaText", "Try it free today"),
        }
    return variants


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate UGC brief & emit 4 hook A/B configs")
    parser.add_argument("--brief", required=True, type=Path, help="Input UGC brief JSON")
    parser.add_argument("--out-dir", required=True, type=Path, help="Output directory for 4 variant JSONs")
    args = parser.parse_args()

    brief = json.loads(args.brief.read_text(encoding="utf-8"))
    warnings = validate_ugc_brief(brief)
    for w in warnings:
        print(f"[ugc_brief_builder] WARNING: {w}")

    variants = build_four_hook_variants(brief)
    args.out_dir.mkdir(parents=True, exist_ok=True)
    for key, payload in variants.items():
        out_file = args.out_dir / f"ugc_{key}.json"
        out_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        print(f"[ugc_brief_builder] Wrote {out_file}")


if __name__ == "__main__":
    main()
