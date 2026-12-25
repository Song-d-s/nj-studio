#!/usr/bin/env python3
"""
NJ STUDIO OS v6.2 — FASTER-WHISPER WORD-LEVEL TRANSCRIPTION & FILLER DETECTOR
Location: .\\engine\\audio\\transcribe_whisper.py

Windows faster-whisper (CTranslate2) runner:
  - FFmpeg pre-processing to 16kHz mono float32 array (bypasses Windows PyAV metadata_errors).
  - Extracts frame-locked word timestamps (word, start, end, confidence, start_frame, end_frame).
  - Automatic filler-word detection (um, uh, basically, literally, like, etc.).
  - Output JSON format consumed by WordSyncCaptions and J/L-cut beat timelines.
"""

import os
import sys
import json
import re
import argparse
import subprocess
from pathlib import Path
import numpy as np

# Semantic filler words to automatically flag
FILLER_WORDS = {
    "um", "uh", "er", "ah", "basically", "literally",
    "actually", "honestly", "like", "sorta", "kinda"
}

FILLER_PHRASES = [
    "you know", "i mean", "sort of", "kind of"
]


def decode_audio_to_16k_float32(audio_path):
    """
    Decodes audio to 16kHz mono 32-bit float numpy array via FFmpeg.
    Strictly adheres to NJ Studio Windows rule to bypass PyAV metadata_errors.
    """
    cmd = [
        "ffmpeg", "-y",
        "-i", str(audio_path),
        "-f", "f32le",
        "-acodec", "pcm_f32le",
        "-ac", "1",
        "-ar", "16000",
        "-"
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg audio decode failed: {res.stderr.decode('utf-8', errors='replace')}")

    audio_data = np.frombuffer(res.stdout, dtype=np.float32)
    return audio_data


def clean_word_text(text):
    """Strip leading/trailing punctuation for filler matching while preserving word."""
    return re.sub(r"^[^\w]+|[^\w]+$", "", text).lower()


def transcribe_audio_words(
    audio_path,
    model_size="base.en",
    device="cpu",
    compute_type="default",
    fps=30,
    download_root=r".\cache\whisper"
):
    """
    Runs faster-whisper transcription and returns word-level timeline with filler flags.
    """
    from faster_whisper import WhisperModel

    audio_file = Path(audio_path).resolve()
    if not audio_file.exists():
        raise FileNotFoundError(f"Audio file not found: {audio_file}")

    # Step 1: Decode to 16kHz float32
    audio_np = decode_audio_to_16k_float32(audio_file)
    audio_duration_sec = len(audio_np) / 16000.0

    # Step 2: Initialize WhisperModel
    # Note: On Windows CPU, int8 or default runs fast via CTranslate2
    comp = "int8" if device == "cpu" and compute_type == "default" else compute_type
    cache_dir = Path(download_root) if download_root else None
    if cache_dir and cache_dir.exists():
        model = WhisperModel(model_size, device=device, compute_type=comp, download_root=str(cache_dir), local_files_only=True)
    else:
        model = WhisperModel(model_size, device=device, compute_type=comp)

    # Step 3: Transcribe with word timestamps
    segments, info = model.transcribe(
        audio_np,
        word_timestamps=True,
        beam_size=5,
        vad_filter=True,
        vad_parameters=dict(min_silence_duration_ms=250)
    )

    words_list = []
    filler_count = 0
    full_transcript = []

    for seg in segments:
        full_transcript.append(seg.text.strip())
        if not seg.words:
            continue

        for w in seg.words:
            raw_word = w.word.strip()
            clean_word = clean_word_text(raw_word)
            is_filler = clean_word in FILLER_WORDS

            if is_filler:
                filler_count += 1

            start_sec = round(float(w.start), 3)
            end_sec = round(float(w.end), 3)
            start_frame = max(0, int(round(start_sec * fps)))
            end_frame = max(start_frame + 1, int(round(end_sec * fps)))

            words_list.append({
                "word": raw_word,
                "clean": clean_word,
                "start": start_sec,
                "end": end_sec,
                "start_frame": start_frame,
                "end_frame": end_frame,
                "confidence": round(float(w.probability), 3),
                "is_filler": is_filler
            })

    # Multi-word filler phrase check (e.g. "you know", "i mean")
    for i in range(len(words_list) - 1):
        pair = f"{words_list[i]['clean']} {words_list[i+1]['clean']}"
        if pair in FILLER_PHRASES:
            words_list[i]["is_filler"] = True
            words_list[i+1]["is_filler"] = True
            filler_count += 2

    return {
        "audio_file": str(audio_file),
        "duration": round(audio_duration_sec, 3),
        "fps": fps,
        "language": info.language,
        "language_probability": round(float(info.language_probability), 3),
        "transcript": " ".join(full_transcript),
        "total_words": len(words_list),
        "filler_words_count": filler_count,
        "words": words_list
    }


def main():
    parser = argparse.ArgumentParser(
        description="NJ Studio OS v6.2 — Faster-Whisper Word Timestamp & Filler Flagger"
    )
    parser.add_argument("--audio", "-a", required=True, help="Input audio file (.wav, .mp3, etc.)")
    parser.add_argument("--output", "-o", default=None, help="Output JSON path (default: words.json in audio dir)")
    parser.add_argument("--model", "-m", default="base.en", help="Whisper model size (default: base.en)")
    parser.add_argument("--device", "-d", default="cpu", help="Device: cpu or cuda (default: cpu)")
    parser.add_argument("--fps", type=int, default=30, help="Timeline frame rate for start_frame/end_frame (default: 30)")

    args = parser.parse_args()

    audio_path = Path(args.audio).resolve()
    output_path = Path(args.output).resolve() if args.output else audio_path.parent / "words.json"

    print("=================================================================")
    print("   NJ STUDIO OS v6.2 — FASTER-WHISPER WORD TIMESTAMP RUNNER      ")
    print(f"   Audio:  {audio_path.name}")
    print(f"   Model:  {args.model} ({args.device})")
    print(f"   FPS:    {args.fps}")
    print(f"   Output: {output_path}")
    print("=================================================================")

    try:
        data = transcribe_audio_words(
            audio_path=audio_path,
            model_size=args.model,
            device=args.device,
            fps=args.fps
        )

        output_path.parent.mkdir(parents=True, exist_ok=True)
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)

        print("\n--- Transcription Completed ---")
        print(f"  Duration:      {data['duration']}s")
        print(f"  Total Words:   {data['total_words']}")
        print(f"  Fillers Found: {data['filler_words_count']}")
        print(f"  Transcript:    \"{data['transcript'][:90]}...\"")
        print(f"\nSaved word timestamps to: {output_path}")
        sys.exit(0)

    except Exception as e:
        print(f"\n[ERROR] Transcription failed: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

