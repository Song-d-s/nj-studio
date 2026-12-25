#!/usr/bin/env python3
"""
AI Disclosure CLI - NJ Studio OS v13.3
Embeds AI content disclosure metadata in video.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Dict, Any, List


def generate_template() -> Dict[str, Any]:
    return {
        "version": "1.0",
        "standard": "C2PA-ish",
        "disclosures": [
            {
                "startFrame": 0,
                "endFrame": 150,
                "source": "google_flow",
                "prompt": "Abstract AI surveillance metaphor, dark tech aesthetic",
                "model": "Google Flow Video",
                "crop": {"bottom": 150, "scale": 1.09, "origin": "50% 25%"},
                "disclosureRequired": True
            }
        ]
    }


def embed_metadata(input_path: Path, output_path: Path, disclosures: List[Dict[str, Any]]) -> bool:
    """Embed disclosure as JSON sidecar and as user data in MP4."""
    # Write sidecar
    sidecar = output_path.with_suffix(".ai_disclosure.json")
    sidecar.write_text(json.dumps({
        "video": str(output_path),
        "disclosures": disclosures
    }, indent=2), encoding="utf-8")

    # Embed as user data atom in MP4 (simplified - uses ffmpeg metadata)
    metadata_args = []
    for i, d in enumerate(disclosures):
        metadata_args.extend([
            "-metadata", f"ai_disclosure_{i}_start={d.get('startFrame', 0)}",
            "-metadata", f"ai_disclosure_{i}_end={d.get('endFrame', 0)}",
            "-metadata", f"ai_disclosure_{i}_source={d.get('source', 'unknown')}",
            "-metadata", f"ai_disclosure_{i}_model={d.get('model', 'unknown')}",
        ])

    result = subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", str(input_path),
        *metadata_args,
        "-c", "copy", str(output_path)
    ], capture_output=True, text=True, timeout=60)

    return result.returncode == 0


def main():
    parser = argparse.ArgumentParser(
        description="AI Disclosure - NJ Studio OS v13.3",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python -m engine.skills.ai_disclosure.cli --input render.mp4 --disclosures disclosures.json --output render_disclosed.mp4
  python -m engine.skills.ai_disclosure.cli --generate-template --output disclosures_template.json
        """
    )
    parser.add_argument("--input", "-i", help="Input video file")
    parser.add_argument("--output", "-o", help="Output video file")
    parser.add_argument("--disclosures", "-d", help="Disclosures JSON file")
    parser.add_argument("--generate-template", action="store_true", help="Generate template disclosures file")

    args = parser.parse_args()

    if args.generate_template:
        template = generate_template()
        out = Path(args.output) if args.output else Path("disclosures_template.json")
        out.write_text(json.dumps(template, indent=2), encoding="utf-8")
        print(f"Template written to {out}")
        return

    if not args.input or not args.output or not args.disclosures:
        print("Error: --input, --output, and --disclosures required (or use --generate-template)", file=sys.stderr)
        sys.exit(2)

    input_path = Path(args.input)
    output_path = Path(args.output)
    disclosures_path = Path(args.disclosures)

    if not input_path.exists():
        print(f"Error: Input not found: {input_path}", file=sys.stderr)
        sys.exit(2)
    if not disclosures_path.exists():
        print(f"Error: Disclosures not found: {disclosures_path}", file=sys.stderr)
        sys.exit(2)

    disclosures = json.loads(disclosures_path.read_text(encoding="utf-8"))
    if isinstance(disclosures, dict) and "disclosures" in disclosures:
        disclosures = disclosures["disclosures"]

    print(f"Embedding {len(disclosures)} AI disclosures...")
    success = embed_metadata(input_path, output_path, disclosures)

    if success:
        print(f"Disclosed video written to {output_path}")
        print(f"Sidecar written to {output_path.with_suffix('.ai_disclosure.json')}")
        sys.exit(0)
    else:
        print("Failed to embed metadata", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()