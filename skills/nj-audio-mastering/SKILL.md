---
name: nj-audio-mastering
description: Prepare voiceovers, normalize TTS text, spot sound effects, duck background music, and master final mixes to broadcast loudness (-14 LUFS, -1.5 dBTP) using engine/audio/.
---

# NJ Studio Audio Mastering

All audio helpers live in `engine/audio/`.

## Recommended Workflow

1. **Preprocess TTS scripts (`engine/audio/tts_normalizer.py`):** Convert currency, units, abbreviations, and countdown markers into natural spoken phrasing before synthesis.
2. **Clean human voiceovers (`engine/audio/process_human_voice.py`):** Applies highpass filtering, noise reduction, dead-silence trimming, warm EQ, compression, and loudness normalization.
3. **Transcribe with word timestamps (`engine/audio/transcribe_whisper.py`):** Generate word-level timing JSON for tight audio-first scene cuts and captions.
4. **Spot SFX & beat peaks (`engine/audio/micro_foley_spotter.py`, `engine/audio/extract_audio_peaks.py`):** Align SFX hits to motion events and extract audio-reactive peak curves.
5. **Duck & master (`engine/audio/mix_and_duck.py`, `engine/audio/cinema_master.py`):** Sidechain-duck music under dialogue (~12–14 dB) and master via two-pass EBU R128 to **-14.0 LUFS** (±1.0) with true peaks ≤ **-1.5 dBTP**.
6. **Verify (`engine/audio/verify_audio_pipeline.py`):** Confirm dialogue presence and loudness compliance before final delivery.
