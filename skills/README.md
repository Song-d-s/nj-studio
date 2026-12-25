# NJ Studio Skills

First-party agent skills written specifically for the **NJ Studio** engine (`engine/`). Drop any folder under your coding agent's skills directory to teach it how to drive NJ Studio cleanly.

| Skill | What It Covers |
|---|---|
| [`nj-motion-primitives`](nj-motion-primitives/SKILL.md) | Composing vertical 9:16 shots with `engine/primitives/`, `CameraNullRig`, `TrimPathSVG`, and `aeCurves` |
| [`nj-audio-mastering`](nj-audio-mastering/SKILL.md) | TTS normalization, human voice broadcast chain, SFX spotting, and EBU R128 `-14 LUFS` mastering |
| [`nj-caption-aligner`](nj-caption-aligner/SKILL.md) | Aligning canonical scripts to Whisper timestamps with clean chunking and spacing |
| [`nj-web-capture`](nj-web-capture/SKILL.md) | High-DPI Playwright captures, SVG brand icons, CC0 starter assets, and codec bridging |
| [`nj-render-qa`](nj-render-qa/SKILL.md) | Driving `engine/render_cli.py` and checking sync, loudness, black frames, and caption hygiene |
