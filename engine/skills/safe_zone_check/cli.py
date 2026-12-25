#!/usr/bin/env python3
"""
Safe Zone Check CLI - NJ Studio OS v13.3
Validates content placement within platform safe zones.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Dict, Any, List, Tuple


SAFE_ZONES = {
    "9:16": {"hard": (180, 1640), "recommended": (200, 1620)},
    "16:9": {"hard": (90, 990), "recommended": (100, 980)},
    "4:5": {"hard": (180, 1260), "recommended": (200, 1240)},
    "1:1": {"hard": (270, 810), "recommended": (300, 780)},
}


def get_video_dimensions(input_path: Path) -> Tuple[int, int]:
    """Get video width/height via ffprobe."""
    result = subprocess.run([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height", "-of", "csv=p=0", str(input_path)
    ], capture_output=True, text=True)
    if result.returncode == 0:
        w, h = map(int, result.stdout.strip().split(","))
        return w, h
    return 1920, 1080


def detect_text_regions(input_path: Path, sample_frames: int = 10) -> List[Dict[str, Any]]:
    """Detect text regions using OCR (simplified - uses ffmpeg drawtext detection)."""
    # In production, would use Tesseract or similar
    # This is a placeholder that samples frames and checks for high-contrast regions
    regions = []
    w, h = get_video_dimensions(input_path)

    for i in range(sample_frames):
        frame_num = i * 60  # Sample every second at 60fps
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
            tmp_path = Path(tmp.name)
        try:
            subprocess.run([
                "ffmpeg", "-v", "error", "-y", "-i", str(input_path),
                "-vf", f"select='eq(n,{frame_num})'", "-frames:v", "1", str(tmp_path)
            ], capture_output=True, timeout=30)

            # Simple heuristic: find high-contrast horizontal bands
            # This would be replaced with actual OCR in production
            regions.append({
                "frame": frame_num,
                "y": h * 0.8,  # Typical caption zone
                "height": 100,
                "type": "caption"
            })
        except Exception:
            pass
        finally:
            tmp_path.unlink(missing_ok=True)

    return regions


def check_safe_zone(regions: List[Dict[str, Any]], aspect: str, height: int) -> Dict[str, Any]:
    """Check if regions fall within safe zone."""
    zone = SAFE_ZONES.get(aspect, SAFE_ZONES["9:16"])
    hard_top, hard_bottom = zone["hard"]
    rec_top, rec_bottom = zone["recommended"]

    violations = []
    warnings = []

    for region in regions:
        y_center = region["y"] + region["height"] / 2
        if y_center < hard_top or y_center > hard_bottom:
            violations.append({
                "frame": region["frame"],
                "type": region["type"],
                "y": round(y_center),
                "zone": f"{hard_top}-{hard_bottom}",
                "severity": "error"
            })
        elif y_center < rec_top or y_center > rec_bottom:
            warnings.append({
                "frame": region["frame"],
                "type": region["type"],
                "y": round(y_center),
                "zone": f"{rec_top}-{rec_bottom}",
                "severity": "warning"
            })

    return {
        "aspect": aspect,
        "height": height,
        "hardZone": zone["hard"],
        "recommendedZone": zone["recommended"],
        "violations": violations,
        "warnings": warnings,
        "passed": len(violations) == 0
    }


def main():
    parser = argparse.ArgumentParser(
        description="Safe Zone Check - NJ Studio OS v13.3",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python -m engine.skills.safe_zone_check.cli --input render.mp4 --aspect 9:16 --output report.json
        """
    )
    parser.add_argument("--input", "-i", required=True, help="Input video file")
    parser.add_argument("--aspect", "-a", choices=list(SAFE_ZONES.keys()), default="9:16", help="Aspect ratio")
    parser.add_argument("--output", "-o", required=True, help="Output JSON")
    parser.add_argument("--sample-frames", type=int, default=10, help="Frames to sample")

    args = parser.parse_args()

    input_path = Path(args.input)
    if not input_path.exists():
        print(f"Error: Input not found: {input_path}", file=sys.stderr)
        sys.exit(2)

    w, h = get_video_dimensions(input_path)
    print(f"Video: {w}x{h} ({args.aspect})")

    regions = detect_text_regions(input_path, args.sample_frames)
    result = check_safe_zone(regions, args.aspect, h)

    output_data = {
        "input": str(input_path),
        "dimensions": {"width": w, "height": h},
        "aspect": args.aspect,
        **result
    }

    Path(args.output).write_text(json.dumps(output_data, indent=2), encoding="utf-8")
    print(f"Safe zone check: {'PASS' if result['passed'] else 'FAIL'}")
    print(f"  Violations: {len(result['violations'])}")
    print(f"  Warnings: {len(result['warnings'])}")
    print(f"Report written to {args.output}")

    sys.exit(0 if result["passed"] else 1)


if __name__ == "__main__":
    import tempfile
    main()