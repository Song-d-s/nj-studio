"""
NJ Studio OS v6.6 — Native 6-Frame Pre-Vis CLI (--previs)
Renders ONLY 6 hero keyframe PNGs (1080x1920) into renders/<episode>/previs/
and stitches a labeled 3x2 approval grid (previs_grid_3x2.png) in < 15 seconds.
Supports both Remotion projects (single-bundle reuse via @remotion/bundler + @remotion/renderer)
and HyperFrames projects (Playwright single-page seek).
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import List, Optional, Tuple

from PIL import Image, ImageDraw, ImageFont

ENGINE_ROOT = Path(r".")
DEFAULT_BROWSER = r".\templates\ali-abassi-remotion-templates\node_modules\.remotion\chrome-headless-shell\win64\chrome-headless-shell-win64\chrome-headless-shell.exe"


def _default_keyframe_indices(duration_sec: float, fps: int) -> List[int]:
    fractions = [0.06, 0.22, 0.39, 0.56, 0.74, 0.90]
    total = max(10, int(round(duration_sec * fps)))
    return [min(total - 2, max(1, int(round(f * total)))) for f in fractions]


def stitch_previs_grid(frame_paths: List[Path], frames: List[int], fps: int, grid_out: Path) -> Path:
    """Composes 6 1080x1920 PNGs into a crisp labeled 3x2 approval grid (1620x1920)."""
    tile_w, tile_h = 540, 960
    cols, rows = 3, 2
    canvas = Image.new("RGB", (tile_w * cols, tile_h * rows), (6, 7, 9))
    draw = ImageDraw.Draw(canvas)

    try:
        font = ImageFont.truetype("arial.ttf", 22)
    except Exception:
        font = ImageFont.load_default()

    for idx, img_path in enumerate(frame_paths[:6]):
        col = idx % cols
        row = idx // cols
        x0 = col * tile_w
        y0 = row * tile_h
        im = Image.open(img_path).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        canvas.paste(im, (x0, y0))

        # Subtle border & hero label pill
        draw.rectangle([x0, y0, x0 + tile_w - 1, y0 + tile_h - 1], outline=(55, 65, 81), width=2)
        f_num = frames[idx] if idx < len(frames) else idx
        t_sec = f_num / float(fps)
        label = f"KF #{idx + 1} | F{f_num:04d} ({t_sec:.2f}s)"
        draw.rectangle([x0 + 12, y0 + 12, x0 + 275, y0 + 48], fill=(10, 12, 16))
        draw.rectangle([x0 + 12, y0 + 12, x0 + 275, y0 + 48], outline=(255, 212, 59), width=2)
        draw.text((x0 + 22, y0 + 19), label, fill=(255, 212, 59), font=font)

    grid_out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(grid_out, "PNG")
    return grid_out


def render_previs_hyperframes(
    proj_dir: Path,
    out_dir: Path,
    frames: List[int],
    fps: int = 60,
) -> List[Path]:
    from playwright.sync_api import sync_playwright

    index_html = proj_dir / "index.html"
    if not index_html.exists():
        raise FileNotFoundError(f"HyperFrames index.html not found in {proj_dir}")

    saved: List[Path] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.goto(f"file:///{str(index_html).replace(os.sep, '/')}", wait_until="load")
        page.wait_for_timeout(800)

        for idx, f_num in enumerate(frames):
            t_sec = f_num / float(fps)
            page.evaluate(f"window.seek && window.seek({t_sec})")
            page.wait_for_timeout(80)
            out_png = out_dir / f"previs_{idx + 1:02d}_f{f_num:04d}.png"
            page.screenshot(path=str(out_png), type="png")
            saved.append(out_png)
        browser.close()
    return saved


def render_previs_remotion(
    proj_dir: Path,
    comp_id: str,
    out_dir: Path,
    frames: List[int],
    use_bundle_cache: bool = True,
) -> List[Path]:
    """
    Bundles the Remotion project into a persistent cache dir on D:\\ when possible
    and renders 6 1080x1920 PNG stills concurrently via a single Chromium instance (<15s).
    """
    entry_point = proj_dir / "src" / "index.ts"
    if not entry_point.exists():
        raise FileNotFoundError(f"Remotion entry not found: {entry_point}")

    browser_exe = DEFAULT_BROWSER if Path(DEFAULT_BROWSER).exists() else ""
    out_files = [str(out_dir / f"previs_{idx + 1:02d}_f{f_num:04d}.png") for idx, f_num in enumerate(frames)]
    bundle_dir = ENGINE_ROOT / "cache" / "previs_bundles" / proj_dir.name
    bundle_dir.mkdir(parents=True, exist_ok=True)
    bundle_meta = bundle_dir / "index.html"

    # Compute source mtime stamp so bundle cache invalidates automatically on edits
    latest_src_mtime = max(
        (p.stat().st_mtime for p in list((proj_dir / "src").rglob("*")) + list((ENGINE_ROOT / "engine" / "primitives").rglob("*")) if p.is_file()),
        default=0.0,
    )
    stamp_file = bundle_dir / ".src_mtime"
    cache_valid = False
    if use_bundle_cache and bundle_meta.exists() and stamp_file.exists():
        try:
            cache_valid = float(stamp_file.read_text().strip()) >= latest_src_mtime
        except Exception:
            cache_valid = False

    js_runner = f"""
