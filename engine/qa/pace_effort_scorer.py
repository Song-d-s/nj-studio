#!/usr/bin/env python3
"""
NJ STUDIO OS v8.0 — SELF-SCORING PACE & EFFORT ENGINE
Location: .\\engine\\qa\\pace_effort_scorer.py

Samples frames across a rendered MP4 (and optional director_cut.json) and evaluates:
  - motion_score       (target >= 5.0)
  - big_moments_per_s  (target >= 0.65)
  - flat_stretch_pct   (target <= 25.0%)

Usage:
  python engine\\qa\\pace_effort_scorer.py <mp4_path> [--director-cut director_cut.json] [--json]
  python engine\\qa\\pace_effort_scorer.py --self-test
"""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np

ENGINE_ROOT = Path(r".")

MIN_MOTION_SCORE = 5.0
MIN_BIG_MOMENTS_PER_S = 0.65
MAX_FLAT_STRETCH_PCT = 25.0


def _sample_video_frames(mp4_path: Path, sample_fps: float = 5.0) -> Tuple[float, List[Tuple[float, np.ndarray]]]:
    """Reads video at sample_fps (~0.20s interval) using OpenCV."""
    cap = cv2.VideoCapture(str(mp4_path))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {mp4_path}")

    native_fps = float(cap.get(cv2.CAP_PROP_FPS) or 60.0)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration_s = frame_count / max(1.0, native_fps)
    step_frames = max(1, int(round(native_fps / max(1.0, sample_fps))))

    samples: List[Tuple[float, np.ndarray]] = []
    idx = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if idx % step_frames == 0:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            small = cv2.resize(gray, (180, 320), interpolation=cv2.INTER_AREA)
            samples.append((idx / native_fps, small))
        idx += 1

    cap.release()
    if duration_s <= 0 and samples:
        duration_s = samples[-1][0]
    return duration_s, samples


