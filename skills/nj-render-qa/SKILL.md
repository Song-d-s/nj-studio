---
name: nj-render-qa
description: Drive NJ Studio's render CLI and validate output videos for syntax, A/V sync, loudness, black frames, and clean caption hygiene before publishing.
---

# NJ Studio Render & QA

## Checklist Before Publishing Any Render

1. Run your build/render via `engine/render_cli.py`.
2. **A/V sync:** Confirm audio and video stream durations align within tolerance (`<= 50 ms`).
3. **Audio loudness:** Confirm integrated loudness is near `-14.0 LUFS` (±1.0) and true peaks stay below `-1.0 dBTP`.
4. **Visual hygiene:** Check for unexpected black frames, frozen B-roll segments, corner watermarks, and readable text contrast (`>= 4.5:1`).
5. **Caption hygiene:** Confirm monotonic timestamps, no glued words/punctuation, and no stale chunk reappearance.
6. Generate a contact sheet to visually inspect key frames from start to finish before sharing.