const fs = require("fs");
const path = require("path");
const {{ bundle }} = require("@remotion/bundler");
const {{ selectComposition, openBrowser, renderStill }} = require("@remotion/renderer");

(async () => {{
  const webpackOverride = (current) => ({{
    ...current,
    resolve: {{
      ...(current.resolve || {{}}),
      fallback: {{
        ...((current.resolve && current.resolve.fallback) || {{}}),
        fs: false,
        path: false,
      }},
      alias: {{
        ...((current.resolve && current.resolve.alias) || {{}}),
        "@engine/primitives": path.resolve("./engine/primitives"),
        "@engine": path.resolve("./engine"),
        "@assets": path.resolve("./assets"),
      }},
    }},
  }});

  let serveUrl = {json.dumps(str(bundle_dir))};
  if (!{json.dumps(cache_valid)}) {{
    serveUrl = await bundle({{
      entryPoint: {json.dumps(str(entry_point))},
      outDir: {json.dumps(str(bundle_dir))},
      webpackOverride,
    }});
    fs.writeFileSync({json.dumps(str(stamp_file))}, {json.dumps(str(latest_src_mtime))});
  }}

  const browser = await openBrowser("chrome", {{
    {f'browserExecutable: {json.dumps(browser_exe)},' if browser_exe else ''}
    chromiumOptions: {{ gl: "angle" }},
  }});

  try {{
    const comp = await selectComposition({{
      serveUrl,
      id: {json.dumps(comp_id)},
      puppeteerInstance: browser,
      timeoutInMilliseconds: 90000,
    }});

    const jobs = {json.dumps(list(zip(frames, out_files)))};
    for (const [frame, output] of jobs) {{
      await renderStill({{
        composition: comp,
        serveUrl,
        frame,
        output,
        imageFormat: "png",
        puppeteerInstance: browser,
        chromiumOptions: {{ gl: "angle" }},
        timeoutInMilliseconds: 90000,
      }});
    }}
  }} finally {{
    await browser.close({{ silent: true }});
  }}
}})().catch((err) => {{
  console.error(err);
  process.exit(1);
}});
"""
    with tempfile.NamedTemporaryFile("w", suffix=".cjs", delete=False, dir=str(ENGINE_ROOT / "cache"), encoding="utf-8") as tf:
        tf.write(js_runner)
        script_path = Path(tf.name)

    try:
        env = os.environ.copy()
        env["NODE_PATH"] = str(ENGINE_ROOT / "node_modules")
        env["TEMP"] = str(ENGINE_ROOT / "cache")
        env["TMP"] = str(ENGINE_ROOT / "cache")
        res = subprocess.run(["node", str(script_path)], cwd=str(proj_dir), env=env, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"Remotion previs runner failed:\n{res.stdout}\n{res.stderr}")
    finally:
        script_path.unlink(missing_ok=True)

    return [Path(p) for p in out_files]


def stitch_beat_stills_grid(
    frame_paths: List[Path],
    beat_labels: List[str],
    frames: List[int],
    fps: int,
    grid_out: Path,
) -> Path:
    """Composes 1 keyframe per beat into a clean labeled JPEG contact grid (beat_stills_grid.jpg)."""
    count = max(1, len(frame_paths))
    cols = 3 if count <= 9 else 4
    rows = (count + cols - 1) // cols
    tile_w, tile_h = 360, 640
    canvas = Image.new("RGB", (tile_w * cols, tile_h * rows), (12, 13, 16))
    draw = ImageDraw.Draw(canvas)

    try:
        font = ImageFont.truetype("arial.ttf", 18)
    except Exception:
        font = ImageFont.load_default()

    for idx, img_path in enumerate(frame_paths):
        col = idx % cols
        row = idx // cols
        x0 = col * tile_w
        y0 = row * tile_h
        im = Image.open(img_path).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        canvas.paste(im, (x0, y0))
        draw.rectangle([x0, y0, x0 + tile_w - 1, y0 + tile_h - 1], outline=(55, 65, 81), width=2)

        f_num = frames[idx] if idx < len(frames) else idx
        t_sec = f_num / float(fps)
        b_lbl = beat_labels[idx] if idx < len(beat_labels) else f"B{idx + 1:02d}"
        label = f"{b_lbl[:18]} @ {t_sec:.2f}s"
        draw.rectangle([x0 + 8, y0 + 8, x0 + tile_w - 12, y0 + 38], fill=(10, 12, 16))
        draw.rectangle([x0 + 8, y0 + 8, x0 + tile_w - 12, y0 + 38], outline=(204, 255, 0), width=1)
        draw.text((x0 + 16, y0 + 14), label, fill=(204, 255, 0), font=font)

    grid_out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(grid_out, "JPEG", quality=90)
    return grid_out


def _extract_beat_frames_from_project(project_dir: Path, fps: int) -> Tuple[List[int], List[str]]:
    """Extracts 1 representative frame + label per beat from director_cut.json or storyboard.json."""
    dc_candidates = [
        project_dir / "data" / "director_cut.json",
        project_dir / "director_cut.json",
        project_dir.parent / "data" / "director_cut.json",
    ]
    for dc_path in dc_candidates:
        if dc_path.exists():
            data = json.loads(dc_path.read_text(encoding="utf-8"))
            shots = data.get("shots") or []
            if shots:
                eff_fps = int((data.get("project_meta") or {}).get("fps") or fps)
                frames: List[int] = []
                labels: List[str] = []
                for idx, sh in enumerate(shots):
                    s_s = float(sh.get("start_s", 0.0))
                    e_s = float(sh.get("end_s", s_s + 1.0))
                    mid_s = s_s + min(0.45, max(0.08, (e_s - s_s) * 0.45))
                    frames.append(max(0, int(round(mid_s * eff_fps))))
                    labels.append(f"{sh.get('shot_id', f'S{idx+1:02d}')} {sh.get('beat', '')}".strip())
                return frames, labels

    sb_candidates = [
        project_dir / "data" / "storyboard.json",
        project_dir / "storyboard.json",
        project_dir.parent / "data" / "storyboard.json",
    ]
    for sb_path in sb_candidates:
        if sb_path.exists():
            sb = json.loads(sb_path.read_text(encoding="utf-8"))
            scenes = sb.get("scenes") or []
            if scenes:
                eff_fps = int(sb.get("fps") or fps)
                frames = []
                labels = []
                for idx, sc in enumerate(scenes):
                    sf = int(sc.get("startFrame", round(float(sc.get("startTime", 0.0)) * eff_fps)))
                    ef = int(sc.get("endFrame", round(float(sc.get("endTime", sf / eff_fps + 1.0)) * eff_fps)))
                    mid_f = sf + min(int(0.45 * eff_fps), max(2, int((ef - sf) * 0.45)))
                    frames.append(max(0, mid_f))
                    labels.append(f"{sc.get('id', f'B{idx+1:02d}')} {sc.get('title', '')}".strip())
                return frames, labels

    return [], []


def run_stills_grid(
    project_dir: Path,
    episode: Optional[str] = None,
    comp_id: Optional[str] = None,
    duration_sec: float = 10.0,
    fps: int = 60,
) -> Path:
    """
    NJ Studio OS v8.0 Stills-First Approval Gate (--stills-grid):
    Renders 1 representative PNG per beat and writes beat_stills_grid.jpg before 60fps MP4 encoding.
    """
    t0 = time.perf_counter()
    project_dir = project_dir.resolve()
    ep_slug = episode or project_dir.name
    out_dir = ENGINE_ROOT / "renders" / ep_slug / "previs"
    out_dir.mkdir(parents=True, exist_ok=True)

    kf_list, beat_labels = _extract_beat_frames_from_project(project_dir, fps)
    if not kf_list:
        kf_list = _default_keyframe_indices(duration_sec, fps)
        beat_labels = [f"BEAT_{i + 1:02d}" for i in range(len(kf_list))]

    is_remotion = (project_dir / "src" / "index.ts").exists()
    print(f"=== NJ Studio v8.0 --stills-grid ({'Remotion' if is_remotion else 'HyperFrames'}) ===")
    print(f"  Project : {project_dir}")
    print(f"  Beats   : {len(kf_list)}")

    if is_remotion:
        pngs = render_previs_remotion(project_dir, comp_id or "Main", out_dir, kf_list)
    else:
        pngs = render_previs_hyperframes(project_dir, out_dir, kf_list, fps=fps)

    grid_out = out_dir / "beat_stills_grid.jpg"
    stitch_beat_stills_grid(pngs, beat_labels, kf_list, fps, grid_out)
    elapsed = time.perf_counter() - t0
    print(f"[PASS] Beat stills grid ({len(pngs)} beats) saved in {elapsed:.2f}s -> {grid_out}")
    return grid_out


def run_previs(
    project_dir: Path,
    episode: Optional[str] = None,
    comp_id: Optional[str] = None,
    frames: Optional[List[int]] = None,
    duration_sec: float = 10.0,
    fps: int = 60,
) -> Path:
    t0 = time.perf_counter()
    project_dir = project_dir.resolve()
    ep_slug = episode or project_dir.name
    out_dir = ENGINE_ROOT / "renders" / ep_slug / "previs"
    out_dir.mkdir(parents=True, exist_ok=True)

    kf_list = frames if frames and len(frames) == 6 else _default_keyframe_indices(duration_sec, fps)
    is_remotion = (project_dir / "src" / "index.ts").exists()

    print(f"=== NJ Studio v6.6 --previs ({'Remotion' if is_remotion else 'HyperFrames'}) ===")
    print(f"  Project  : {project_dir}")
    print(f"  Frames   : {kf_list}")
    print(f"  Output   : {out_dir}")

    if is_remotion:
        if not comp_id:
            comp_id = "ShowcaseV66"
        pngs = render_previs_remotion(project_dir, comp_id, out_dir, kf_list)
    else:
        pngs = render_previs_hyperframes(project_dir, out_dir, kf_list, fps=fps)

    grid_path = stitch_previs_grid(pngs, kf_list, fps, out_dir / "previs_grid_3x2.png")

    # Gate 7.5 "Anti-Slop" automated audit on the 6 static --previs PNGs
    try:
        sys.path.insert(0, str(ENGINE_ROOT))
        from engine.qa.verify_render import audit_anti_slop_visual_quality
        p75, _ = audit_anti_slop_visual_quality(frame_paths=pngs, project_dir=str(project_dir))
        if not p75:
            print("[WARN] Gate 7.5 flagged anti-slop issues on --previs keyframes! Review before full MP4 render.")
    except Exception as e:
        print(f"[WARN] Gate 7.5 --previs check skipped ({e})")

    elapsed = time.perf_counter() - t0
    print(f"[PASS] 6 hero PNGs + 3x2 grid rendered in {elapsed:.2f}s -> {grid_path}")
    return grid_path


def main():
    parser = argparse.ArgumentParser(description="NJ Studio v6.6 Fast 6-Frame Pre-Vis Renderer")
    parser.add_argument("--project-dir", required=True, help="Path to episode project directory")
    parser.add_argument("--episode", default=None, help="Episode render subfolder name")
    parser.add_argument("--comp", default=None, help="Remotion composition ID (auto for HyperFrames)")
    parser.add_argument("--frames", default=None, help="Comma-separated 6 frame numbers (e.g. 36,132,234,336,444,540)")
    parser.add_argument("--duration", type=float, default=10.0)
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--stills-grid", action="store_true", help="Export 1 keyframe per beat into beat_stills_grid.jpg before full 60fps render")
    args = parser.parse_args()

    if args.stills_grid:
        run_stills_grid(
            project_dir=Path(args.project_dir),
            episode=args.episode,
            comp_id=args.comp,
            duration_sec=args.duration,
            fps=args.fps,
        )
        return

    frames_parsed = [int(x.strip()) for x in args.frames.split(",")] if args.frames else None
    run_previs(
        project_dir=Path(args.project_dir),
        episode=args.episode,
        comp_id=args.comp,
        frames=frames_parsed,
        duration_sec=args.duration,
        fps=args.fps,
    )


if __name__ == "__main__":
    main()

