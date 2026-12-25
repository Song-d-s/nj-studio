# NJ Studio OS v15.0: OmniEngine Director Skill & 36-Archetype Routing Manual

## 1. Purpose
This skill upgrades NJ Studio (`.\`) from a narrow template router into a 36-archetype production engine spanning 6 studio pillars:
1. **Faceless Viral & Shorts** (`faceless_viral`)
2. **Documentary, Geo-Map & Timeline** (`doc_map_timeline`)
3. **Talking-Head & Face-Based Editing** (`face_talking_head`)
4. **2D Multi-Character & Puppet Animation** (`multi_char_2d`)
5. **3D, SaaS & Product Launch Films** (`saas_3d_launch`)
6. **Data, Finance & Breaking News** (`data_finance_news`)

Use `routeOmniArchetype(promptText)` from `engine/director/omni_router_v15.ts` to auto-select the best archetype, recommended v13/v14/v15 components, default pacing BPM, and aspect ratio.

## 2. Non-Negotiable Visual & Technical Guardrails
- **Clean-Frame Policy:** Keep `vignetteOpacity <= 0.08` across all `CinemaAmbienceLayer` presets (`dustMotes`, `rainStreaks`, `emberSparks`, `cyberScanlines`).
- **9:16 Safe-Zone Rule:** Keep all active vertical HUD, lower-thirds, and hooks inside `y: 122..1248`.
- **Zero Settled Motion Blur:** Never apply blur on settled frames or CTA end cards. Limit `GlitchSliceCut` and directional whip flashes strictly to `<= 4` frames on hard cuts.
- **Zero Banned Patterns:** Never use sine-wave energy strands, blue Perlin-plasma shaders, empty dark text boxes over footage, or unguarded `objectFit: 'cover'` cropping of 9:16 inside 16:9.
- **Deterministic Rendering:** All v15 modules are pure `frame / fps` React + SVG + CSS 3D with zero `@remotion/three` `TextureLoader` blank-frame race conditions.
- **Composition IDs:** Never use underscores in Remotion `<Composition id="..." />`.

## 3. Face-Based Talking-Head Direction Rules
- **Eye-Locked Auto Punch-In (`FaceFocusAutoZoom`):** Pass normalized `faceAnchor: { x, y }` (e.g., `{ x: 0.5, y: 0.34 }`) so punch-ins lock onto the speaker's eyes instead of zooming into the center of the torso. Alternate between `1.0x` wide and `1.18x` to `1.28x` tight emphasis beats every 3 to 5 seconds.
- **Character Displacement (`CharacterDisplacementSplit`):** When introducing B-roll, screenshots, or data proof, smoothly displace the speaker to the left or right third (`displacementPct: 26..34`) while sliding in the visual card on the opposite side. Never hard-cut away from the speaker if a displacement split preserves eye contact.
- **Speaker Identity & Reaction PiP:** Pair `LowerThirdSpeakerTag` on the first 4 seconds of a speaker's entrance and `FaceReactionPiP` for commentary or breakdown overlays.

## 4. Map, Timeline & Documentary Choreography
- **Geo-Map Routes (`GeoMapFlightRoute`):** Use SVG flight arcs with animated plane/marker tracking, origin/destination pulsing pins, and distance/label readouts over `assets/v15_assets/world_map_dark_vector.svg`.
- **Chronological Scrubbing (`InteractiveTimelineScrubber`):** Lock year milestones to voiceover timestamps so the active node scales and illuminates on the exact spoken year.
- **Evidence & Dossiers (`EvidenceBoardPinZoom`, `DocumentHighlightScanner`, `RedactedDeclassifyReveal`):** Lead with `DocumentHighlightScanner` for verified quotes, follow with `RedactedDeclassifyReveal` for declassified facts, and stitch characters/events on `EvidenceBoardPinZoom`.

## 5. Multi-Character 2D Controlling (`MultiCharDirectorStage` & `StickPuppetRig2D`)
- Supports **2 to 5 simultaneous characters** on one stage.
- Pass cue arrays (`StageBeatCue[]`) mapping `[startFrame, endFrame]` to `speakerId`, `speechText`, `expressionOverride` (`neutral`, `happy`, `shock`, `angry`, `idea`), and `cameraZoom`.
- Active speaker automatically receives spotlighting, squash-and-stretch talking bounce, speech bubble, and subtle camera pan/zoom while inactive characters dim cleanly (`dimInactiveOpacity = 0.48`).

## 6. Stacking v13.4 + v14.0 + v15.0 Together
- Combine `NullCamera3D` (v13.4) + `CinemaTransitions` / `DataCinemaKit` (v14.0) + `FaceDirectorEngine` / `MapTimelineEngine` / `MultiCharStage2D` / `FacelessAmbienceFX` / `OmniTransitions` (v15.0) inside any Remotion composition.
- Always run `npx tsc --noEmit` in `.` after registering new compositions.
