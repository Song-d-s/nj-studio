#!/usr/bin/env python3
"""
NJ STUDIO OS v9.6 — CINEMA MICRO-SFX SYNTHESIZER (24 STEMS, 48kHz STEREO)
Location: .\\engine\\audio\\build_v9_cinema_sfx_pack.py

Synthesizes 24 clean, subtle, non-cheesy cinema micro-SFX WAVs into:
  .\\assets\\sfx_v9_cinema\\<category>\\*.wav
across 6 categories (4 distinct variations each):
  - sub_hits
  - air_whooshes
  - tactile_paper
  - mechanical_clicks
  - marker_strokes
  - tonal_swells
"""

import json
import math
import wave
from pathlib import Path
from typing import Dict, List
import numpy as np

SR = 48000
OUT_ROOT = Path(r".\assets\sfx_v9_cinema")


def _pink_noise(rng: np.random.Generator, n: int) -> np.ndarray:
    """Paul Kellet's pink noise approximation."""
    white = rng.standard_normal(n)
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0
    out = np.empty(n, dtype=np.float64)
    for i in range(n):
        w = white[i]
        b0 = 0.99886 * b0 + w * 0.0555179
        b1 = 0.99332 * b1 + w * 0.0750759
        b2 = 0.96900 * b2 + w * 0.1538520
        b3 = 0.86650 * b3 + w * 0.3104856
        b4 = 0.55000 * b4 + w * 0.5329522
        b5 = -0.7616 * b5 - w * 0.0168980
        out[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362
        b6 = w * 0.115926
    mx = np.max(np.abs(out)) + 1e-9
    return out / mx


def _one_pole_lp(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    rc = 1.0 / (2.0 * math.pi * max(20.0, cutoff_hz))
    dt = 1.0 / SR
    alpha = dt / (rc + dt)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = acc + alpha * (x[i] - acc)
        y[i] = acc
    return y


def _one_pole_hp(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    return x - _one_pole_lp(x, cutoff_hz)


def _save_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray, peak_db: float = -3.0) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))), 1e-9)
    target = 10.0 ** (peak_db / 20.0)
    scale = target / peak
    l_i16 = np.clip(left * scale * 32767.0, -32767, 32767).astype(np.int16)
    r_i16 = np.clip(right * scale * 32767.0, -32767, 32767).astype(np.int16)
    interleaved = np.empty(len(l_i16) * 2, dtype=np.int16)
    interleaved[0::2] = l_i16
    interleaved[1::2] = r_i16
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())


def build_sub_hits(rng: np.random.Generator) -> List[Path]:
    configs = [
        ("sub_hit_01.wav", 1.15, 62.0, 42.0, 0.012),
        ("sub_hit_02.wav", 0.85, 58.0, 45.0, 0.008),
        ("sub_hit_03.wav", 1.35, 65.0, 38.0, 0.016),
        ("sub_hit_04.wav", 0.65, 54.0, 44.0, 0.006),
    ]
    paths: List[Path] = []
    for fname, dur, f_start, f_end, atk in configs:
        n = int(SR * dur)
        t = np.linspace(0.0, dur, n, endpoint=False)
        freq = f_end + (f_start - f_end) * np.exp(-t * 6.5)
        phase = 2.0 * math.pi * np.cumsum(freq) / SR
        env = np.minimum(1.0, t / atk) * np.exp(-t * (4.2 / dur))
        sub = np.sin(phase) * env + 0.22 * np.sin(phase * 2.0) * np.exp(-t * 10.0)
        thud_noise = _one_pole_lp(rng.standard_normal(n), 180.0) * np.exp(-t * 28.0) * 0.25
        sig = _one_pole_lp(sub + thud_noise, 240.0)
        out = OUT_ROOT / "sub_hits" / fname
        _save_stereo_wav(out, sig, sig, peak_db=-2.5)
        paths.append(out)
    return paths


def build_air_whooshes(rng: np.random.Generator) -> List[Path]:
    configs = [
        ("air_whoosh_01.wav", 0.55, 550.0, -0.5, 0.5),
        ("air_whoosh_02.wav", 0.42, 720.0, 0.5, -0.5),
        ("air_whoosh_03.wav", 0.78, 440.0, -0.3, 0.3),
        ("air_whoosh_04.wav", 0.34, 880.0, 0.0, 0.0),
    ]
    paths: List[Path] = []
    for fname, dur, lp_hz, pan_a, pan_b in configs:
        n = int(SR * dur)
        t = np.linspace(0.0, dur, n, endpoint=False)
        pn = _one_pole_hp(_one_pole_lp(_pink_noise(rng, n), lp_hz), 90.0)
        env = (np.sin(math.pi * (t / dur)) ** 1.8)
        sig = pn * env
        pan = np.linspace(pan_a, pan_b, n)
        left = sig * np.sqrt(0.5 * (1.0 - pan))
        right = sig * np.sqrt(0.5 * (1.0 + pan))
        out = OUT_ROOT / "air_whooshes" / fname
        _save_stereo_wav(out, left, right, peak_db=-5.0)
        paths.append(out)
    return paths


