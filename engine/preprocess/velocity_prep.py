"""
NJ Studio OS v6.6 — Velocity & Speed-Ramp Pre-Processor
Slices video clips into all-keyframe (-g 1) 60fps MP4s cached under .\\cache\\velocity\\
for instant, stutter-free Remotion <Freeze><OffthreadVideo/></Freeze> velocity ramps, plus an
optional FFmpeg minterpolate optical-flow pre-pass for ultra-smooth <0.5x slow motion.
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Optional, Tuple

CACHE_VELOCITY_DIR = Path(r".\cache\velocity")


def _file_cache_key(src: Path, suffix: str) -> str:
    stat = src.stat()
    raw = f"{src.resolve()}|{stat.st_size}|{int(stat.st_mtime)}|{suffix}"
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()[:12]


def probe_clip_info(src: Path) -> dict:
    cmd = [
        "ffprobe", "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate,duration",
        "-of", "json", str(src),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        return {}
    try:
        data = json.loads(res.stdout)
        return (data.get("streams") or [{}])[0]
    except Exception:
        return {}


def detect_black_edges(src: Path, min_duration: float = 0.08, pix_th: float = 0.08) -> Tuple[Optional[float], Optional[float], float]:
    """
    Fast ffmpeg blackdetect pre-check on raw trailer/source clips.
    Returns (trim_start_sec, trim_end_sec, total_duration_sec) if leading/trailing dark fades are found.
    """
    info = probe_clip_info(src)
    duration = float(info.get("duration") or 0.0)
    cmd = [
        "ffmpeg", "-hide_banner", "-v", "info",
        "-i", str(src),
        "-vf", f"blackdetect=d={min_duration}:pix_th={pix_th}",
        "-an", "-f", "null", "-",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    trim_start: Optional[float] = None
    trim_end: Optional[float] = None
    for line in res.stderr.splitlines():
        m = re.search(r"black_start:([\d.]+)\s+black_end:([\d.]+)", line)
        if not m:
            continue
        b_start, b_end = float(m.group(1)), float(m.group(2))
        if b_start <= 0.15 and b_end > 0.05:
            trim_start = max(trim_start or 0.0, b_end)
        elif duration > 0 and b_end >= duration - 0.15 and b_start < duration - 0.05:
            trim_end = min(trim_end or duration, b_start)
    return trim_start, trim_end, duration


def precheck_project_clips(project_dir: Path) -> int:
    """
    Scans raw clips in <project_dir>/assets/(clips|broll|video) with fast ffmpeg blackdetect
    and auto-trims leading/trailing dark fades in-place before Pass 1 render.
    """
    assets_dir = project_dir / "assets"
    if not assets_dir.exists():
        return 0
    trimmed_count = 0
    for sub in ("clips", "broll", "video"):
        folder = assets_dir / sub
        if not folder.exists():
            continue
        for clip in folder.glob("*.mp4"):
            trim_start, trim_end, duration = detect_black_edges(clip)
            if trim_start is None and trim_end is None:
                continue
            ss = trim_start or 0.0
            to = trim_end if (trim_end is not None and trim_end > ss + 0.4) else None
            if to is None and duration > 0 and ss >= duration - 0.4:
                continue
            tmp_out = clip.with_suffix(".trimmed.mp4")
            cmd = ["ffmpeg", "-y", "-ss", f"{ss:.3f}", "-i", str(clip)]
            if to is not None:
                cmd += ["-to", f"{max(0.4, to - ss):.3f}"]
            cmd += ["-c:v", "libx264", "-preset", "fast", "-crf", "16", "-g", "1", "-an", str(tmp_out)]
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.returncode == 0 and tmp_out.exists() and tmp_out.stat().st_size > 10_000:
                tmp_out.replace(clip)
                trimmed_count += 1
                print(f"  [BLACKDETECT AUTO-TRIM] {clip.name}: trimmed ss={ss:.2f}s to={to or duration:.2f}s")
    return trimmed_count


def prepare_velocity_clip(
    src_path: str | Path,
    fps: int = 60,
    max_width: int = 1080,
    slowmo_factor: Optional[float] = None,
    force: bool = False,
) -> Path:
    """
    Pre-slices a source video into an all-keyframe (-c:v libx264 -g 1 -r 60) MP4.
    When slowmo_factor is given and < 0.5 (e.g., 0.35), applies FFmpeg minterpolate
    optical-flow motion interpolation before keyframe encoding.
    """
    src = Path(src_path).resolve()
    if not src.exists():
        raise FileNotFoundError(f"Source clip not found: {src}")

    CACHE_VELOCITY_DIR.mkdir(parents=True, exist_ok=True)
    mode_tag = f"allkey_{fps}fps_w{max_width}"
    if slowmo_factor is not None and slowmo_factor < 0.5:
        mode_tag += f"_optflow_{slowmo_factor:.2f}"

    out_name = f"{src.stem}_{_file_cache_key(src, mode_tag)}_{mode_tag}.mp4"
    out_path = CACHE_VELOCITY_DIR / out_name
    if out_path.exists() and out_path.stat().st_size > 10_000 and not force:
        print(f"  [CACHE HIT] Velocity pre-slice: {out_path}")
        return out_path

    vf_parts = [f"scale='min({max_width},iw)':-2:flags=lanczos"]
    if slowmo_factor is not None and 0.1 <= slowmo_factor < 0.5:
        # Optical-flow pre-pass: generate true 60fps interpolated frames prior to speed slowdown
        pts_mult = round(1.0 / slowmo_factor, 4)
        vf_parts.append(f"setpts={pts_mult}*PTS")
        vf_parts.append(
            f"minterpolate=fps={fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
        )
    else:
        vf_parts.append(f"fps={fps}")

    vf_parts.append("format=yuv420p")
    vf = ",".join(vf_parts)

    cmd = [
        "ffmpeg", "-y",
        "-i", str(src),
        "-vf", vf,
        "-an",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "16",
        "-g", "1",
        "-keyint_min", "1",
        "-bf", "0",
        "-movflags", "+faststart",
        str(out_path),
    ]
    print(f"  [PREP] Encoding all-keyframe 60fps clip -> {out_path.name}")
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not out_path.exists():
        raise RuntimeError(f"velocity_prep failed on {src}:\n{res.stderr}")
    return out_path


def main():
    parser = argparse.ArgumentParser(description="NJ Studio v6.6 Velocity All-Keyframe Preprocessor")
    parser.add_argument("input", help="Input video clip path")
    parser.add_argument("--fps", type=int, default=60, help="Target frame rate (default 60)")
    parser.add_argument("--max-width", type=int, default=1080, help="Max width in pixels (default 1080)")
    parser.add_argument(
        "--slowmo",
        type=float,
        default=None,
        help="Optional slow-mo factor (<0.5 triggers optical-flow minterpolate pre-pass, e.g. 0.35)",
    )
    parser.add_argument("--force", action="store_true", help="Rebuild even if cached")
    args = parser.parse_args()

    out = prepare_velocity_clip(
        args.input,
        fps=args.fps,
        max_width=args.max_width,
        slowmo_factor=args.slowmo,
        force=args.force,
    )
    print(f"[PASS] Velocity clip ready: {out} ({out.stat().st_size / 1024 / 1024:.2f} MB)")


if __name__ == "__main__":
    main()