def score_pace_and_effort(
    mp4_path: Path,
    director_cut_path: Optional[Path] = None,
    sample_fps: float = 5.0,
) -> Dict[str, Any]:
    """Computes motion_score, big_moments_per_s, flat_stretch_pct, and fix_list."""
    duration_s, samples = _sample_video_frames(mp4_path, sample_fps=sample_fps)
    if len(samples) < 2 or duration_s <= 0:
        return {
            "status": "NOT READY",
            "passed": False,
            "duration_s": round(duration_s, 2),
            "motion_score": 0.0,
            "big_moments_per_s": 0.0,
            "flat_stretch_pct": 100.0,
            "fix_list": ["0.00-end: Video has too few frames to evaluate pace."],
        }

    # Compute frame-to-frame normalized pixel delta + histogram shift
    step_metrics: List[Dict[str, float]] = []
    prev_img = samples[0][1].astype(np.float32)
    prev_hist = cv2.calcHist([samples[0][1]], [0], None, [32], [0, 256]).flatten()
    prev_hist /= max(1.0, float(prev_hist.sum()))

    for t_s, img in samples[1:]:
        cur_f = img.astype(np.float32)
        mad_norm = float(np.mean(np.abs(cur_f - prev_img)) / 255.0)
        # Active pixel fraction (pixels changing > 6/255)
        active_frac = float(np.mean(np.abs(cur_f - prev_img) > 6.0))

        cur_hist = cv2.calcHist([img], [0], None, [32], [0, 256]).flatten()
        cur_hist /= max(1.0, float(cur_hist.sum()))
        hist_delta = float(0.5 * np.sum(np.abs(cur_hist - prev_hist)))

        energy = mad_norm * 1.15 + active_frac * 0.20 + hist_delta * 0.45
        step_metrics.append({
            "t_s": t_s,
            "mad_norm": mad_norm,
            "active_frac": active_frac,
            "hist_delta": hist_delta,
            "energy": energy,
        })
        prev_img = cur_f
        prev_hist = cur_hist

    # Detect visual big moments (cuts, graphic slams, major motion surges) with 0.45s refractory period
    big_moment_times: List[float] = []
    for m in step_metrics:
        is_event = (
            m["mad_norm"] >= 0.024
            or m["hist_delta"] >= 0.12
            or m["active_frac"] >= 0.22
            or m["energy"] >= 0.065
        )
        if is_event:
            if not big_moment_times or (m["t_s"] - big_moment_times[-1]) >= 0.45:
                big_moment_times.append(m["t_s"])

    # Optionally incorporate director_cut.json beat/prop/polarity moments ONLY when verified against real pixel activity
    cut_timestamps: List[float] = []
    if director_cut_path and director_cut_path.exists():
        dc = json.loads(director_cut_path.read_text(encoding="utf-8"))
        for sh in dc.get("shots") or []:
            cut_timestamps.append(float(sh.get("start_s", 0.0)))
            if sh.get("polarity_flip"):
                cut_timestamps.append(float(sh.get("start_s", 0.0)) + 0.05)

    # Identify flat stretches (>= 1.8s continuous window where visual change stays very low)
    flat_stretches: List[Tuple[float, float]] = []
    flat_start: Optional[float] = None
    dt_step = duration_s / max(1, len(step_metrics))

    for m in step_metrics:
        is_flat = m["mad_norm"] < 0.011 and m["active_frac"] < 0.08 and m["hist_delta"] < 0.05
        if is_flat:
            if flat_start is None:
                flat_start = max(0.0, m["t_s"] - dt_step)
        else:
            if flat_start is not None:
                span = m["t_s"] - flat_start
                if span >= 1.8:
                    flat_stretches.append((flat_start, m["t_s"]))
                flat_start = None
    if flat_start is not None:
        span = duration_s - flat_start
        if span >= 1.8:
            flat_stretches.append((flat_start, duration_s))

    total_flat_s = sum(e - s for s, e in flat_stretches)
    flat_stretch_pct = round(min(100.0, (total_flat_s / max(0.1, duration_s)) * 100.0), 1)
    big_moments_per_s = round(len(big_moment_times) / max(0.5, duration_s), 2)

    mean_energy = float(np.mean([m["energy"] for m in step_metrics]))
    mean_active = float(np.mean([m["active_frac"] for m in step_metrics]))
    # Calibrate 0..10 motion_score so dynamic 0.6-1.5s beats score ~6.5-9.5 and flat videos < 3.5
    energy_pts = min(6.0, mean_energy * 58.0 + mean_active * 4.5)
    moment_pts = min(4.0, (big_moments_per_s / 0.85) * 4.0)
    motion_score = round(min(10.0, energy_pts + moment_pts), 2)

    fix_list: List[str] = []
    for fs, fe in flat_stretches:
        fix_list.append(
            f"{fs:.2f}-{fe:.2f}s: flat stretch ({fe - fs:.2f}s) -> add visual beat, prop animation, or polarity flip"
        )
    if motion_score < MIN_MOTION_SCORE and not fix_list:
        fix_list.append(
            f"0.00-{duration_s:.2f}s: low overall motion_score ({motion_score:.2f} < {MIN_MOTION_SCORE}) -> intensify aeSnap/camera push & micro-motion"
        )
    if big_moments_per_s < MIN_BIG_MOMENTS_PER_S:
        fix_list.append(
            f"0.00-{duration_s:.2f}s: low visual cadence ({big_moments_per_s:.2f}/s < {MIN_BIG_MOMENTS_PER_S}/s) -> trigger visual event every 0.6-1.5s"
        )

    passed = (
        motion_score >= MIN_MOTION_SCORE
        and big_moments_per_s >= MIN_BIG_MOMENTS_PER_S
        and flat_stretch_pct <= MAX_FLAT_STRETCH_PCT
    )

    return {
        "status": "READY (PASS)" if passed else "NOT READY",
        "passed": passed,
        "duration_s": round(duration_s, 2),
        "motion_score": motion_score,
        "big_moments_per_s": big_moments_per_s,
        "big_moments_count": len(big_moment_times),
        "flat_stretch_pct": flat_stretch_pct,
        "flat_stretches": [{"start_s": round(s, 2), "end_s": round(e, 2)} for s, e in flat_stretches],
        "director_cut_beats": len(cut_timestamps),
        "thresholds": {
            "motion_score_min": MIN_MOTION_SCORE,
            "big_moments_per_s_min": MIN_BIG_MOMENTS_PER_S,
            "flat_stretch_pct_max": MAX_FLAT_STRETCH_PCT,
        },
        "fix_list": fix_list,
    }


