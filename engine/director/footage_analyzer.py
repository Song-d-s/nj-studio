"""
NJ Studio OS v13.1 - P0 Footage Analyzer (MediaPipe Face Detection + Hand Landmarker + OpenCV)
Analyzes any talking-head MP4 and outputs footage_analysis.json with:
- Per-second face bounding box (x, y, w, h) and overall safe face_keep_clear_zone [y_min, y_max]
- Per-second left/right hand coordinates (x, y) when raised for floating UI anchoring
- Automated quality flags: lighting contrast ratio, edge haze/blur score, headroom ratio,
  and warning if background is brighter than the subject's face.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision

FACE_MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/face_detector/"
    "blaze_face_short_range/float16/latest/blaze_face_short_range.tflite"
)
HAND_MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/"
    "hand_landmarker/float16/latest/hand_landmarker.task"
)
DEFAULT_CACHE_DIR = Path("cache/models")


def ensure_model(url: str, dest: Path) -> Path:
    if dest.exists() and dest.stat().st_size > 10_000:
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    print(f"[footage_analyzer] Downloading {dest.name}...", file=sys.stderr)
    urllib.request.urlretrieve(url, str(dest))
    return dest


def analyze_footage(input_path: Path, cache_dir: Path = DEFAULT_CACHE_DIR) -> dict:
    if not input_path.exists():
        raise FileNotFoundError(f"Input video not found: {input_path}")

    face_model = ensure_model(FACE_MODEL_URL, cache_dir / "blaze_face_short_range.tflite")
    hand_model = ensure_model(HAND_MODEL_URL, cache_dir / "hand_landmarker.task")

    cap = cv2.VideoCapture(str(input_path))
    if not cap.isOpened():
        raise RuntimeError(f"Unable to open video: {input_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 60.0
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    duration_sec = round(total_frames / fps, 3) if fps > 0 else 0.0

    face_options = vision.FaceDetectorOptions(
        base_options=mp_python.BaseOptions(model_asset_path=str(face_model)),
        running_mode=vision.RunningMode.IMAGE,
        min_detection_confidence=0.45,
    )
    hand_options = vision.HandLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=str(hand_model)),
        running_mode=vision.RunningMode.IMAGE,
        num_hands=2,
        min_hand_detection_confidence=0.45,
    )

    per_second: list[dict] = []
    face_tops: list[int] = []
    face_bottoms: list[int] = []
    blur_scores: list[float] = []
    contrast_ratios: list[float] = []
    face_lumas: list[float] = []
    bg_lumas: list[float] = []

    step_frames = max(1, int(round(fps)))
    sample_frames = list(range(0, max(1, total_frames), step_frames))

    with (
        vision.FaceDetector.create_from_options(face_options) as face_det,
        vision.HandLandmarker.create_from_options(hand_options) as hand_det,
    ):
        for sec_idx, f_idx in enumerate(sample_frames):
            cap.set(cv2.CAP_PROP_POS_FRAMES, f_idx)
            ok, bgr = cap.read()
            if not ok:
                break

            rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
            gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
            mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

            # Edge haze / sharpness via Laplacian variance
            lap_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
            blur_scores.append(lap_var)

            # Global lighting contrast ratio (p95 / max(p5, 1))
            p5, p95 = np.percentile(gray, [5, 95])
            contrast_ratios.append(float(p95 / max(p5, 1.0)))

            # Face detection
            face_res = face_det.detect(mp_img)
            face_box = None
            if face_res.detections:
                det = face_res.detections[0]
                bb = det.bounding_box
                fx = max(0, int(bb.origin_x))
                fy = max(0, int(bb.origin_y))
                fw = min(width - fx, int(bb.width))
                fh = min(height - fy, int(bb.height))
                face_box = {"x": fx, "y": fy, "w": fw, "h": fh}
                face_tops.append(fy)
                face_bottoms.append(fy + fh)

                if fw > 0 and fh > 0:
                    face_roi = gray[fy : fy + fh, fx : fx + fw]
                    face_luma = float(np.mean(face_roi))
                    face_lumas.append(face_luma)

                    bg_mask = np.ones_like(gray, dtype=bool)
                    bg_mask[fy : fy + fh, fx : fx + fw] = False
                    bg_lumas.append(float(np.mean(gray[bg_mask])))

            # Hand landmarker (wrist / middle MCP anchor)
            hand_res = hand_det.detect(mp_img)
            left_hand = None
            right_hand = None
            if hand_res.hand_landmarks:
                for idx, lm_list in enumerate(hand_res.hand_landmarks):
                    # Landmark 9 (middle_finger_mcp) is a stable palm center
                    palm = lm_list[9]
                    hx = int(round(palm.x * width))
                    hy = int(round(palm.y * height))
                    label = "Unknown"
                    if hand_res.handedness and idx < len(hand_res.handedness):
                        label = hand_res.handedness[idx][0].category_name
                    pt = {"x": hx, "y": hy}
                    if label.lower() == "left":
                        left_hand = pt
                    elif label.lower() == "right":
                        right_hand = pt
                    elif left_hand is None:
                        left_hand = pt
                    else:
                        right_hand = pt

            per_second.append(
                {
                    "second": sec_idx,
                    "frame": f_idx,
                    "face_box": face_box,
                    "left_hand": left_hand,
                    "right_hand": right_hand,
                }
            )

    cap.release()

    if face_tops and face_bottoms:
        y_min = max(0, min(face_tops) - 40)
        y_max = min(height, max(face_bottoms) + 60)
        avg_headroom_ratio = round(min(face_tops) / max(1, height), 3)
    else:
        y_min, y_max = int(height * 0.14), int(height * 0.48)
        avg_headroom_ratio = 0.14

    avg_contrast = round(float(np.mean(contrast_ratios)) if contrast_ratios else 1.0, 2)
    avg_blur = round(float(np.mean(blur_scores)) if blur_scores else 0.0, 2)
    avg_face_luma = round(float(np.mean(face_lumas)) if face_lumas else 0.0, 2)
    avg_bg_luma = round(float(np.mean(bg_lumas)) if bg_lumas else 0.0, 2)
    bg_brighter = bool(face_lumas and bg_lumas and avg_bg_luma > avg_face_luma + 8.0)

    warnings: list[str] = []
    if bg_brighter:
        warnings.append(
            f"Background is brighter than subject face (bg={avg_bg_luma} vs face={avg_face_luma}); apply subtle vignette or subject lift."
        )
    if avg_blur < 60.0:
        warnings.append(
            f"Low sharpness / potential haze detected (Laplacian variance={avg_blur}); apply unsharp + contrast dehaze."
        )
    if avg_headroom_ratio < 0.08:
        warnings.append(
            f"Tight top headroom (ratio={avg_headroom_ratio}); avoid placing large top pills over hair."
        )

    return {
        "input": str(input_path),
        "width": width,
        "height": height,
        "fps": round(fps, 3),
        "total_frames": total_frames,
        "duration_sec": duration_sec,
        "face_keep_clear_zone": [y_min, y_max],
        "quality_flags": {
            "lighting_contrast_ratio": avg_contrast,
            "edge_haze_blur_score": avg_blur,
            "headroom_ratio": avg_headroom_ratio,
            "avg_face_luma": avg_face_luma,
            "avg_background_luma": avg_bg_luma,
            "background_brighter_than_face": bg_brighter,
            "warnings": warnings,
        },
        "per_second": per_second,
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="NJ Studio P0 Footage Analyzer (MediaPipe Face Detection + Hand Landmarker + OpenCV)"
    )
    parser.add_argument("--input", "-i", required=True, help="Path to talking-head MP4")
    parser.add_argument(
        "--output",
        "-o",
        default="footage_analysis.json",
        help="Output JSON path (default: footage_analysis.json)",
    )
    parser.add_argument(
        "--cache-dir",
        default=str(DEFAULT_CACHE_DIR),
        help="Directory to cache MediaPipe models (default: cache/models)",
    )
    args = parser.parse_args()

    result = analyze_footage(Path(args.input), cache_dir=Path(args.cache_dir))
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"[footage_analyzer] Wrote analysis to {out_path} (face_keep_clear_zone={result['face_keep_clear_zone']})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
