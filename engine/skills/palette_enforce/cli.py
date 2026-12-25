#!/usr/bin/env python3
"""
Palette Enforce CLI - NJ Studio OS v13.3
Validates frame colors against approved theme palette.
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Dict, Any, List, Tuple
import numpy as np
from PIL import Image


def load_theme_tokens(path: Path) -> Dict[str, Any]:
    """Load theme tokens JSON (from nj_studio_tokens.css or ThemeTokens.ts)."""
    data = json.loads(path.read_text(encoding="utf-8"))
    # Extract color values
    colors = []
    def extract_colors(obj):
        if isinstance(obj, dict):
            for k, v in obj.items():
                if isinstance(v, str) and v.startswith("#") and len(v) in (4, 7):
                    colors.append(v.upper())
                else:
                    extract_colors(v)
        elif isinstance(obj, list):
            for item in obj:
                extract_colors(item)
    extract_colors(data)
    return {"colors": list(set(colors))}


def hex_to_rgb(hex_color: str) -> Tuple[int, int, int]:
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c*2 for c in h)
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))


def color_distance(rgb1: Tuple[int, int, int], rgb2: Tuple[int, int, int]) -> float:
    """Euclidean distance in RGB space."""
    return np.sqrt(sum((a - b) ** 2 for a, b in zip(rgb1, rgb2)))


def sample_frames(input_path: Path, num_frames: int = 20) -> List[np.ndarray]:
    """Extract sample frames as numpy arrays."""
    frames = []
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        # Get duration
        result = subprocess.run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "csv=p=0", str(input_path)
        ], capture_output=True, text=True)
        duration = float(result.stdout.strip()) if result.stdout.strip() else 10

        for i in range(num_frames):
            t = (i + 0.5) * duration / num_frames
            frame_path = tmp / f"frame_{i:03d}.png"
            subprocess.run([
                "ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(input_path),
                "-frames:v", "1", "-f", "image2", str(frame_path)
            ], capture_output=True, timeout=30)
            if frame_path.exists():
                img = Image.open(frame_path).convert("RGB")
                frames.append(np.array(img))
    return frames


def check_palette(frames: List[np.ndarray], palette: List[str], tolerance: float) -> Dict[str, Any]:
    """Check each frame for off-palette colors."""
    palette_rgb = [hex_to_rgb(c) for c in palette]
    violations = []

    for fi, frame in enumerate(frames):
        h, w = frame.shape[:2]
        # Downsample for speed
        small = frame[::4, ::4].reshape(-1, 3)
        # Sample pixels
        sample_size = min(5000, len(small))
        indices = np.random.choice(len(small), sample_size, replace=False)
        pixels = small[indices]

        for px in pixels:
            min_dist = min(color_distance(tuple(px), pr) for pr in palette_rgb)
            if min_dist > tolerance:
                violations.append({
                    "frame": fi,
                    "pixel": tuple(int(c) for c in px),
                    "nearestPalette": palette[np.argmin([color_distance(tuple(px), pr) for pr in palette_rgb])],
                    "distance": round(min_dist, 1)
                })
                if len(violations) > 100:
                    break

    return {
        "totalFrames": len(frames),
        "violations": violations[:100],
        "violationCount": len(violations),
        "passed": len(violations) == 0,
        "tolerance": tolerance,
        "paletteSize": len(palette)
    }


def main():
    parser = argparse.ArgumentParser(
        description="Palette Enforce - NJ Studio OS v13.3",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python -m engine.skills.palette_enforce.cli --input render.mp4 --theme tokens.json --output report.json --tolerance 15
        """
    )
    parser.add_argument("--input", "-i", required=True, help="Input video file")
    parser.add_argument("--theme", "-t", required=True, help="Theme tokens JSON")
    parser.add_argument("--output", "-o", required=True, help="Output JSON")
    parser.add_argument("--tolerance", type=float, default=15.0, help="Color distance tolerance (0-255)")
    parser.add_argument("--frames", type=int, default=20, help="Frames to sample")

    args = parser.parse_args()

    input_path = Path(args.input)
    theme_path = Path(args.theme)
    if not input_path.exists():
        print(f"Error: Input not found: {input_path}", file=sys.stderr)
        sys.exit(2)
    if not theme_path.exists():
        print(f"Error: Theme not found: {theme_path}", file=sys.stderr)
        sys.exit(2)

    print(f"Loading theme from {theme_path}...")
    theme = load_theme_tokens(theme_path)
    print(f"Palette: {len(theme['colors'])} colors")

    print(f"Sampling {args.frames} frames...")
    frames = sample_frames(input_path, args.frames)
    print(f"Got {len(frames)} frames")

    print("Checking palette compliance...")
    result = check_palette(frames, theme["colors"], args.tolerance)

    output_data = {
        "input": str(input_path),
        "theme": str(theme_path),
        **result
    }

    Path(args.output).write_text(json.dumps(output_data, indent=2), encoding="utf-8")
    print(f"Palette check: {'PASS' if result['passed'] else 'FAIL'}")
    print(f"  Violations: {result['violationCount']}")
    print(f"Report written to {args.output}")

    sys.exit(0 if result["passed"] else 1)


if __name__ == "__main__":
    main()