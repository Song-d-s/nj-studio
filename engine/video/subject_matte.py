"""
NJ Studio OS v13.0 - Subject Matting Pipeline
Converts any talking-head MP4 into a clean luma/alpha foreground matte (*_matte.mp4)
with soft edge feathering (1-2px) for true 4-layer depth compositing in Remotion:
  Layer 1: Background
  Layer 2: Behind-Subject Graphics
  Layer 3: Masked Foreground Speaker
  Layer 4: Front UI Cards & Captions
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision

DEFAULT_MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/image_segmenter/"
    "selfie_segmenter/float16/latest/selfie_segmenter.tflite"
)
DEFAULT_MODEL_PATH = Path("cache/models/selfie_segmenter.tflite")


def ensure_model(model_path: Path) -> Path:
    if model_path.exists() and model_path.stat().st_size > 10_000:
        return model_path
    model_path.parent.mkdir(parents=True, exist_ok=True)
    print(f"[subject_matte] Downloading selfie_segmenter.tflite to {model_path}...")
    urllib.request.urlretrieve(DEFAULT_MODEL_URL, str(model_path))
    return model_path


def feather_mask(confidence: np.ndarray, threshold: float, feather_px: float) -> np.ndarray:
    """Convert [0,1] confidence mask into a soft-feathered uint8 luma matte (0..255)."""
    soft = np.clip((confidence - (threshold - 0.15)) / 0.30, 0.0, 1.0)
    if feather_px > 0:
        ksize = int(max(3, round(feather_px * 2) * 2 + 1))
        soft = cv2.GaussianBlur(soft, (ksize, ksize), sigmaX=feather_px, sigmaY=feather_px)
    return np.clip(soft * 255.0, 0, 255).astype(np.uint8)


def generate_subject_matte(
    input_path: Path,
    output_path: Path,
    model_path: Path,
    feather_px: float = 1.5,
    threshold: float = 0.45,
    mode: str = "luma",
) -> dict:
    if not input_path.exists():
        raise FileNotFoundError(f"Input video not found: {input_path}")

    resolved_model = ensure_model(model_path)

    cap = cv2.VideoCapture(str(input_path))
    if not cap.isOpened():
        raise RuntimeError(f"Unable to open video: {input_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 60.0
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    output_path.parent.mkdir(parents=True, exist_ok=True)

    ffmpeg_bin = shutil.which("ffmpeg")
    proc = None
    writer = None

    if ffmpeg_bin:
        if mode == "alpha_webm":
            cmd = [
                ffmpeg_bin,
                "-y",
                "-f", "rawvideo",
                "-vcodec", "rawvideo",
                "-pix_fmt", "rgba",
                "-s", f"{width}x{height}",
                "-r", f"{fps:.6f}",
                "-i", "-",
                "-c:v", "libvpx-vp9",
                "-pix_fmt", "yuva420p",
                "-crf", "24",
                "-b:v", "0",
                str(output_path),
            ]
        else:
            cmd = [
                ffmpeg_bin,
                "-y",
                "-f", "rawvideo",
                "-vcodec", "rawvideo",
                "-pix_fmt", "gray",
                "-s", f"{width}x{height}",
                "-r", f"{fps:.6f}",
                "-i", "-",
                "-c:v", "libx264",
                "-pix_fmt", "yuv420p",
                "-crf", "16",
                "-preset", "fast",
                str(output_path),
            ]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    else:
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
        writer = cv2.VideoWriter(str(output_path), fourcc, fps, (width, height), isColor=True)

    base_options = mp_python.BaseOptions(model_asset_path=str(resolved_model))
    options = vision.ImageSegmenterOptions(
        base_options=base_options,
        running_mode=vision.RunningMode.VIDEO,
        output_category_mask=False,
        output_confidence_masks=True,
    )

    frame_idx = 0
    with vision.ImageSegmenter.create_from_options(options) as segmenter:
        while True:
            ok, frame_bgr = cap.read()
            if not ok:
                break

            frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame_rgb)
            timestamp_ms = int(round((frame_idx / fps) * 1000.0))

            result = segmenter.segment_for_video(mp_image, timestamp_ms)
            if result.confidence_masks and len(result.confidence_masks) > 0:
                # Selfie segmenter outputs foreground confidence in mask index 0 (or 1 if 2-class)
                idx = 1 if len(result.confidence_masks) > 1 else 0
                conf = result.confidence_masks[idx].numpy_view()
                if conf.ndim == 3:
                    conf = conf[:, :, 0]
            else:
                conf = np.ones((height, width), dtype=np.float32)

            matte_u8 = feather_mask(conf, threshold=threshold, feather_px=feather_px)

            if proc and proc.stdin:
                if mode == "alpha_webm":
                    rgba = np.dstack([frame_rgb, matte_u8])
                    proc.stdin.write(rgba.tobytes())
                else:
                    proc.stdin.write(matte_u8.tobytes())
            elif writer is not None:
                writer.write(cv2.cvtColor(matte_u8, cv2.COLOR_GRAY2BGR))

            frame_idx += 1

    cap.release()
    if proc:
        if proc.stdin:
            proc.stdin.close()
        stderr_out = proc.stderr.read().decode("utf-8", errors="ignore") if proc.stderr else ""
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"ffmpeg failed with code {ret}: {stderr_out[-400:]}")
    if writer is not None:
        writer.release()

    return {
        "status": "ok",
        "input": str(input_path),
        "output": str(output_path),
        "mode": mode,
        "frames": frame_idx,
        "expected_frames": total_frames,
        "fps": round(fps, 3),
        "width": width,
        "height": height,
        "feather_px": feather_px,
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="NJ Studio OS v13.0 Subject Matting CLI (MediaPipe Selfie Segmenter)"
    )
    parser.add_argument("--input", "-i", required=True, help="Path to input talking-head MP4")
    parser.add_argument(
        "--output",
        "-o",
        default=None,
        help="Path to output matte video (default: <input_stem>_matte.mp4)",
    )
    parser.add_argument(
        "--mode",
        choices=["luma", "alpha_webm"],
        default="luma",
        help="Output format: luma (*_matte.mp4) or alpha_webm (VP9 yuva420p)",
    )
    parser.add_argument(
        "--feather",
        type=float,
        default=1.5,
        help="Soft edge feathering in pixels (default: 1.5)",
    )
    parser.add_argument(
        "--threshold",
        type=float,
        default=0.45,
        help="Foreground confidence threshold (default: 0.45)",
    )
    parser.add_argument(
        "--model",
        default=str(DEFAULT_MODEL_PATH),
        help="Path to selfie_segmenter.tflite model",
    )

    args = parser.parse_args()
    in_path = Path(args.input)
    if args.output:
        out_path = Path(args.output)
    else:
        ext = ".webm" if args.mode == "alpha_webm" else ".mp4"
        out_path = in_path.with_name(f"{in_path.stem}_matte{ext}")

    summary = generate_subject_matte(
        input_path=in_path,
        output_path=out_path,
        model_path=Path(args.model),
        feather_px=args.feather,
        threshold=args.threshold,
        mode=args.mode,
    )
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
