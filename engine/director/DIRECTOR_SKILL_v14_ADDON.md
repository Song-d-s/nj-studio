# NJ Studio OS v14.0: Enhanced Direction & Choreography Rules (Add-on to DIRECTOR_SKILL.md)

Append or reference these rules alongside `engine/director/DIRECTOR_SKILL.md` on every new render:

## 1. Non-Negotiable Pacing & Camera Choreography
- **3-Second Visual Change Rule:** Never hold a static shot or unchanged graphic for more than 3.0 seconds. Every beat must introduce either a camera angle cut (`choreography.ts`), a data-chart progression, a kinetic stamp slam, or a floating HUD callout.
- **Alternating Camera Angles:** Never repeat the same `ShotAngle` or `TransitionType` back-to-back. Use `buildChoreographyPlan(durationSec, bpm, fps)` from `engine/director/choreography.ts`.
- **Frame-0 Hook Lock:** Frame 0 MUST already display the core visual hook (headline, rolling odometer, or hero subject). Never fade in from black on Frame 0.

## 2. Voiceover Speed & Audio-Visual Discipline
- **Natural Voice Pacing Floor:** Keep narrator voiceovers strictly between `1.04x` and `1.22x` tempo. If a 5.0s beat forces `> 1.30x` voice speed, expand the beat to `6.0s` (36s Short) rather than rushing the narrator.
- **Zero Em/En Dashes:** Never use em dashes or en dashes in on-screen text, captions, titles, or scripts.
- **Audio Master Spec:** `-14.0 LUFS`, `-1.5 dBTP` true peak, BGM ducked cleanly under voiceover, and beat-synced SFX on every cut, chart surge, and stamp slam.

## 3. Non-Ranking vs Ranking Art Direction Routing
- **Ranking / Top 5 Shorts:** Alternate palettes across consecutive uploads (never repeat the same style two days in a row). Use slanted cyber-cards, obsidian-gold gala cards, or frosted dusk cards.
- **Non-Ranking / Breaking News / Data Shorts:** Switch to **Kinetic Data-Cinema (`engine/v14/DataCinemaKit.tsx`)** using `AnimatedBarChart`, `AnimatedAreaSparkline`, `RadialDonutGauge`, `ImpactStampSlam`, and `BinaryDebateCTA` instead of numbered rank cards.
- **SaaS / Brand Launch Films (16:9):** Use `engine/v13/launch_fx/` + `engine/v14/CinemaTransitions.tsx` locked to `120 BPM` via `beatGrid.ts`.
