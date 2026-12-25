"""
NJ Studio OS v6.6 — Local Alpha Subject Matte Pre-Pass
Generates clean foreground PNG mattes (cached in .\\cache\\mattes\\)
for TextBehindSubjectLayer depth compositing.
Tries rembg first if installed; otherwise falls back cleanly to a deterministic
FFmpeg / PIL luminance & edge-aware foreground segmentation pass (₹0 local stack).
"""
import argparse
import hashlib
import subprocess
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

CACHE_MATTES_DIR = Path(r".\cache\mattes")


def _matte_cache_path(src: Path, mode: str) -> Path:
    st = src.stat()
    key = hashlib.sha1(f"{src.resolve()}|{st.st_size}|{int(st.st_mtime)}|{mode}".encode("utf-8")).hexdigest()[:10]
    return CACHE_MATTES_DIR / f"{src.stem}_{key}_{mode}.png"


def extract_subject_matte(
    src_path: str | Path,
    frame_sec: float = 0.0,
    mode: str = "auto",
    key_color: str = "0x00FF00",
    similarity: float = 0.22,
    force: bool = False,
) -> Path:
    """
    Produces an RGBA PNG foreground cutout cached in .\\cache\\mattes\\.
    """
    src = Path(src_path).resolve()
    if not src.exists():
        raise FileNotFoundError(f"Input media not found: {src}")

    CACHE_MATTES_DIR.mkdir(parents=True, exist_ok=True)
    out_path = _matte_cache_path(src, f"{mode}_{frame_sec:.2f}")
    if out_path.exists() and out_path.stat().st_size > 2048 and not force:
        print(f"  [CACHE HIT] Matte ready: {out_path}")
        return out_path

    # Extract still PNG first if source is a video
    tmp_still = src
    is_video = src.suffix.lower() in {".mp4", ".mov", ".mkv", ".webm", ".avi"}
    if is_video:
        tmp_still = CACHE_MATTES_DIR / f"_tmp_{src.stem}_{frame_sec:.2f}.png"
        subprocess.run(
            ["ffmpeg", "-y", "-ss", str(frame_sec), "-i", str(src), "-frames:v", "1", str(tmp_still)],
            check=True,
            capture_output=True,
        )

    # Tier 1: Try rembg neural cutout if available
    if mode in ("auto", "rembg"):
        try:
            from rembg import remove  # type: ignore
            raw_bytes = tmp_still.read_bytes()
            out_bytes = remove(raw_bytes)
            out_path.write_bytes(out_bytes)
            if is_video and tmp_still.exists():
                tmp_still.unlink(missing_ok=True)
            print(f"  [PASS] Neural rembg matte saved -> {out_path}")
            return out_path
        except ImportError:
            if mode == "rembg":
                raise RuntimeError("rembg requested explicitly but not installed in this Python environment.")
        except Exception as e:
            print(f"  [WARN] rembg failed ({e}); falling back to deterministic local matte...")

    # Tier 2: FFmpeg chromakey/colorkey when mode == "chromakey" or green background
    if mode == "chromakey":
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(tmp_still),
                "-vf", f"colorkey={key_color}:{similarity}:0.08,format=rgba",
                str(out_path),
            ],
            check=True,
            capture_output=True,
        )
        if is_video and tmp_still.exists():
            tmp_still.unlink(missing_ok=True)
        print(f"  [PASS] FFmpeg colorkey matte saved -> {out_path}")
        return out_path

    # Tier 3: Deterministic PIL edge + contrast subject silhouette extraction
    # Keeps existing alpha if image is already transparent RGBA; otherwise isolates center subject vs border mean.
    im = Image.open(tmp_still).convert("RGBA")
    if "A" in im.getbands():
        alpha_extrema = im.getchannel("A").getextrema()
        if alpha_extrema[0] < 245:
            im.save(out_path, "PNG")
            if is_video and tmp_still.exists():
                tmp_still.unlink(missing_ok=True)
            print(f"  [PASS] Preserved existing alpha matte -> {out_path}")
            return out_path

    w, h = im.size
    rgb = im.convert("RGB")
    # Sample corners to estimate background luminance/color
    corners = [
        rgb.getpixel((4, 4)),
        rgb.getpixel((max(4, w - 5), 4)),
        rgb.getpixel((4, max(4, h - 5))),
        rgb.getpixel((max(4, w - 5), max(4, h - 5))),
    ]
    bg_r = sum(c[0] for c in corners) / 4.0
    bg_g = sum(c[1] for c in corners) / 4.0
    bg_b = sum(c[2] for c in corners) / 4.0

    # Compute Euclidean RGB distance map + center-weighted Gaussian oval prior
    import numpy as np
    arr = np.asarray(rgb, dtype=np.float32)
    dist = np.sqrt(
        (arr[:, :, 0] - bg_r) ** 2
        + (arr[:, :, 1] - bg_g) ** 2
        + (arr[:, :, 2] - bg_b) ** 2
    )
    yy, xx = np.mgrid[0:h, 0:w]
    cx, cy = w * 0.5, h * 0.45
    oval = (((xx - cx) / (w * 0.38)) ** 2 + ((yy - cy) / (h * 0.42)) ** 2)
    prior = np.clip(1.25 - oval, 0.0, 1.0)
    mask_f = np.clip(((dist - 22.0) / 42.0) * (0.45 + 0.55 * prior), 0.0, 1.0)
    mask_img = Image.fromarray((mask_f * 255).astype("uint8"), mode="L").filter(ImageFilter.GaussianBlur(radius=1.5))
    im.putalpha(ImageOps.autocontrast(mask_img, cutoff=2))
    im.save(out_path, "PNG")

    if is_video and tmp_still.exists():
        tmp_still.unlink(missing_ok=True)
    print(f"  [PASS] Deterministic local alpha matte saved -> {out_path}")
    return out_path


def main():
    parser = argparse.ArgumentParser(description="NJ Studio v6.6 Alpha Matte Generator")
    parser.add_argument("input", help="Input PNG/JPG or video path")
    parser.add_argument("--sec", type=float, default=0.0, help="Timestamp in seconds for video input")
    parser.add_argument("--mode", choices=["auto", "rembg", "chromakey", "luma"], default="auto")
    parser.add_argument("--key-color", default="0x00FF00")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    out = extract_subject_matte(
        args.input,
        frame_sec=args.sec,
        mode=args.mode,
        key_color=args.key_color,
        force=args.force,
    )
    print(f"[PASS] Alpha matte ready: {out}")


if __name__ == "__main__":
    main()

