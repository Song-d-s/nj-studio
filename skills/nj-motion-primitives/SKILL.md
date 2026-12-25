---
name: nj-motion-primitives
description: Compose deterministic 9:16 motion-graphics scenes using NJ Studio's Remotion primitives, camera rigs, bezier/spring curves, and animated SVG arrows.
---

# NJ Studio Motion Primitives

Use the components in `engine/primitives/`, `engine/camera/`, `engine/motion/`, and `engine/post/` instead of hand-coding ad-hoc animations.

## Core Rules

1. **Deterministic frame-driven motion:** Drive every animation from Remotion's `useCurrentFrame()` and `interpolate()`/`spring()` — never use `setTimeout`, `requestAnimationFrame`, or CSS transition race conditions.
2. **GPU-only transforms:** Animate `transform` (`translate`, `scale`, `rotate`), `opacity`, `clip-path`, and SVG `stroke-dashoffset`. Avoid animating `top`, `left`, `width`, or `height`.
3. **Easing presets (`engine/motion/aeCurves.ts`, `engine/primitives/curves.ts`):** Prefer smooth deceleration (`silkyOut`), crisp overshoot (`tactilePop`), and whip transitions (`whipInOut`) over linear easing.
4. **Live camera drift:** Wrap B-roll and stage layers in `CameraNullRig` or `ContinuousWorldRig` for subtle continuous motion without shaking captions or titles.
5. **Animated arrows:** Use `engine/primitives/TrimPathSVG.tsx` or `engine/primitives/arrows/AnimatedArrow.tsx` and stop arrows slightly short of the target element.
6. **Finishing pass:** Apply `engine/post/CinemaCompositor.tsx` or `V9FinishPass.tsx` for cohesive vignette and subtle film grain.