def _write_synthetic_video(out_path: Path, dynamic: bool, duration_s: float = 6.0, fps: int = 30) -> None:
    """Generates a deterministic test MP4 on D:\\cache for --self-test."""
    w, h = 270, 480
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(out_path), fourcc, float(fps), (w, h))
    if not writer.isOpened():
        raise RuntimeError(f"Failed to initialize VideoWriter for {out_path}")

    total_frames = int(round(duration_s * fps))
    palettes = [
        ((244, 241, 234), (29, 59, 255)),
        ((20, 18, 17), (0, 255, 204)),
        ((15, 20, 24), (46, 184, 245)),
        ((239, 236, 228), (70, 57, 230)),
    ]

    for f in range(total_frames):
        if dynamic:
            # Polarity flip every 0.8s (24 frames) + moving bar/circle prop every frame
            beat_idx = (f // 24) % len(palettes)
            bg, fg = palettes[beat_idx]
            img = np.full((h, w, 3), bg, dtype=np.uint8)
            cx = int(45 + ((f * 11) % (w - 90)))
            cy = int(120 + 90 * np.sin(f * 0.28))
            rad = int(28 + 18 * np.sin(f * 0.35))
            cv2.circle(img, (cx, cy), max(12, rad), fg, -1)
            bar_w = int(40 + ((f * 17) % 190))
            cv2.rectangle(img, (30, 320), (30 + bar_w, 375), fg, -1)
        else:
            # Flat static frame for 5.2s, subtle static hold
            img = np.full((h, w, 3), (22, 24, 28), dtype=np.uint8)
            cv2.rectangle(img, (60, 180), (210, 280), (80, 90, 110), -1)
        writer.write(img)

    writer.release()


def run_self_test() -> int:
    print("=== pace_effort_scorer.py --self-test ===")
    cache_dir = ENGINE_ROOT / "cache"
    cache_dir.mkdir(parents=True, exist_ok=True)
    dyn_mp4 = cache_dir / "_selftest_pace_dynamic.mp4"
    flat_mp4 = cache_dir / "_selftest_pace_flat.mp4"

    try:
        _write_synthetic_video(dyn_mp4, dynamic=True, duration_s=6.0, fps=30)
        _write_synthetic_video(flat_mp4, dynamic=False, duration_s=6.0, fps=30)

        res_dyn = score_pace_and_effort(dyn_mp4)
        print(
            f"  Dynamic fixture: {res_dyn['status']} | motion_score={res_dyn['motion_score']} "
            f"| big_moments/s={res_dyn['big_moments_per_s']} | flat={res_dyn['flat_stretch_pct']}%"
        )
        if not res_dyn["passed"]:
            print(f"  [FAIL] Dynamic fixture unexpectedly failed: {res_dyn}")
            return 1

        res_flat = score_pace_and_effort(flat_mp4)
        print(
            f"  Flat fixture   : {res_flat['status']} | motion_score={res_flat['motion_score']} "
            f"| big_moments/s={res_flat['big_moments_per_s']} | flat={res_flat['flat_stretch_pct']}%"
        )
        if res_flat["passed"] or not res_flat["fix_list"]:
            print(f"  [FAIL] Flat fixture should have failed with fix_list: {res_flat}")
            return 1
        print(f"  [PASS] Flat fixture generated fix_list: {res_flat['fix_list'][0]}")
    finally:
        dyn_mp4.unlink(missing_ok=True)
        flat_mp4.unlink(missing_ok=True)

    print("=== SELF-TEST PASS ===")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="NJ Studio OS v8.0 Self-Scoring Pace & Effort Engine")
    parser.add_argument("mp4_path", nargs="?", help="Path to rendered MP4")
    parser.add_argument("--director-cut", default=None, help="Optional path to director_cut.json")
    parser.add_argument("--json", action="store_true", help="Print JSON payload")
    parser.add_argument("--self-test", action="store_true", help="Run synthetic passing + failing fixture self-tests")
    args = parser.parse_args()

    if args.self_test:
        return run_self_test()

    if not args.mp4_path:
        parser.error("Provide <mp4_path> or --self-test")

    mp4 = Path(args.mp4_path).resolve()
    if not mp4.exists():
        print(f"[FAIL] MP4 not found: {mp4}")
        return 1

    dc_path = Path(args.director_cut).resolve() if args.director_cut else None
    report = score_pace_and_effort(mp4, director_cut_path=dc_path)

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print("=================================================================")
        print(f"  NJ STUDIO OS v8.0 — PACE & EFFORT REPORT: {report['status']}")
        print("=================================================================")
        print(f"  Duration           : {report['duration_s']}s")
        print(f"  Motion Score       : {report['motion_score']} (Target >= {MIN_MOTION_SCORE})")
        print(f"  Big Moments / sec  : {report['big_moments_per_s']}/s (Target >= {MIN_BIG_MOMENTS_PER_S}/s)")
        print(f"  Flat Stretch %     : {report['flat_stretch_pct']}% (Target <= {MAX_FLAT_STRETCH_PCT}%)")
        if report["fix_list"]:
            print("\n  Timestamp Fix List:")
            for item in report["fix_list"]:
                print(f"    - {item}")
        print("=================================================================")

    return 0 if report["passed"] else 2


if __name__ == "__main__":
    sys.exit(main())
