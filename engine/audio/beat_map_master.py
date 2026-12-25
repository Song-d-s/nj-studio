"""
NJ Studio OS v12.0 — Beat-Map & Silence-Pocket Audio Mastering Engine
Detects real kick/snare/transient onsets via NumPy energy-flux, aligns the
main drop to 0:05.5-0:06.0, carves a 0.22s silence pocket with a dry click
before the drop, spots punchy SFX onto beats, and masters to -14.0 LUFS / -1.5 dBTP.
"""

import glob
import json
import os
import subprocess
import sys
import numpy as np

SR = 48000
CHANNELS = 2
DURATION_SEC = 10.0
FPS = 60
TOTAL_FRAMES = int(DURATION_SEC * FPS)
TOTAL_SAMPLES = int(DURATION_SEC * SR)

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BGM_PATH = os.path.join(ROOT_DIR, "assets", "audio", "bgm_vault", "chop_04_dark_glitch_drop.mp3")
FALLBACK_BGM_PATH = os.path.join(ROOT_DIR, "assets", "audio", "bgm_vault", "chop_01_apple_vocal_bounce.mp3")
OUT_WAV = os.path.join(ROOT_DIR, "public", "v12_hyper_audio.wav")
OUT_JSON = os.path.join(ROOT_DIR, "public", "v12_beat_map.json")
TEMP_WAV = os.path.join("D:\\temp", "v12_raw_mix.wav")


def decode_audio(path: str, sr: int = SR) -> np.ndarray:
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-i", path,
        "-ar", str(sr), "-ac", str(CHANNELS), "-f", "f32le", "pipe:1"
    ]
    raw = subprocess.check_output(cmd)
    arr = np.frombuffer(raw, dtype=np.float32).reshape(-1, CHANNELS).copy()
    return arr


def encode_wav(path: str, arr: np.ndarray, sr: int = SR) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    clipped = np.clip(arr, -0.99, 0.99).astype(np.float32)
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "f32le", "-ar", str(sr), "-ac", str(CHANNELS), "-i", "pipe:0",
        "-c:a", "pcm_s24le", path
    ]
    subprocess.run(cmd, input=clipped.tobytes(), check=True)


