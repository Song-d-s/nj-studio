# NJ Studio Engine Modules

Standalone optional visual engine modules for ZeroDay Lore / explainer builds.

## `studio3d_module.js` — Three.js Cinema Rig

Ported from `petergyang/video-explainer` (MIT licence). Provides `window.Studio3D`.

**Activate when:** Mode: 3d / `BlueprintTechnicalCAD` / `MagnatesDocumentary3D` / `big-idea-video` skill.

```html
<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>
<script src="engine/modules/studio3d_module.js"></script>
<script>
  const studio = Studio3D.create('#canvas', { width: 1080, height: 1920, duration: 60 });
  studio.setCameraPath([
    { t: 0,  pos: [0, 1.2, 7.5], target: [0, 0, 0], fov: 42 },
    { t: 30, pos: [3, 2.0, 5.0], target: [0, 0, 0], fov: 38 },
  ]);
  studio.onTick((t, api) => { /* update 3D objects */ });
  studio.finalize();
</script>
```

Key `api` properties: `scene`, `camera`, `bloom`, `materials`, `cameraSpline`, `buildGeo`, `loadAsset`, `shakeVec`, `env`.

---

## `illustrated_module.js` — 10fps Line-Boil Paper Engine

Ported from `petergyang/video-explainer` (MIT licence). Provides `window.StoryBrush`.

**Activate when:** Mode: illustrated / `ChalkboardExplainer` / `WarmPaper` / `TactileDeskCollage` style packs.

```js
// Paper background
StoryBrush.paperGrain(ctx, 1080, 1920, '#F4EDE0', 0.18, 42);

// Gouache fill with hand-drawn wobble
StoryBrush.gouacheFill(ctx, [[100,200],[400,200],[400,600],[100,600]], '#E04F5F', { wobble: 2.5, seed: 7 });

// 10fps line-boil animation frames
const frames = StoryBrush.bakeBoil('leaf', 3, 200, 300, (ctx, w, h, frameIdx, seed) => {
  StoryBrush.gouacheFill(ctx, myLeafPts, '#10b981', { wobble: 1.5 + frameIdx * 0.3, seed });
});
// In render loop: ctx.drawImage(StoryBrush.pickBoil(frames, t, 10), x, y);
```

> **Note**: Full `IllustratedStage` compositor (visemes, speech-synced blink, handheld camera sway, deckle page wipe)
> is available from the reference at `_refs/video-explainer/skills/video-explainer/assets/illustrated.js`.
