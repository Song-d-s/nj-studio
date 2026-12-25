---
name: nj-caption-aligner
description: Align canonical ground-truth scripts to Whisper word timestamps and render clean, readable, non-overlapping captions with FloatingCaptions.tsx.
---

# NJ Studio Caption Aligner

Keep spelling, numbers, and proper nouns accurate by aligning your **canonical script** to Whisper timestamps instead of displaying raw ASR output.

## Workflow

1. Run `engine/audio/transcribe_whisper.py` to generate word-level timings.
2. Run `engine/captions/align_script_to_whisper.py` to map ground-truth script tokens onto those timestamps.
3. Render captions with `engine/primitives/FloatingCaptions.tsx`:
   - Enforce monotonic chunk ordering with clean gaps between consecutive chunks.
   - Return `null` when the playback time falls outside all chunks (never fall back to chunk 0).
   - Keep comfortable word spacing (`column-gap >= 14px`) and preserve numeric/currency tokens (`$3.79B`, `60fps`, `2026`).
   - Split cleanly before list numbers or countdown ranks and after sentence-ending punctuation.
