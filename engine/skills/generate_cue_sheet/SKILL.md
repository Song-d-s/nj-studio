# Generate Cue Sheet Skill

Generates frame-accurate cue sheets from Whisper word timings + beat markers for NJ Studio productions.
Exports JSON with per-beat SFX cues, music duck points, transition triggers, and camera move markers.

## CLI Usage

```bash
python -m engine.skills.generate_cue_sheet.cli --help
python -m engine.skills.generate_cue_sheet.cli --words words.json --beats beats.json --fps 60 --output cues.json
python -m engine.skills.generate_cue_sheet.cli --words words.json --duration 600 --fps 60 --template talking_head
```

## Output Schema
```json
{
  "fps": 60,
  "durationFrames": 600,
  "beats": [
    {"beat": 1, "startFrame": 0, "endFrame": 150, "label": "Hook", "sfxCues": [...], "duckPoints": [...]}
  ],
  "sfxManifest": [...],
  "musicDuckSchedule": [...]
}
```