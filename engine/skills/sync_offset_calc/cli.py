#!/usr/bin/env python3
"""
Sync Offset Calc CLI - NJ Studio OS v13.3
Calculates A/V sync offset using cross-correlation.
"""
import argparse
import json
import subprocess
import sys
import numpy as np
from pathlib import Path
from typing import Tuple, Optional


def extract_audio(input_path: Path, output_path: Path, sample_rate: int = 48000) -> bool:
    """Extract audio from video/audio file to mono WAV."""
    result = subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", str(input_path),
        "-ac", "1", "-ar", str(sample_rate), "-f", "wav", str(output_path)
    ], capture_output=True, text=True, timeout=60)
    return result.returncode == 0


def load_wav(path: Path) -> Tuple[np.ndarray, int]:
    """Load WAV file as float32 array."""
    import wave
    with wave.open(str(path), "rb") as wf:
        sr = wf.getframerate()
        frames = wf.readframes(wf.getnframes())
        audio = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    return audio, sr


def cross_correlation_offset(audio1: np.ndarray, audio2: np.ndarray, sr: int,
                             max_offset_sec: float = 2.0) -> float:
    """Find offset in seconds using cross-correlation."""
    max_offset_samples = int(max_offset_sec * sr)
    n = min(len(audio1), len(audio2))
    audio1 = audio1[:n]
    audio2 = audio2[:n]

    # Normalize
    audio1 = audio1 - np.mean(audio1)
    audio2 = audio2 - np.mean(audio2)

    # FFT-based cross-correlation
    fft_size = 1 << (2 * n - 1).bit_length()
    f1 = np.fft.rfft(audio1, fft_size)
    f2 = np.fft.rfft(audio2, fft_size)
    corr = np.fft.irfft(f1 * np.conj(f2), fft_size)

    # Search around zero
    center = len(corr) // 2
    search_range = min(max_offset_samples, center)
    start = center - search_range
    end = center + search_range + 1
    peak_idx = np.argmax(corr[start:end]) + start
    offset_samples = peak_idx - center

    return offset_samples / sr


def main():
    parser = argparse.ArgumentParser(
        description="Sync Offset Calc - NJ Studio OS v13.3",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python -m engine.skills.sync_offset_calc.cli --video render.mp4 --audio master.wav --output offset.json
        """
    )
    parser.add_argument("--video", "-v", required=True, help="Video file")
    parser.add_argument("--audio", "-a", required=True, help="Audio file")
    parser.add_argument("--output", "-o", required=True, help="Output JSON")
    parser.add_argument("--sample-rate", type=int, default=48000, help="Sample rate for analysis")
    parser.add_argument("--max-offset", type=float, default=2.0, help="Max search offset (seconds)")

    args = parser.parse_args()

    video_path = Path(args.video)
    audio_path = Path(args.audio)
    if not video_path.exists():
        print(f"Error: Video not found: {video_path}", file=sys.stderr)
        sys.exit(2)
    if not audio_path.exists():
        print(f"Error: Audio not found: {audio_path}", file=sys.stderr)
        sys.exit(2)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        video_wav = tmp / "video.wav"
        audio_wav = tmp / "audio.wav"

        print("Extracting audio from video...")
        if not extract_audio(video_path, video_wav, args.sample_rate):
            print("Error: Failed to extract video audio", file=sys.stderr)
            sys.exit(1)

        print("Extracting reference audio...")
        if not extract_audio(audio_path, audio_wav, args.sample_rate):
            print("Error: Failed to extract reference audio", file=sys.stderr)
            sys.exit(1)

        print("Loading audio...")
        vid_audio, sr1 = load_wav(video_wav)
        ref_audio, sr2 = load_wav(audio_wav)

        if sr1 != sr2:
            print(f"Error: Sample rate mismatch: {sr1} vs {sr2}", file=sys.stderr)
            sys.exit(1)

        print("Computing cross-correlation...")
        offset_sec = cross_correlation_offset(vid_audio, ref_audio, sr1, args.max_offset)
        offset_frames = round(offset_sec * 60)  # Assuming 60fps

        print(f"Offset: {offset_sec:.4f}s ({offset_frames} frames @ 60fps)")

        result = {
            "video": str(video_path),
            "audio": str(audio_path),
            "offsetSeconds": round(offset_sec, 4),
            "offsetFrames": offset_frames,
            "sampleRate": sr1,
            "direction": "audio_late" if offset_sec > 0 else "video_late"
        }

        Path(args.output).write_text(json.dumps(result, indent=2), encoding="utf-8")
        print(f"Result written to {args.output}")


if __name__ == "__main__":
    main()