def build_tactile_paper(rng: np.random.Generator) -> List[Path]:
    configs = [
        ("tactile_paper_01_slide.wav", 0.36, 1600.0, 280.0),
        ("tactile_paper_02_page_turn.wav", 0.44, 1950.0, 320.0),
        ("tactile_paper_03_folder_flip.wav", 0.28, 1400.0, 220.0),
        ("tactile_paper_04_tape_peel.wav", 0.52, 2200.0, 420.0),
    ]
    paths: List[Path] = []
    for idx, (fname, dur, lp_hz, hp_hz) in enumerate(configs):
        n = int(SR * dur)
        t = np.linspace(0.0, dur, n, endpoint=False)
        raw = _one_pole_hp(_one_pole_lp(_pink_noise(rng, n), lp_hz), hp_hz)
        # Dry friction micro-texture modulation
        mod = 0.65 + 0.35 * np.sin(2.0 * math.pi * (16.0 + idx * 5.0) * t)
        env = np.minimum(1.0, t / 0.025) * np.exp(-t * (5.5 + idx * 0.8))
        sig = raw * mod * env
        out = OUT_ROOT / "tactile_paper" / fname
        _save_stereo_wav(out, sig, sig * 0.96, peak_db=-6.0)
        paths.append(out)
    return paths


def build_mechanical_clicks(rng: np.random.Generator) -> List[Path]:
    configs = [
        ("mechanical_click_01_leica_shutter.wav", 0.14, 1350.0, 42.0),
        ("mechanical_click_02_split_flap.wav", 0.11, 980.0, 55.0),
        ("mechanical_click_03_keycap_thock.wav", 0.13, 620.0, 36.0),
        ("mechanical_click_04_glass_tap.wav", 0.12, 1650.0, 48.0),
    ]
    paths: List[Path] = []
    for idx, (fname, dur, tone_hz, decay) in enumerate(configs):
        n = int(SR * dur)
        t = np.linspace(0.0, dur, n, endpoint=False)
        body = np.sin(2.0 * math.pi * tone_hz * t) * np.exp(-t * decay)
        low_thock = np.sin(2.0 * math.pi * (145.0 - idx * 12.0) * t) * np.exp(-t * 34.0) * 0.65
        transient = _one_pole_lp(rng.standard_normal(n), 2100.0) * np.exp(-t * 95.0) * 0.45
        sig = _one_pole_lp(body + low_thock + transient, 2400.0)
        out = OUT_ROOT / "mechanical_clicks" / fname
        _save_stereo_wav(out, sig, sig, peak_db=-5.5)
        paths.append(out)
    return paths


def build_marker_strokes(rng: np.random.Generator) -> List[Path]:
    configs = [
        ("marker_stroke_01_highlighter.wav", 0.28, 1750.0, 520.0),
        ("marker_stroke_02_highlighter_long.wav", 0.38, 1650.0, 480.0),
        ("marker_stroke_03_pen_circle.wav", 0.32, 2100.0, 650.0),
        ("marker_stroke_04_pen_underline.wav", 0.24, 1900.0, 580.0),
    ]
    paths: List[Path] = []
    for idx, (fname, dur, lp_hz, hp_hz) in enumerate(configs):
        n = int(SR * dur)
        t = np.linspace(0.0, dur, n, endpoint=False)
        noise = _one_pole_hp(_one_pole_lp(_pink_noise(rng, n), lp_hz), hp_hz)
        grain = 0.72 + 0.28 * np.sin(2.0 * math.pi * (28.0 + idx * 7.0) * t)
        env = np.sin(math.pi * (t / dur)) ** 0.7
        sig = noise * grain * env
        out = OUT_ROOT / "marker_strokes" / fname
        _save_stereo_wav(out, sig, sig * 0.94, peak_db=-6.5)
        paths.append(out)
    return paths


def build_tonal_swells(rng: np.random.Generator) -> List[Path]:
    configs = [
        ("tonal_swell_01_cello_riser.wav", 1.40, 110.0, True),
        ("tonal_swell_02_pad_riser.wav", 1.20, 146.83, True),
        ("tonal_swell_03_glass_chime.wav", 1.10, 523.25, False),
        ("tonal_swell_04_warm_chime.wav", 0.95, 392.00, False),
    ]
    paths: List[Path] = []
    for fname, dur, f0, is_riser in configs:
        n = int(SR * dur)
        t = np.linspace(0.0, dur, n, endpoint=False)
        if is_riser:
            env = (t / dur) ** 1.9 * np.exp(-np.maximum(0.0, t - dur * 0.88) * 18.0)
            sig = (
                0.65 * np.sin(2.0 * math.pi * f0 * t)
                + 0.35 * np.sin(2.0 * math.pi * (f0 * 1.5) * t)
                + 0.15 * np.sin(2.0 * math.pi * (f0 * 2.0) * t)
            ) * env
            sig = _one_pole_lp(sig, 680.0)
        else:
            env = np.minimum(1.0, t / 0.015) * np.exp(-t * 3.6)
            sig = (
                0.70 * np.sin(2.0 * math.pi * f0 * t)
                + 0.30 * np.sin(2.0 * math.pi * (f0 * 1.5) * t)
            ) * env
            sig = _one_pole_lp(sig, 1800.0)
        # Tiny stereo width
        left = sig
        right = np.roll(sig, 18) * 0.97
        out = OUT_ROOT / "tonal_swells" / fname
        _save_stereo_wav(out, left, right, peak_db=-5.5)
        paths.append(out)
    return paths


def main() -> None:
    rng = np.random.default_rng(96)
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    manifest: Dict[str, List[str]] = {
        "sub_hits": [str(p) for p in build_sub_hits(rng)],
        "air_whooshes": [str(p) for p in build_air_whooshes(rng)],
        "tactile_paper": [str(p) for p in build_tactile_paper(rng)],
        "mechanical_clicks": [str(p) for p in build_mechanical_clicks(rng)],
        "marker_strokes": [str(p) for p in build_marker_strokes(rng)],
        "tonal_swells": [str(p) for p in build_tonal_swells(rng)],
    }
    index_path = OUT_ROOT / "cinema_sfx_index.json"
    index_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    total = sum(len(v) for v in manifest.values())
    print(f"Generated {total} cinema micro-SFX WAVs into {OUT_ROOT}")


if __name__ == "__main__":
    main()
