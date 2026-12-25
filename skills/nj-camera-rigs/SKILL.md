---
name: nj-camera-rigs
description: Build continuous multi-beat camera motion, subtle ambient drift, and isolated impact shakes using engine/camera/ContinuousWorldRig.tsx, NullCamera3D.tsx, and CameraNullRig.tsx.
---

# NJ Studio Camera Rigs

Avoid static, slide-deck-like frames by driving background and stage layers through a continuous camera rig.

## Rules

1. Use `engine/camera/ContinuousWorldRig.tsx` or `engine/camera/NullCamera3D.tsx` for multi-beat spatial pans and zooms.
2. Keep ambient drift subtle and smooth during holds so frames never freeze.
3. Isolate impact shakes strictly to background footage — keep titles and captions rock steady.
4. Use `engine/primitives/camera/AspectReframer.tsx` when adapting a 9:16 composition to 4:5, 1:1, or 16:9.
