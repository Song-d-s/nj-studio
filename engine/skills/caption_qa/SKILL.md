# Caption QA Skill

Validates caption files (SRT/VTT/JSON) for NJ Studio compliance:
- Em/en dash ban (U+2014, U+2013)
- Token spacing (no glued words like "moment1." or "ever.2")
- Rank chunk boundaries (hard split before "5.", "4.", "3.", "2.", "1.", "#5".."#1", "Number 5".."Number 1", "Five —", "Four —", "Three —", "Two —", "And one —")
- Monotonic time ordering
- Chunk overlap check (end <= next.start - 0.04s)
- No fallback to chunks[0] when currentTime outside all chunks

## CLI Usage

```bash
python -m engine.skills.caption_qa.cli --help
python -m engine.skills.caption_qa.cli --input captions.srt --strict
python -m engine.skills.caption_qa.cli --input captions.json --format json --output report.json
```

## Exit Codes
- 0: All checks pass
- 1: Validation failures found
- 2: Input error (file not found, parse error)