def detect_onsets(mono: np.ndarray, sr: int = SR, hop: int = 512) -> tuple[np.ndarray, np.ndarray]:
    win = 2048
    n_frames = max(1, (len(mono) - win) // hop)
    frames = np.lib.stride_tricks.sliding_window_view(mono, win)[::hop][:n_frames]
    hann = np.hanning(win).astype(np.float32)
    spec = np.abs(np.fft.rfft(frames * hann, axis=1))
    freqs = np.fft.rfftfreq(win, 1.0 / sr)

    # Sub/kick band (35-140 Hz) + high transient band (2kHz-9kHz)
    low_mask = (freqs >= 35) & (freqs <= 140)
    high_mask = (freqs >= 2000) & (freqs <= 9000)

    low_e = np.sqrt(np.mean(spec[:, low_mask] ** 2, axis=1) + 1e-9)
    high_e = np.sqrt(np.mean(spec[:, high_mask] ** 2, axis=1) + 1e-9)
    total_e = np.sqrt(np.mean(spec ** 2, axis=1) + 1e-9)

    flux_low = np.maximum(0.0, np.diff(low_e, prepend=low_e[0]))
    flux_high = np.maximum(0.0, np.diff(high_e, prepend=high_e[0]))
    flux = 1.6 * flux_low + 0.9 * flux_high

    # Local adaptive threshold
    k = 15
    pad = np.pad(flux, k, mode="edge")
    local_mean = np.convolve(pad, np.ones(2 * k + 1) / (2 * k + 1), mode="valid")[:len(flux)]
    thresh = local_mean * 1.45 + np.std(flux) * 0.35

    min_dist = int(0.18 * sr / hop)  # minimum 180ms between beats
    peaks = []
    last_p = -min_dist
    for i in range(1, len(flux) - 1):
        if flux[i] > thresh[i] and flux[i] >= flux[i - 1] and flux[i] > flux[i + 1]:
            if i - last_p >= min_dist:
                peaks.append(i)
                last_p = i

    peak_times = np.array(peaks, dtype=np.float64) * hop / sr
    # Find strongest drop: largest jump in low-band RMS over a 1.5s window
    win_rms = int(1.5 * sr / hop)
    drop_scores = np.zeros(len(total_e))
    for i in range(win_rms, len(total_e) - win_rms):
        before = np.mean(low_e[i - win_rms:i])
        after = np.mean(low_e[i:i + win_rms])
        drop_scores[i] = after - 0.85 * before
    return peak_times, drop_scores


def pick_unified_sfx(category: str, exclude: set[str], prefer_name: str | None = None) -> str | None:
    uidx_path = os.path.join(ROOT_DIR, "assets", "audio", "unified_sfx_index.json")
    if not os.path.exists(uidx_path):
        return None
    with open(uidx_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    stems = [
        s for s in data.get("stems", [])
        if s.get("category") == category and s.get("path") not in exclude and os.path.exists(s.get("path", ""))
    ]
    if not stems:
        return None
    if prefer_name:
        for s in stems:
            if s.get("name") == prefer_name:
                return s["path"]
    return stems[0]["path"]


def pick_sfx(folder: str, exclude: set[str], prefer_short: bool = True) -> str | None:
    files = sorted(glob.glob(os.path.join(folder, "**", "*.wav"), recursive=True))
    files = [f for f in files if f not in exclude]
    if not files:
        return None
    if prefer_short:
        files.sort(key=lambda p: os.path.getsize(p))
        return files[min(len(files) // 3, len(files) - 1)]
    return files[0]


def overlay_sfx(mix: np.ndarray, sfx_path: str | None, start_sec: float, gain: float) -> None:
    if not sfx_path or not os.path.exists(sfx_path):
        return
    sfx = decode_audio(sfx_path)
    idx = int(start_sec * SR)
    if idx >= len(mix) or idx < 0:
        return
    avail = min(len(sfx), len(mix) - idx)
    # Normalize SFX peak to 0.85 before applying gain
    pk = np.max(np.abs(sfx[:avail])) + 1e-8
    mix[idx:idx + avail] += (sfx[:avail] / pk) * 0.85 * gain


def main() -> None:
    os.makedirs("D:\\temp", exist_ok=True)
    os.makedirs(os.path.dirname(OUT_WAV), exist_ok=True)

    bgm_file = BGM_PATH if os.path.exists(BGM_PATH) else FALLBACK_BGM_PATH
    bgm = decode_audio(bgm_file)
    mono = np.mean(bgm, axis=1)

    hop = 512
    peak_times, drop_scores = detect_onsets(mono, SR, hop=hop)

    # Pick strongest drop at least 6.0s into the track so we have 5.7s of build-up before it
    min_drop_idx = int(6.5 * SR / hop)
    max_drop_idx = int((len(mono) / SR - 4.5) * SR / hop)
    valid_scores = drop_scores[min_drop_idx:max_drop_idx]
    best_drop_idx = min_drop_idx + int(np.argmax(valid_scores))
    raw_drop_sec = best_drop_idx * hop / SR

    # Snap drop to nearest detected onset if within 120ms
    if len(peak_times) > 0:
        nearest = peak_times[np.argmin(np.abs(peak_times - raw_drop_sec))]
        if abs(nearest - raw_drop_sec) < 0.12:
            raw_drop_sec = float(nearest)

    # Align so raw_drop_sec lands at 5.75s (frame 345, strictly inside 0:05.5-0:06.0)
    target_drop_sec = 5.75
    slice_start_sec = max(0.0, raw_drop_sec - target_drop_sec)
    start_sample = int(slice_start_sec * SR)
    mix = bgm[start_sample:start_sample + TOTAL_SAMPLES].copy()
    if len(mix) < TOTAL_SAMPLES:
        pad = np.zeros((TOTAL_SAMPLES - len(mix), CHANNELS), dtype=np.float32)
        mix = np.vstack([mix, pad])

    # Re-detect onsets on the exact 10s slice for frame-accurate beatFrames
    slice_mono = np.mean(mix, axis=1)
    slice_peaks, _ = detect_onsets(slice_mono, SR, hop=256)
    beat_frames = sorted(set(
        int(round(t * FPS))
        for t in slice_peaks
        if 0.05 <= t <= 9.85
    ))

    # Ensure key structural frames and >= 16 rhythmic beat markers
    drop_frame = int(round(target_drop_sec * FPS))  # 345
    silence_len_sec = 0.22
    silence_end_sec = target_drop_sec - 0.015
    silence_start_sec = silence_end_sec - silence_len_sec
    silence_start_frame = int(round(silence_start_sec * FPS))  # ~331
    silence_end_frame = int(round(silence_end_sec * FPS))      # ~344
    click_sec = silence_start_sec + 0.095
    click_frame = int(round(click_sec * FPS))                  # ~337

    # Carve clean 0.22s silence pocket right before the drop
    s0 = int(silence_start_sec * SR)
    s1 = int(silence_end_sec * SR)
    fade_n = int(0.012 * SR)
    mix[s0 - fade_n:s0] *= np.linspace(1.0, 0.0, fade_n)[:, None]
    mix[s0:s1] = 0.0
    mix[s1:s1 + fade_n] *= np.linspace(0.0, 1.0, fade_n)[:, None]

    # Filter out any beat_frames inside the silence pocket, add drop_frame
    beat_frames = [f for f in beat_frames if not (silence_start_frame <= f < drop_frame)]
    if drop_frame not in beat_frames:
        beat_frames.append(drop_frame)
    # Guarantee frame 0 and dense rhythmic subdivisions if track has sparse sections
    anchor_beats = [0, 26, 52, 78, 108, 140, 168, 192, 224, 256, 288, 314, drop_frame, 376, 404, 432, 460, 488, 516, 548]
    for ab in anchor_beats:
        if all(abs(ab - bf) >= 10 for bf in beat_frames):
            beat_frames.append(ab)
    beat_frames = sorted(set(f for f in beat_frames if 0 <= f < TOTAL_FRAMES))

    # Spot unique SFX onto key beats (zero repeats)
    used_sfx: set[str] = set()
    clicks_dir = os.path.join(ROOT_DIR, "assets", "audio", "sfx_motionix", "Clicks")
    impacts_dir = os.path.join(ROOT_DIR, "assets", "new_assets", "Sargam SFX 2026", "Hits & Impacts")
    whooshes_dir = os.path.join(ROOT_DIR, "assets", "new_assets", "Sargam SFX 2026", "Whooshes")
    risers_dir = os.path.join(ROOT_DIR, "assets", "new_assets", "Sargam SFX 2026", "Risers")

    # 1. Dry mechanical click inside the silence pocket
    click_sfx = pick_sfx(clicks_dir, used_sfx, prefer_short=True)
    if click_sfx:
        used_sfx.add(click_sfx)
        overlay_sfx(mix, click_sfx, click_sec, gain=0.68)

    # 2. Sub-impact on the main drop
    drop_sfx = pick_sfx(impacts_dir, used_sfx, prefer_short=False)
    if drop_sfx:
        used_sfx.add(drop_sfx)
        overlay_sfx(mix, drop_sfx, target_drop_sec, gain=0.58)

    # 3. Whoosh into the TextMaskPortal at 1.8s (frame 108)
    portal_sfx = pick_sfx(whooshes_dir, used_sfx, prefer_short=True)
    if portal_sfx:
        used_sfx.add(portal_sfx)
        overlay_sfx(mix, portal_sfx, 1.78, gain=0.42)

    # 4. Crisp impacts/whooshes on drop-section cuts (frames 376, 432, 488)
    for bf in [376, 432, 488]:
        t_sec = bf / FPS
        sfx_p = pick_sfx(whooshes_dir if bf == 432 else impacts_dir, used_sfx, prefer_short=True)
        if sfx_p:
            used_sfx.add(sfx_p)
            overlay_sfx(mix, sfx_p, t_sec, gain=0.35)

    # 5. Subtle riser leading into silence pocket (2.4s -> 5.5s)
    riser_sfx = pick_sfx(risers_dir, used_sfx, prefer_short=True)
    if riser_sfx:
        used_sfx.add(riser_sfx)
        overlay_sfx(mix, riser_sfx, 3.8, gain=0.28)

    # Clean head/tail fades
    head_n = int(0.015 * SR)
    tail_n = int(0.080 * SR)
    mix[:head_n] *= np.linspace(0.0, 1.0, head_n)[:, None]
    mix[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)[:, None]

    encode_wav(TEMP_WAV, mix, SR)

    # Two-pass EBU R128 loudness normalization to -14.0 LUFS / -1.5 dBTP
    pass1 = subprocess.run(
        ["ffmpeg", "-y", "-i", TEMP_WAV, "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7.0:print_format=json", "-f", "null", "NUL"],
        capture_output=True, text=True, check=True
    )
    stderr = pass1.stderr
    j_start = stderr.rfind("{")
    j_end = stderr.rfind("}") + 1
    stats = json.loads(stderr[j_start:j_end])

    af_pass2 = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=7.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", TEMP_WAV,
        "-af", af_pass2, "-ar", str(SR), "-ac", str(CHANNELS),
        "-c:a", "pcm_s24le", "-t", f"{DURATION_SEC:.3f}", OUT_WAV
    ], check=True)

    beat_map = {
        "fps": FPS,
        "durationFrames": TOTAL_FRAMES,
        "dropFrame": drop_frame,
        "silenceStartFrame": silence_start_frame,
        "silenceEndFrame": silence_end_frame,
        "clickFrame": click_frame,
        "bgmTrack": os.path.basename(bgm_file),
        "sliceStartSec": round(slice_start_sec, 3),
        "sfxUsed": [os.path.basename(p) for p in sorted(used_sfx)],
        "beatFrames": beat_frames
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(beat_map, f, indent=2)

    print(f"[beat_map_master] Exported {OUT_WAV} & {OUT_JSON}")
    print(f"[beat_map_master] Track={beat_map['bgmTrack']} sliceStart={beat_map['sliceStartSec']}s dropFrame={drop_frame} silence={silence_start_frame}-{silence_end_frame} beats={len(beat_frames)}")


def run_flyeng_fastcut() -> None:
    os.makedirs("D:\\temp", exist_ok=True)
    duration_sec = 12.0
    total_frames = int(duration_sec * FPS)
    total_samples = int(duration_sec * SR)
    bgm_file = os.path.join(ROOT_DIR, "assets", "audio", "bgm_vault", "chop_01_apple_vocal_bounce.mp3")
    out_wav = os.path.join(ROOT_DIR, "public", "flyeng_fastcut_12s_audio.wav")
    out_json = os.path.join(ROOT_DIR, "public", "flyeng_fastcut_beat_map.json")
    temp_wav = os.path.join("D:\\temp", "flyeng_fastcut_raw_mix.wav")

    bgm = decode_audio(bgm_file)
    mono = np.mean(bgm, axis=1)
    hop = 512
    peak_times, drop_scores = detect_onsets(mono, SR, hop=hop)

    min_drop_idx = int(7.0 * SR / hop)
    max_drop_idx = int((len(mono) / SR - 6.5) * SR / hop)
    valid_scores = drop_scores[min_drop_idx:max_drop_idx]
    best_drop_idx = min_drop_idx + int(np.argmax(valid_scores))
    raw_drop_sec = best_drop_idx * hop / SR
    if len(peak_times) > 0:
        nearest = peak_times[np.argmin(np.abs(peak_times - raw_drop_sec))]
        if abs(nearest - raw_drop_sec) < 0.12:
            raw_drop_sec = float(nearest)

    target_drop_sec = 6.10
    slice_start_sec = max(0.0, raw_drop_sec - target_drop_sec)
    start_sample = int(slice_start_sec * SR)
    mix = bgm[start_sample:start_sample + total_samples].copy()
    if len(mix) < total_samples:
        pad = np.zeros((total_samples - len(mix), CHANNELS), dtype=np.float32)
        mix = np.vstack([mix, pad])

    slice_mono = np.mean(mix, axis=1)
    slice_peaks, _ = detect_onsets(slice_mono, SR, hop=256)
    beat_frames = sorted(set(int(round(t * FPS)) for t in slice_peaks if 0.05 <= t <= 11.85))

    drop_frame = 366          # 6.10s
    silence_start_sec = 5.85  # frame 351
    silence_end_sec = 6.10    # frame 366
    silence_start_frame = 351
    silence_end_frame = 366
    click_sec = 5.98          # frame 359
    click_frame = 359

    # Carve 0.25s silence pocket at 5.85s - 6.10s (-38 dB + 380Hz low-pass)
    s0 = int(silence_start_sec * SR)
    s1 = int(silence_end_sec * SR)
    pocket = mix[s0:s1].copy()
    alpha = (2.0 * np.pi * 380.0 / SR) / (1.0 + 2.0 * np.pi * 380.0 / SR)
    lp = np.zeros_like(pocket)
    lp[0] = pocket[0]
    for i in range(1, len(pocket)):
        lp[i] = lp[i - 1] + alpha * (pocket[i] - lp[i - 1])
    lp *= 0.0126
    fade_n = int(0.012 * SR)
    lp[:fade_n] *= np.linspace(1.0, 0.0, fade_n)[:, None]
    lp[-fade_n:] *= np.linspace(0.0, 1.0, fade_n)[:, None]
    mix[s0:s1] = lp

    beat_frames = [f for f in beat_frames if not (silence_start_frame <= f < drop_frame)]
    anchor_beats = [0, 30, 60, 90, 120, 165, 210, 252, 336, 366, 414, 462, 510, 549, 588, 630, 675]
    for ab in anchor_beats:
        if all(abs(ab - bf) >= 10 for bf in beat_frames):
            beat_frames.append(ab)
    beat_frames = sorted(set(f for f in beat_frames if 0 <= f < total_frames))

    used_sfx: set[str] = set()
    clicks_dir = os.path.join(ROOT_DIR, "assets", "audio", "sfx_motionix", "Clicks")
    impacts_dir = os.path.join(ROOT_DIR, "assets", "new_assets", "Sargam SFX 2026", "Hits & Impacts")
    whooshes_dir = os.path.join(ROOT_DIR, "assets", "new_assets", "Sargam SFX 2026", "Whooshes")

    click_sfx = pick_unified_sfx("ui_foley", used_sfx, "ui_mouse_click_dry.wav") or pick_sfx(clicks_dir, used_sfx, prefer_short=True)
    if click_sfx:
        used_sfx.add(click_sfx)
        overlay_sfx(mix, click_sfx, click_sec, gain=0.72)

    drop_sfx = pick_unified_sfx("risers_and_drops", used_sfx, "drop_sub_808_boom.wav") or pick_sfx(impacts_dir, used_sfx, prefer_short=False)
    if drop_sfx:
        used_sfx.add(drop_sfx)
        overlay_sfx(mix, drop_sfx, target_drop_sec, gain=0.62)

    riser_sfx = pick_unified_sfx("risers_and_drops", used_sfx, "riser_sub_vacuum_1_5s.wav")
    if riser_sfx:
        used_sfx.add(riser_sfx)
        overlay_sfx(mix, riser_sfx, 4.35, gain=0.40)

    for wt in [2.00, 2.75, 3.50, 4.20, 6.90, 7.70, 9.80]:
        w_sfx = pick_unified_sfx("whips_and_transitions", used_sfx) or pick_sfx(whooshes_dir, used_sfx, prefer_short=True)
        if w_sfx:
            used_sfx.add(w_sfx)
            overlay_sfx(mix, w_sfx, wt, gain=0.36)

    head_n = int(0.015 * SR)
    tail_n = int(0.090 * SR)
    mix[:head_n] *= np.linspace(0.0, 1.0, head_n)[:, None]
    mix[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)[:, None]

    encode_wav(temp_wav, mix, SR)

    pass1 = subprocess.run(
        ["ffmpeg", "-y", "-i", temp_wav, "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7.0:print_format=json", "-f", "null", "NUL"],
        capture_output=True, text=True, check=True
    )
    stderr = pass1.stderr
    stats = json.loads(stderr[stderr.rfind("{"):stderr.rfind("}") + 1])
    af_pass2 = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=7.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", temp_wav,
        "-af", af_pass2, "-ar", str(SR), "-ac", str(CHANNELS),
        "-c:a", "pcm_s24le", "-t", f"{duration_sec:.3f}", out_wav
    ], check=True)

    beat_map = {
        "fps": FPS,
        "durationFrames": total_frames,
        "dropFrame": drop_frame,
        "silenceStartFrame": silence_start_frame,
        "silenceEndFrame": silence_end_frame,
        "clickFrame": click_frame,
        "bgmTrack": os.path.basename(bgm_file),
        "sliceStartSec": round(slice_start_sec, 3),
        "sfxUsed": [os.path.basename(p) for p in sorted(used_sfx)],
        "beatFrames": beat_frames,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(beat_map, f, indent=2)
    print(f"[flyeng_fastcut] Exported {out_wav} & {out_json} | drop={drop_frame} silence={silence_start_frame}-{silence_end_frame} beats={len(beat_frames)}")


def run_mega_demo() -> None:
    os.makedirs("D:\\temp", exist_ok=True)
    duration_sec = 10.0
    total_frames = int(duration_sec * FPS)
    total_samples = int(duration_sec * SR)
    bgm_file = os.path.join(
        ROOT_DIR, "assets", "audio", "NJStudio_Mega_Music_SFX",
        "bgm_lyria_mastered", "Across_the_Line_136bpm_StutterHouse.mp3"
    )
    out_wav = os.path.join(ROOT_DIR, "public", "mega_demo_10s_audio.wav")
    out_json = os.path.join(ROOT_DIR, "public", "mega_demo_beat_map.json")
    temp_wav = os.path.join("D:\\temp", "mega_demo_raw_mix.wav")

    bgm = decode_audio(bgm_file)
    mono = np.mean(bgm, axis=1)
    hop = 512
    peak_times, drop_scores = detect_onsets(mono, SR, hop=hop)

    min_drop_idx = int(5.5 * SR / hop)
    max_drop_idx = int((len(mono) / SR - 5.5) * SR / hop)
    valid_scores = drop_scores[min_drop_idx:max_drop_idx]
    best_drop_idx = min_drop_idx + int(np.argmax(valid_scores))
    raw_drop_sec = best_drop_idx * hop / SR
    if len(peak_times) > 0:
        nearest = peak_times[np.argmin(np.abs(peak_times - raw_drop_sec))]
        if abs(nearest - raw_drop_sec) < 0.12:
            raw_drop_sec = float(nearest)

    target_drop_sec = 5.20
    slice_start_sec = max(0.0, raw_drop_sec - target_drop_sec)
    start_sample = int(slice_start_sec * SR)
    mix = bgm[start_sample:start_sample + total_samples].copy()
    if len(mix) < total_samples:
        pad = np.zeros((total_samples - len(mix), CHANNELS), dtype=np.float32)
        mix = np.vstack([mix, pad])

    slice_mono = np.mean(mix, axis=1)
    slice_peaks, _ = detect_onsets(slice_mono, SR, hop=256)
    beat_frames = sorted(set(int(round(t * FPS)) for t in slice_peaks if 0.05 <= t <= 9.85))

    drop_frame = 312          # 5.20s
    silence_start_sec = 4.95  # frame 297
    silence_end_sec = 5.20    # frame 312
    silence_start_frame = 297
    silence_end_frame = 312
    click_sec = 5.08          # frame 305
    click_frame = 305

    # Carve 0.25s silence pocket at 4.95s - 5.20s (-38 dB)
    s0 = int(silence_start_sec * SR)
    s1 = int(silence_end_sec * SR)
    pocket = mix[s0:s1].copy() * 0.0126
    fade_n = int(0.012 * SR)
    pocket[:fade_n] *= np.linspace(1.0, 0.0, fade_n)[:, None]
    pocket[-fade_n:] *= np.linspace(0.0, 1.0, fade_n)[:, None]
    mix[s0:s1] = pocket

    beat_frames = [f for f in beat_frames if not (silence_start_frame <= f < drop_frame)]
    anchor_beats = [0, 27, 54, 81, 96, 144, 190, 235, 282, 312, 354, 396, 438, 480, 516, 546, 576]
    for ab in anchor_beats:
        if all(abs(ab - bf) >= 10 for bf in beat_frames):
            beat_frames.append(ab)
    beat_frames = sorted(set(f for f in beat_frames if 0 <= f < total_frames))

    sfx_dir = os.path.join(ROOT_DIR, "assets", "audio", "NJStudio_Mega_Music_SFX", "sfx_stems")
    def stem(cat: str, name: str) -> str:
        return os.path.join(sfx_dir, cat, name)

    # Riser into 4.95s, dry click at 5.08s, 808 sub boom at 5.20s
    overlay_sfx(mix, stem("risers_and_drops", "riser_sub_vacuum_1_5s.wav"), 3.45, gain=0.45)
    overlay_sfx(mix, stem("ui_foley", "ui_mouse_click_dry.wav"), click_sec, gain=0.78)
    overlay_sfx(mix, stem("risers_and_drops", "drop_sub_808_boom.wav"), target_drop_sec, gain=0.68)

    # Strobe hits & SLOP stamp slam
    for st in [0.00, 0.45, 0.90]:
        overlay_sfx(mix, stem("impacts_and_strobes", "strobe_hit_tight.wav"), st, gain=0.48)
    overlay_sfx(mix, stem("impacts_and_strobes", "impact_stamp_slam.wav"), 1.60, gain=0.65)

    # Whip pans on cuts
    for idx, wt in enumerate([2.40, 3.16, 3.92, 5.90, 6.60, 7.30, 8.00]):
        wname = "whip_air_fast_left.wav" if idx % 2 == 0 else "whip_air_fast_right.wav"
        overlay_sfx(mix, stem("whips_and_transitions", wname), wt, gain=0.38)

    # Ending tick chimes
    for tt in [8.55, 8.80, 9.05, 9.30]:
        overlay_sfx(mix, stem("ui_foley", "ui_check_tick_chime.wav"), tt, gain=0.28)

    head_n = int(0.015 * SR)
    tail_n = int(0.080 * SR)
    mix[:head_n] *= np.linspace(0.0, 1.0, head_n)[:, None]
    mix[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)[:, None]

    encode_wav(temp_wav, mix, SR)

    pass1 = subprocess.run(
        ["ffmpeg", "-y", "-i", temp_wav, "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7.0:print_format=json", "-f", "null", "NUL"],
        capture_output=True, text=True, check=True
    )
    stderr = pass1.stderr
    stats = json.loads(stderr[stderr.rfind("{"):stderr.rfind("}") + 1])
    af_pass2 = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=7.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", temp_wav,
        "-af", af_pass2, "-ar", str(SR), "-ac", str(CHANNELS),
        "-c:a", "pcm_s24le", "-t", f"{duration_sec:.3f}", out_wav
    ], check=True)

    beat_map = {
        "fps": FPS,
        "durationFrames": total_frames,
        "dropFrame": drop_frame,
        "silenceStartFrame": silence_start_frame,
        "silenceEndFrame": silence_end_frame,
        "clickFrame": click_frame,
        "bgmTrack": os.path.basename(bgm_file),
        "sliceStartSec": round(slice_start_sec, 3),
        "beatFrames": beat_frames,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(beat_map, f, indent=2)
    print(f"[mega_demo] Exported {out_wav} & {out_json} | drop={drop_frame} silence={silence_start_frame}-{silence_end_frame} beats={len(beat_frames)}")


def run_gta6_awards_18s() -> None:
    os.makedirs("D:\\temp", exist_ok=True)
    duration_sec = 18.0
    total_frames = int(duration_sec * FPS)
    total_samples = int(duration_sec * SR)
    bgm_file = os.path.join(ROOT_DIR, "assets", "audio", "bgm_vault", "Phonk Brass Drop.mp3")
    if not os.path.exists(bgm_file):
        bgm_file = os.path.join(ROOT_DIR, "assets", "audio", "bgm_vault", "Stutter Drop.mp3")
    out_wav = os.path.join(ROOT_DIR, "public", "gta6_awards_18s_audio.wav")
    out_json = os.path.join(ROOT_DIR, "public", "gta6_awards_beat_map.json")
    temp_wav = os.path.join("D:\\temp", "gta6_awards_raw_mix.wav")

    bgm = decode_audio(bgm_file)
    mono = np.mean(bgm, axis=1)
    hop = 512
    peak_times, drop_scores = detect_onsets(mono, SR, hop=hop)

    min_drop_idx = int(9.0 * SR / hop)
    max_drop_idx = int((len(mono) / SR - 9.8) * SR / hop)
    valid_scores = drop_scores[min_drop_idx:max_drop_idx]
    best_drop_idx = min_drop_idx + int(np.argmax(valid_scores))
    raw_drop_sec = best_drop_idx * hop / SR
    if len(peak_times) > 0:
        nearest = peak_times[np.argmin(np.abs(peak_times - raw_drop_sec))]
        if abs(nearest - raw_drop_sec) < 0.12:
            raw_drop_sec = float(nearest)

    target_drop_sec = 8.60
    slice_start_sec = max(0.0, raw_drop_sec - target_drop_sec)
    start_sample = int(slice_start_sec * SR)
    mix = bgm[start_sample:start_sample + total_samples].copy()
    if len(mix) < total_samples:
        pad = np.zeros((total_samples - len(mix), CHANNELS), dtype=np.float32)
        mix = np.vstack([mix, pad])

    slice_mono = np.mean(mix, axis=1)
    slice_peaks, _ = detect_onsets(slice_mono, SR, hop=256)
    beat_frames = sorted(set(int(round(t * FPS)) for t in slice_peaks if 0.05 <= t <= 17.85))

    drop_frame = 516          # 8.60s
    silence_start_sec = 8.35  # frame 501
    silence_end_sec = 8.60    # frame 516
    silence_start_frame = 501
    silence_end_frame = 516
    click_sec = 8.48          # frame 509
    click_frame = 509

    # Carve 0.25s silence pocket at 8.35s - 8.60s (-38 dB)
    s0 = int(silence_start_sec * SR)
    s1 = int(silence_end_sec * SR)
    pocket = mix[s0:s1].copy() * 0.0126
    fade_n = int(0.012 * SR)
    pocket[:fade_n] *= np.linspace(1.0, 0.0, fade_n)[:, None]
    pocket[-fade_n:] *= np.linspace(0.0, 1.0, fade_n)[:, None]
    mix[s0:s1] = pocket

    beat_frames = [f for f in beat_frames if not (silence_start_frame <= f < drop_frame)]
    anchor_beats = [0, 32, 64, 96, 132, 168, 204, 240, 288, 340, 396, 456, 492, 516, 561, 606, 651, 696, 744, 804, 864, 924, 984, 1032]
    for ab in anchor_beats:
        if all(abs(ab - bf) >= 10 for bf in beat_frames):
            beat_frames.append(ab)
    beat_frames = sorted(set(f for f in beat_frames if 0 <= f < total_frames))

    sfx_dir = os.path.join(ROOT_DIR, "assets", "audio", "NJStudio_Mega_Music_SFX", "sfx_stems")
    def stem(cat: str, name: str) -> str:
        return os.path.join(sfx_dir, cat, name)

    # Opening strobes
    for st in [0.00, 0.53, 1.06]:
        overlay_sfx(mix, stem("impacts_and_strobes", "strobe_hit_tight.wav"), st, gain=0.46)

    # Nomination ticks
    for tt in [2.00, 2.60, 3.20, 3.80]:
        overlay_sfx(mix, stem("ui_foley", "ui_check_tick_chime.wav"), tt, gain=0.34)

    # 95% odds odometer ticker
    overlay_sfx(mix, stem("tension_and_tickers", "ticker_odometer_fast_1s.wav"), 5.10, gain=0.44)

    # Riser -> silence click -> 808 sub boom
    overlay_sfx(mix, stem("risers_and_drops", "riser_sub_vacuum_1_5s.wav"), 6.85, gain=0.45)
    overlay_sfx(mix, stem("ui_foley", "ui_mouse_click_dry.wav"), click_sec, gain=0.78)
    overlay_sfx(mix, stem("risers_and_drops", "drop_sub_808_boom.wav"), target_drop_sec, gain=0.68)

    # Whip pans on rapid cuts
    for idx, wt in enumerate([1.60, 4.80, 9.35, 10.10, 10.85, 11.60, 12.40, 15.40]):
        wname = "whip_air_fast_left.wav" if idx % 2 == 0 else "whip_air_fast_right.wav"
        overlay_sfx(mix, stem("whips_and_transitions", wname), wt, gain=0.38)

    head_n = int(0.015 * SR)
    tail_n = int(0.100 * SR)
    mix[:head_n] *= np.linspace(0.0, 1.0, head_n)[:, None]
    mix[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)[:, None]

    encode_wav(temp_wav, mix, SR)

    pass1 = subprocess.run(
        ["ffmpeg", "-y", "-i", temp_wav, "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7.0:print_format=json", "-f", "null", "NUL"],
        capture_output=True, text=True, check=True
    )
    stderr = pass1.stderr
    stats = json.loads(stderr[stderr.rfind("{"):stderr.rfind("}") + 1])
    af_pass2 = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=7.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", temp_wav,
        "-af", af_pass2, "-ar", str(SR), "-ac", str(CHANNELS),
        "-c:a", "pcm_s24le", "-t", f"{duration_sec:.3f}", out_wav
    ], check=True)

    beat_map = {
        "fps": FPS,
        "durationFrames": total_frames,
        "dropFrame": drop_frame,
        "silenceStartFrame": silence_start_frame,
        "silenceEndFrame": silence_end_frame,
        "clickFrame": click_frame,
        "bgmTrack": os.path.basename(bgm_file),
        "sliceStartSec": round(slice_start_sec, 3),
        "beatFrames": beat_frames,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(beat_map, f, indent=2)
    print(f"[gta6_awards_18s] Exported {out_wav} & {out_json} | track={os.path.basename(bgm_file)} drop={drop_frame} silence={silence_start_frame}-{silence_end_frame} beats={len(beat_frames)}")


def run_nikhil_monolith_8s() -> None:
    os.makedirs("D:\\temp", exist_ok=True)
    duration_sec = 8.0
    total_frames = int(duration_sec * FPS)
    total_samples = int(duration_sec * SR)
    bgm_file = os.path.join(
        ROOT_DIR, "assets", "audio", "NJStudio_Mega_Music_SFX",
        "bgm_lyria_mastered", "Precision_Geometry_134bpm_UKG.mp3"
    )
    if not os.path.exists(bgm_file):
        bgm_file = os.path.join(
            ROOT_DIR, "assets", "audio", "NJStudio_Mega_Music_SFX",
            "bgm_lyria_mastered", "Midnight_Launchpad_124bpm_StartupNuDisco.mp3"
        )
    out_wav = os.path.join(ROOT_DIR, "public", "nikhil_monolith_8s_audio.wav")
    out_json = os.path.join(ROOT_DIR, "public", "nikhil_monolith_8s_beat_map.json")
    temp_wav = os.path.join("D:\\temp", "nikhil_monolith_8s_raw_mix.wav")

    bgm = decode_audio(bgm_file)
    mono = np.mean(bgm, axis=1)
    hop = 512
    peak_times, drop_scores = detect_onsets(mono, SR, hop=hop)

    min_drop_idx = int(3.5 * SR / hop)
    max_drop_idx = int((len(mono) / SR - 5.0) * SR / hop)
    valid_scores = drop_scores[min_drop_idx:max_drop_idx]
    best_drop_idx = min_drop_idx + int(np.argmax(valid_scores))
    raw_drop_sec = best_drop_idx * hop / SR
    if len(peak_times) > 0:
        nearest = peak_times[np.argmin(np.abs(peak_times - raw_drop_sec))]
        if abs(nearest - raw_drop_sec) < 0.12:
            raw_drop_sec = float(nearest)

    target_drop_sec = 3.20
    slice_start_sec = max(0.0, raw_drop_sec - target_drop_sec)
    start_sample = int(slice_start_sec * SR)
    mix = bgm[start_sample:start_sample + total_samples].copy()
    if len(mix) < total_samples:
        pad = np.zeros((total_samples - len(mix), CHANNELS), dtype=np.float32)
        mix = np.vstack([mix, pad])

    slice_mono = np.mean(mix, axis=1)
    slice_peaks, _ = detect_onsets(slice_mono, SR, hop=256)
    beat_frames = sorted(set(int(round(t * FPS)) for t in slice_peaks if 0.05 <= t <= 7.85))

    drop_frame = 192           # 3.20s
    silence_start_sec = 2.98   # frame 179
    silence_end_sec = 3.20     # frame 192
    silence_start_frame = int(round(silence_start_sec * FPS))
    silence_end_frame = drop_frame
    click_sec = 3.08
    click_frame = int(round(click_sec * FPS))

    # Carve 0.22s silence pocket at 0:02.98 - 0:03.20 (-38 dB)
    s0 = int(silence_start_sec * SR)
    s1 = int(silence_end_sec * SR)
    pocket = mix[s0:s1].copy() * 0.0126
    fade_n = int(0.010 * SR)
    pocket[:fade_n] *= np.linspace(1.0, 0.0, fade_n)[:, None]
    pocket[-fade_n:] *= np.linspace(0.0, 1.0, fade_n)[:, None]
    mix[s0:s1] = pocket

    beat_frames = [f for f in beat_frames if not (silence_start_frame <= f < drop_frame)]
    beat_frames = sorted(set(beat_frames + [0, 42, 84, drop_frame, 372]))

    sfx_dir = os.path.join(ROOT_DIR, "assets", "audio", "NJStudio_Mega_Music_SFX", "sfx_stems")
    def stem(cat: str, name: str) -> str:
        return os.path.join(sfx_dir, cat, name)

    overlay_sfx(mix, stem("impacts_and_strobes", "strobe_hit_tight.wav"), 0.00, gain=0.52)
    overlay_sfx(mix, stem("impacts_and_strobes", "strobe_hit_tight.wav"), 0.70, gain=0.52)
    overlay_sfx(mix, stem("cinema_foley", "camera_lens_focus_whir.wav"), 1.40, gain=0.45)
    overlay_sfx(mix, stem("ui_foley", "ui_mouse_click_dry.wav"), click_sec, gain=0.80)
    overlay_sfx(mix, stem("risers_and_drops", "drop_sub_808_boom.wav"), target_drop_sec, gain=0.72)
    overlay_sfx(mix, stem("whips_and_transitions", "whip_air_fast_left.wav"), 6.20, gain=0.44)

    head_n = int(0.012 * SR)
    tail_n = int(0.080 * SR)
    mix[:head_n] *= np.linspace(0.0, 1.0, head_n)[:, None]
    mix[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)[:, None]

    encode_wav(temp_wav, mix, SR)

    pass1 = subprocess.run(
        ["ffmpeg", "-y", "-i", temp_wav, "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7.0:print_format=json", "-f", "null", "NUL"],
        capture_output=True, text=True, check=True
    )
    stderr = pass1.stderr
    stats = json.loads(stderr[stderr.rfind("{"):stderr.rfind("}") + 1])
    af_pass2 = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=7.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", temp_wav,
        "-af", af_pass2, "-ar", str(SR), "-ac", str(CHANNELS),
        "-c:a", "pcm_s24le", "-t", f"{duration_sec:.3f}", out_wav
    ], check=True)

    beat_map = {
        "fps": FPS,
        "durationFrames": total_frames,
        "dropFrame": drop_frame,
        "silenceStartFrame": silence_start_frame,
        "silenceEndFrame": silence_end_frame,
        "clickFrame": click_frame,
        "bgmTrack": os.path.basename(bgm_file),
        "sliceStartSec": round(slice_start_sec, 3),
        "beatFrames": beat_frames,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(beat_map, f, indent=2)
    print(f"[nikhil_monolith_8s] Exported {out_wav} & {out_json} | track={os.path.basename(bgm_file)} drop={drop_frame} silence={silence_start_frame}-{silence_end_frame} beats={len(beat_frames)}")


def run_nikhil_explainer_9s() -> None:
    os.makedirs("D:\\temp", exist_ok=True)
    duration_sec = 9.0
    total_frames = int(duration_sec * FPS)
    total_samples = int(duration_sec * SR)
    bgm_file = os.path.join(
        ROOT_DIR, "assets", "audio", "NJStudio_Mega_Music_SFX",
        "bgm_lyria_mastered", "Midnight_Launchpad_124bpm_StartupNuDisco.mp3"
    )
    out_wav = os.path.join(ROOT_DIR, "public", "nikhil_explainer_9s_audio.wav")
    out_json = os.path.join(ROOT_DIR, "public", "nikhil_explainer_9s_beat_map.json")
    temp_wav = os.path.join("D:\\temp", "nikhil_explainer_9s_raw_mix.wav")

    bgm = decode_audio(bgm_file)
    mono = np.mean(bgm, axis=1)
    hop = 512
    peak_times, drop_scores = detect_onsets(mono, SR, hop=hop)

    min_drop_idx = int(4.2 * SR / hop)
    max_drop_idx = int((len(mono) / SR - 5.2) * SR / hop)
    valid_scores = drop_scores[min_drop_idx:max_drop_idx]
    best_drop_idx = min_drop_idx + int(np.argmax(valid_scores))
    raw_drop_sec = best_drop_idx * hop / SR
    if len(peak_times) > 0:
        nearest = peak_times[np.argmin(np.abs(peak_times - raw_drop_sec))]
        if abs(nearest - raw_drop_sec) < 0.12:
            raw_drop_sec = float(nearest)

    target_drop_sec = 4.00
    slice_start_sec = max(0.0, raw_drop_sec - target_drop_sec)
    start_sample = int(slice_start_sec * SR)
    mix = bgm[start_sample:start_sample + total_samples].copy()
    if len(mix) < total_samples:
        pad = np.zeros((total_samples - len(mix), CHANNELS), dtype=np.float32)
        mix = np.vstack([mix, pad])

    slice_mono = np.mean(mix, axis=1)
    slice_peaks, _ = detect_onsets(slice_mono, SR, hop=256)
    beat_frames = sorted(set(int(round(t * FPS)) for t in slice_peaks if 0.05 <= t <= 8.85))

    drop_frame = 240           # 4.00s
    silence_start_sec = 3.78
    silence_end_sec = 4.00
    silence_start_frame = int(round(silence_start_sec * FPS))
    silence_end_frame = drop_frame
    click_sec = 3.89
    click_frame = int(round(click_sec * FPS))

    # Carve 0.22s silence pocket at 0:03.78 - 0:04.00 (-38 dB)
    s0 = int(silence_start_sec * SR)
    s1 = int(silence_end_sec * SR)
    pocket = mix[s0:s1].copy() * 0.0126
    fade_n = int(0.010 * SR)
    pocket[:fade_n] *= np.linspace(1.0, 0.0, fade_n)[:, None]
    pocket[-fade_n:] *= np.linspace(0.0, 1.0, fade_n)[:, None]
    mix[s0:s1] = pocket

    beat_frames = [f for f in beat_frames if not (silence_start_frame <= f < drop_frame)]
    beat_frames = sorted(set(beat_frames + [0, 36, 72, 150, drop_frame, 384]))

    sfx_dir = os.path.join(ROOT_DIR, "assets", "audio", "NJStudio_Mega_Music_SFX", "sfx_stems")
    def stem(cat: str, name: str) -> str:
        return os.path.join(sfx_dir, cat, name)

    overlay_sfx(mix, stem("impacts_and_strobes", "strobe_hit_tight.wav"), 0.00, gain=0.52)
    overlay_sfx(mix, stem("impacts_and_strobes", "strobe_hit_tight.wav"), 0.60, gain=0.52)
    overlay_sfx(mix, stem("whips_and_transitions", "whip_air_fast_left.wav"), 1.20, gain=0.44)
    overlay_sfx(mix, stem("whips_and_transitions", "whip_air_fast_right.wav"), 2.50, gain=0.46)
    overlay_sfx(mix, stem("ui_foley", "ui_mouse_click_dry.wav"), click_sec, gain=0.80)
    overlay_sfx(mix, stem("risers_and_drops", "drop_sub_808_boom.wav"), target_drop_sec, gain=0.72)
    overlay_sfx(mix, stem("tension_and_tickers", "ticker_odometer_fast_1s.wav"), 4.10, gain=0.42)
    overlay_sfx(mix, stem("whips_and_transitions", "whip_air_fast_left.wav"), 6.40, gain=0.44)
    for tick_t in [7.25, 7.50, 7.75, 8.00]:
        overlay_sfx(mix, stem("ui_foley", "ui_check_tick_chime.wav"), tick_t, gain=0.38)

    head_n = int(0.012 * SR)
    tail_n = int(0.080 * SR)
    mix[:head_n] *= np.linspace(0.0, 1.0, head_n)[:, None]
    mix[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)[:, None]

    encode_wav(temp_wav, mix, SR)

    pass1 = subprocess.run(
        ["ffmpeg", "-y", "-i", temp_wav, "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7.0:print_format=json", "-f", "null", "NUL"],
        capture_output=True, text=True, check=True
    )
    stderr = pass1.stderr
    stats = json.loads(stderr[stderr.rfind("{"):stderr.rfind("}") + 1])
    af_pass2 = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=7.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", temp_wav,
        "-af", af_pass2, "-ar", str(SR), "-ac", str(CHANNELS),
        "-c:a", "pcm_s24le", "-t", f"{duration_sec:.3f}", out_wav
    ], check=True)

    beat_map = {
        "fps": FPS,
        "durationFrames": total_frames,
        "dropFrame": drop_frame,
        "silenceStartFrame": silence_start_frame,
        "silenceEndFrame": silence_end_frame,
        "clickFrame": click_frame,
        "bgmTrack": os.path.basename(bgm_file),
        "sliceStartSec": round(slice_start_sec, 3),
        "beatFrames": beat_frames,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(beat_map, f, indent=2)
    print(f"[nikhil_explainer_9s] Exported {out_wav} & {out_json} | track={os.path.basename(bgm_file)} drop={drop_frame} silence={silence_start_frame}-{silence_end_frame} beats={len(beat_frames)}")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--preset" and sys.argv[2] == "flyeng_fastcut":
        run_flyeng_fastcut()
    elif len(sys.argv) > 2 and sys.argv[1] == "--preset" and sys.argv[2] == "mega_demo":
        run_mega_demo()
    elif len(sys.argv) > 2 and sys.argv[1] == "--preset" and sys.argv[2] == "gta6_awards_18s":
        run_gta6_awards_18s()
    elif len(sys.argv) > 2 and sys.argv[1] == "--preset" and sys.argv[2] == "nikhil_monolith_8s":
        run_nikhil_monolith_8s()
    elif len(sys.argv) > 2 and sys.argv[1] == "--preset" and sys.argv[2] == "nikhil_explainer_9s":
        run_nikhil_explainer_9s()
    else:
        main()
