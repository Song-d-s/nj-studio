# Sync Offset Calc Skill

Calculates A/V sync offset between video and audio tracks using cross-correlation.
Outputs frame-accurate offset for remuxing.

## CLI Usage

```bash
python -m engine.skills.sync_offset_calc.cli --help
python -m engine.skills.sync_offset_calc.cli --video render.mp4 --audio master.wav --output offset.json
```