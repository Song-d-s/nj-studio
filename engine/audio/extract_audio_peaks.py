#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5 — AUDIO-REACTIVE SOUND-KEYS PEAK EXTRACTOR
Location: engine/audio/extract_audio_peaks.py

Extracts per-frame RMS amplitude, bass-hit energy, and transient peaks
from a mastered audio .wav file into data/audio_peaks.json.
Powers the AudioReactivePulseRig primitive in Remotion & HyperFrames.
"""

import os
import sys
import json
import argparse
import numpy as np
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import butter, filtfilt


def extract_audio_peaks(wav_path: str, output_json: str = "data/audio_peaks.json", fps: int = 60):
    wav_file = Path(wav_path)
    if not wav_file.exists():
        print(f"[ERROR] Audio file not found: {wav_path}")
        return False

    sr, audio = wavfile.read(str(wav_file))

    # Convert to mono float32 in [-1.0, 1.0]
    if audio.ndim > 1:
        audio = audio.mean(axis=1)

    if audio.dtype == np.int16:
        audio = audio.astype(np.float32) / 32768.0
    elif audio.dtype == np.int32:
        audio = audio.astype(np.float32) / 2147483648.0
    elif audio.dtype == np.uint8:
        audio = (audio.astype(np.float32) - 128.0) / 128.0

    total_samples = len(audio)
    duration_sec = total_samples / sr
    total_frames = int(duration_sec * fps)
    samples_per_frame = sr / fps

    print(f"[AUDIO] Read {wav_file.name} ({duration_sec:.2f}s, {sr}Hz, {total_frames} frames @ {fps}fps)")

    # Design 2nd-order Butterworth low-pass filter for bass hits (< 160Hz)
    nyquist = sr / 2.0
    cutoff = min(160.0, nyquist - 1.0)
    b, a = butter(2, cutoff / nyquist, btype='low')
    try:
        bass_audio = filtfilt(b, a, audio)
    except Exception:
        bass_audio = audio

    peaks_data = []
    rms_values = []
    bass_values = []

    for f in range(total_frames):
        start = int(f * samples_per_frame)
        end = min(total_samples, int((f + 1) * samples_per_frame))

        if start >= total_samples:
            break

        chunk = audio[start:end]
        bass_chunk = bass_audio[start:end]

        chunk_rms = float(np.sqrt(np.mean(chunk**2))) if len(chunk) > 0 else 0.0
        chunk_bass = float(np.sqrt(np.mean(bass_chunk**2))) if len(bass_chunk) > 0 else 0.0

        rms_values.append(chunk_rms)
        bass_values.append(chunk_bass)

    # Dynamic peak thresholding
    rms_arr = np.array(rms_values)
    bass_arr = np.array(bass_values)

    rms_mean = float(np.mean(rms_arr)) if len(rms_arr) > 0 else 0.1
    rms_std = float(np.std(rms_arr)) if len(rms_arr) > 0 else 0.05
    peak_threshold = rms_mean + 1.2 * rms_std

    for f in range(len(rms_values)):
        cur_rms = rms_values[f]
        cur_bass = bass_values[f]
        is_peak = bool(cur_rms > peak_threshold and cur_bass > (rms_mean * 1.1))

        # Normalized to 0..1 scale
        norm_rms = min(1.0, round(cur_rms / max(0.01, rms_mean * 2.5), 3))
        norm_bass = min(1.0, round(cur_bass / max(0.01, rms_mean * 2.2), 3))

        peaks_data.append({
            "frame": f,
            "rms": norm_rms,
            "bass": norm_bass,
            "peak": is_peak
        })

    out_path = Path(output_json)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    with open(out_path, "w", encoding="utf-8") as out_f:
        json.dump(peaks_data, out_f, indent=2)

    peak_count = sum(1 for p in peaks_data if p["peak"])
    print(f"[SUCCESS] Exported {len(peaks_data)} frames of reactive audio peaks ({peak_count} detected peaks) to {out_path}")
    return True


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Extract per-frame RMS and bass peaks from audio .wav")
    parser.add_argument("wav_path", help="Path to input audio .wav")
    parser.add_argument("--output", "-o", default="data/audio_peaks.json", help="Output path for audio_peaks.json")
    parser.add_argument("--fps", type=int, default=60, help="Video frame rate (default: 60)")
    args = parser.parse_args()

    extract_audio_peaks(args.wav_path, args.output, args.fps)
