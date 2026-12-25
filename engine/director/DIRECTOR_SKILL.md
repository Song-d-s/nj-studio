# NJ Studio OS v13.3 Director Skill (`engine/director/`)

Mandatory pre-production & layout safety workflow for **every NJ Studio video build** before writing any Remotion composition or rendering video.

---

## Mandatory OS v13.3 Pipeline

```
1. resolveProductionBlueprint()  --->  2. footage_analyzer.py (if talking head)  --->  3. StoryboardPlan  --->  4. layout_guard.ts  --->  5. Remotion Render
```

### Step 1: Call `resolveProductionBlueprint(mode, aspectRatio)` FIRST
Before writing ANY TSX composition, call `resolveProductionBlueprint()` from `engine/director/template_router.ts` (backed by `engine/director/template_router.json`) for one of the 8 proven modes:
1. `voiceless_gaming_short`
2. `saas_fastcut_launch`
3. `cinema_3d_mascot`
4. `dev_stat_showcase`
5. `investigative_dossier`
6. `sim_3d_whatif`
7. `creator_talking_head`
8. `code_2d_explainer`

This automatically locks the reference composition, `CreatorStylePreset` (OS v13.3 Cinema Spec), verified `bgm_vault` tracks, `unified_sfx_index.json` groups, typography floors (`>= 68px` 9:16 / `>= 84px` 16:9 headlines, `>= 26px` labels), camera rig, **recommended_utility_skills** (9 Python CLI tools), and **rhythmRule** per mode.

### Step 2: Analyze Raw Footage (`engine/director/footage_analyzer.py`) [Talking-Head Mode]
For `creator_talking_head`, run MediaPipe Face Detection + Hand Landmarker + OpenCV quality audit on the graded clip:
```powershell
python engine/director/footage_analyzer.py --input public/my_reel/speaker_graded.mp4 --output public/my_reel/footage_analysis.json
```
* **Outputs:**
  - `face_keep_clear_zone`: `[y_min, y_max]`, where NO captions, cards, charts, or Finder windows may ever overlap this Y range.
  - `per_second`: `{ face_box, left_hand, right_hand }` so floating UI cards can anchor beside actual raised hands.
  - `quality_flags`: `lighting_contrast_ratio`, `edge_haze_blur_score`, `headroom_ratio`, and `background_brighter_than_face` warning.

### Step 3: Author & Validate `StoryboardPlan` (`engine/director/storyboard_schema.ts`)
Before writing TSX, define a `StoryboardPlan` and validate it with `validateStoryboardPlan(plan)`:
* Every beat requires `startSec`, `endSec`, `spokenLine`, `visualGoal`, `assetRelevanceCheck`, `layoutZone`, and `captionMode`.
* **Max 1 primary CTA** (`isPrimaryCta: true`).
* **Mandatory 1.5s-2.0s `end_card` beat** at the end.
* Use `captionMode: "hidden_during_portal"` on beats where `<SocialFeedPortal>` is active so external captions never collide with IG heart/comment icons.

### Step 4: Enforce Safe Bounds, Aspect-Safe B-Roll & Permanent Visual Ban List
* `clampBoxToSafeFrame(box, width, height, 48)`: guarantees zero clipping on left, right, top, or bottom edges.
* `resolveNoCollision(captionBox, widgetBox, faceBox)`: automatically repositions or hides overlapping captions when widgets/portals and the speaker's face occupy safe slots.
* `AspectSafeBroll.tsx`: mandatory wrapper for any mismatched source/target aspect-ratio B-roll or UI capture.
* `validateVisualBanCompliance()` (`engine/director/layout_guard.ts`): enforces the Permanent Visual Ban List below.

### 9:16 Top-5 Safe-Zone Balance Rule
For all 9:16 Top-5 countdown Shorts (`renders/films_2026/IndianFilms2026Top5.tsx` reference):
* **Active HUD + 5-Slot Progress Strip (`y: 160..1248`):** Keep all readable headlines, counters, `AspectSafeBroll` cinema bezel (`top: 435, height: 605, width: 1020`), context pill (`y: 1062..1116`), and live 5-slot horizontal rank tracker (`#5`..`#1`, `y: 1135..1242`) strictly at `y <= 1248` so YouTube Shorts UI never covers any text.
* **Rich Ambient Lower Backdrop (`y > 1248`):** Never leave a dead black void under the Shorts UI. Render a `0.52`-opacity color-matched blurred ambient movie backdrop (`blur(28px) saturate(1.25)`) plus a subtle warm accent floor glow in `y: 1080..1920`, with zero readable text below `y: 1248`.
* **Corridor Intro Non-Overlap (`PosterCorridor3D.tsx`):** Keep all intro hook sublines inside the top HUD (`y <= 465`) so zero text overlaps the foreground 3D posters.

---

## Permanent Visual Ban List (Zero Exceptions)
1. **Procedural sine-wave / wavy "energy strand" overlays** (banned synthetic filler).
2. **Blue Perlin-plasma shader (`WebGLStage3D.tsx`)** (banned AI-slop backdrop).
3. **Empty dark-box text cards** when real footage, stills, or 3D assets exist.
4. **`objectFit: 'cover'` cropping of mismatched aspect-ratio clips** (always use `<AspectSafeBroll />`).
5. **Motion blur during settled shots or CTA end cards** (`0px` blur on all settled holds & CTAs; `maxWhipBlurFrames = 3` on hard cuts only).
6. **`EditorialTopBar`, `//`, `#001`, black edge scrims, vignette > 0.08, and em/en dashes** in on-screen text.
7. **Any BGM outside verified copyright-safe `bgm_vault` tracks**.

