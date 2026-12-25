---
name: nj-storyboarding
description: Decompose scripts into tightly paced 2.5s–5.0s beats with audio-first scene timing and layout variety using engine/director/ and engine/blueprints/.
---

# NJ Studio Storyboarding

Strong pacing comes from structured beat planning before writing scene code.

## Workflow

1. Break the script into beats of roughly **2.5–5.0 seconds** each, introducing a visual change at least every **2.5 seconds**.
2. Avoid repeating the same card layout across more than 2 consecutive beats — alternate full-bleed visuals, split comparisons, data moments, and typography beats.
3. Validate schemas and framing safety with `engine/director/storyboard_schema.ts` and `engine/director/layout_guard.ts`.
4. Reference the starter timing structures in `engine/blueprints/`.
5. Anchor every beat transition directly to word timestamps from `engine/audio/transcribe_whisper.py`.
