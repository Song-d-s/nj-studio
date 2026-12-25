# Loudness Normalize Skill

Two-pass EBU R128 loudness normalization to -14.0 LUFS ±0.5, TP ≤ -1.0 dBTP.
Supports multi-bus mixing (dialogue, SFX, music) with sidechain ducking.

## CLI Usage

```bash
python -m engine.skills.loudness_normalize.cli --help
python -m engine.skills.loudness_normalize.cli --input mix.wav --output master.wav --target-lufs -14.0 --true-peak -1.0
python -m engine.skills.loudness_normalize.cli --dialogue dialog.wav --sfx sfx.wav --music music.wav --output master.wav --duck-sfx -12 --duck-music -18
```