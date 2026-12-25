# Render Audit Skill

Runs post-render QA gates on exported MP4:
- Gate 1: A/V sync drift (ffprobe pts analysis)
- Gate 2: Loudness (EBU R128 via ffmpeg loudnorm stats)
- Gate 2.5: Vocal presence (dialogue bus check + whisper sanity)
- Gate 3: Black frame detection
- Gate 4: Watermark/corner bright pixel detection
- Gate 4.5: Live B-roll motion (pixel delta analysis)
- Gate 4.8: WCAG contrast (sampled frames)
- Gate 5: Loop seam (final frame luma <= 25)
- Gate 6: Contact sheet generation (12 frames)
- Gate 6.5: Caption hygiene regression

## CLI Usage

```bash
python -m engine.skills.render_audit.cli --help
python -m engine.skills.render_audit.cli --input render.mp4 --gates all --output report.json
python -m engine.skills.render_audit.cli --input render.mp4 --gates 1,2,3,5 --contact-sheet contact.jpg
```