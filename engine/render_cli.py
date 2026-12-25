"""
NJ Studio OS v6.6 — Unified Render & Pre-Vis Entry CLI
Supports:
  --previs : Fast 6-frame hero preview (renders/<episode>/previs/ + 3x2 grid in <15s)
  --render : Full 60fps MP4 render (Remotion ANGLE or HyperFrames) + optional audio mux
  --verify : Run 10-gate verify_render.py compliance suite
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qa.previs_cli import run_previs  # noqa: E402
from preprocess.velocity_prep import precheck_project_clips  # noqa: E402

ENGINE_ROOT = Path(r".")


def main():
    parser = argparse.ArgumentParser(description="NJ Studio v6.6 Unified Render CLI")
    parser.add_argument("--project-dir", required=True, help="Episode project directory")
    parser.add_argument("--episode", default=None, help="Render folder name under renders/")
    parser.add_argument("--comp", default="Main", help="Remotion composition ID")
    parser.add_argument("--previs", action="store_true", help="Render ONLY 6 keyframe PNGs + 3x2 grid (<15s)")
    parser.add_argument("--frames", default=None, help="Optional comma-separated 6 frame indices for --previs")
    parser.add_argument("--render", action="store_true", help="Render full 60fps MP4")
    parser.add_argument("--verify", action="store_true", help="Run 10-gate verify_render.py")
    parser.add_argument("--audio", default=None, help="Mastered WAV path to remux on --render")
    parser.add_argument("--out", default=None, help="Final output MP4 path")
    parser.add_argument("--duration", type=float, default=10.0)
    parser.add_argument("--fps", type=int, default=60)
    args = parser.parse_args()

    proj = Path(args.project_dir).resolve()
    ep_slug = args.episode or proj.name
    frames_parsed = [int(x.strip()) for x in args.frames.split(",")] if args.frames else None

    if args.previs:
        run_previs(
            project_dir=proj,
            episode=ep_slug,
            comp_id=args.comp,
            frames=frames_parsed,
            duration_sec=args.duration,
            fps=args.fps,
        )
        if not args.render and not args.verify:
            return

    out_dir = ENGINE_ROOT / "renders" / ep_slug
    out_dir.mkdir(parents=True, exist_ok=True)
    final_mp4 = Path(args.out) if args.out else (out_dir / f"{ep_slug}.mp4")

    if args.render:
        cache_dir = ENGINE_ROOT / "cache"
        cache_dir.mkdir(parents=True, exist_ok=True)
        render_env = os.environ.copy()
        render_env["TEMP"] = str(cache_dir)
        render_env["TMP"] = str(cache_dir)

        precheck_project_clips(proj)

        is_remotion = (proj / "src" / "index.ts").exists()
        raw_mp4 = out_dir / f"raw_{final_mp4.name}"
        if is_remotion:
            cmd = [
                "npx.cmd", "remotion", "render", "src/index.ts", args.comp, str(raw_mp4),
                "--gl=angle", "--concurrency=4", "--jpeg-quality=88", "--overwrite",
            ]
        else:
            cmd = [
                "npx.cmd", "hyperframes", "render", "--fps", str(args.fps),
                "--quality", "looks", "--workers", "4", "-o", str(raw_mp4),
            ]
        subprocess.run(cmd, cwd=str(proj), env=render_env, shell=True, check=True)

        if args.audio and Path(args.audio).exists():
            subprocess.run([
                "ffmpeg", "-y", "-i", str(raw_mp4), "-i", str(args.audio),
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest",
                str(final_mp4),
            ], check=True)
        else:
            raw_mp4.replace(final_mp4)
        print(f"[PASS] Rendered MP4 -> {final_mp4}")

    if args.verify:
        qa_dir = out_dir / "qa"
        qa_dir.mkdir(parents=True, exist_ok=True)
        subprocess.run([
            sys.executable, str(ENGINE_ROOT / "engine" / "qa" / "verify_render.py"),
            "--video", str(final_mp4),
            "--qa-dir", str(qa_dir),
            "--project-dir", str(proj),
        ], check=True)


if __name__ == "__main__":
    main()