### Step 5: Run Utility Skills (OS v13.3)
After blueprint resolution, run recommended utility skills from `template_router.json`:
* `caption_qa` — validates SRT/VTT/JSON for em/en dash ban, token spacing, rank chunk boundaries
* `generate_cue_sheet` — frame-accurate cue sheets from Whisper words.json + beat markers
* `render_audit` — 10 QA gates on rendered MP4 (A/V sync, loudness, vocal presence, black frames, etc.)
* `loudness_normalize` — two-pass EBU R128 to -14.0 LUFS ±0.5
* `sync_offset_calc` — A/V sync offset via cross-correlation
* `safe_zone_check` — platform safe zone validation
* `ai_disclosure` — AI content disclosure metadata
* `palette_enforce` — frame color validation against approved palette
* `asset_inventory` — vault scan with SHA256 dedup

### Step 6: Render & Verify
Only after Steps 1-5 pass, build the Remotion composition and run `npx tsc --noEmit` + single-pass render with `--concurrency=2`.

---

## OS v13.3 Motion-FX Suite (3 Packs)
* **KineticTransitions.tsx** — 6 transition types (`whip_pan`, `iris_portal`, `shutter_flash`, `split_wipe`, `match_scale`, `impact_strobe`), 8-frame default, `violentSnap` easing, ≤3 frame motion blur.
* **PopupEffects.tsx** — 6 spring components (`GlassStatPopup`, `AnimatedChecklistCard`, `VoxHighlighterSwipe`, `FloatingProofPill`, `ComparisonBarCard`, `CleanNameplate`), `pop`/`card` spring configs, Lucide icons.
* **ZoomCameraFX.tsx** — 4 camera FX (`TalkingHeadPunchIn`, `RegionScreenZoom`, `CrashZoomImpact`, `FreezeFramePunch`), `OffthreadVideo` + `breatheDrift`.

All 3 packs exported from `engine/v13/index.ts` v13.3.

---

## OS v14.0 ("Viral Creator Edition") Upgrade Rules
Baked permanently from live A/B Instagram Reel tests (`riyatech-reel2-hinglish-claude.mp4` 9.7/10 vs `riyatech-reel2-hinglish-pro.mp4` 8.5/10):

1. **BAN tiny circular silent PiP reaction bubbles** (e.g. 136px corner circles looping silently over a different voice).
2. **BAN dead `#000000` black voids below `y = 1248` during 9:16 split-screens:** All active UI text, captions, and CTA buttons MUST stay strictly inside `y = 40..1248`; below `y = 1248`, render a soft frosted/blurred ambient continuation of the speaker's room footage (`blur(24px)`, `opacity: 0.55`) or full-bleed color-matched canvas.
3. **BAN translated English captions over Hinglish speech:** Captions MUST match the exact spoken Romanized Hinglish words (e.g., `"Wait, ruko yaar!"`, `"₹180 se seedha ₹326!"`).
4. **BAN solid black rectangular caption boxes and missing emoji tofu boxes (`[ ]`):** Sanitize unsupported emoji glyphs automatically before render; use bold condensed italic captions with crisp black stroke + soft drop shadow.
5. **BAN thin neon-bordered dark Tailwind SaaS cards for consumer/UGC Reels:** Use tactile light-mode Apple/Editorial frosted glass (`rgba(255,255,255,0.92)`, `backdrop-filter: blur(22px)`, soft elevation shadows).
6. **BAN off-center left-shifted white cards** leaving a black right-edge gutter (center full-width cards visually across `x = 36..1044`; only pad right-side interactive controls away from Instagram's icon rail).
7. **BAN blurry bokeh/prism streaks crossing the speaker's eyes or mouth.**
8. **ENFORCE 70/30 Full-Screen Talking Head Rule for UGC/Creator Reels:** Speaker owns 100% Full-Screen for ~70% of runtime; split-screen UI proof bursts are capped at `2.8s to 3.5s` each (~30% total).
9. **ENFORCE Single-Process Deterministic Render + Stills-First 3x2 Preview Gate:** Always visually inspect a 3x2 stills preview grid with the cyan `y = 1248` safe line before launching any full 60fps render. Never spawn unstable multi-worker Chromium pools on Windows.

### Reusable Instagram UGC Pipeline Architecture (`.\instagram\`)
- `ugc_girl/` — Speaker persona master clips & voiceovers (`final-20s-upi-leaks-hinglish.mp4`, etc.)
- `bgm/` — Verified 128 BPM dark electro-trap & creator BGM tracks (`reel2-bgm.mp4`)
- `sfx/` — 11 permanent reusable 48kHz stereo WAV UI/foley stems (indexed as `category: "creator_ui_foley"`)
- `overlays/` — Reusable 35mm film grain, prism light leaks, gold anamorphic sweeps, and bokeh particles
- `reels/` — Per-Reel isolated project folders (`stage*.html`, `render*.mjs`, `audio_mix*.py`, `output/`)

### OS v14.0 Editorial Primitives (`engine/v14/`)
- `AppleNotificationBanner.tsx` — Light-mode iOS frosted push notification cleanly above `y = 245`
- `SurgicalSplitScreen.tsx` — 50/50 split wipe with blurred ambient footage below `y = 1248`
- `LiveIndianAppCard.tsx` — Parameterized light-mode `autopay_mandates`, `bill_summary`, and `trial_flip_card`
- `HinglishKaraokeCaptions.tsx` — Word-level Romanized Hinglish karaoke with emoji sanitizer
- `SocialProofCTA.tsx` — 3-stage CTA (animated SVG checkmark, 2 Indian IG comment bubbles, `@handle` Save/Follow bar)
- `pregrade_ugc.py` — One-command Sony FX3 pre-grade + Faster-Whisper word timings + FFT beat-drop audio master
