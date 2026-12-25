---
name: nj-style-packs
description: Apply cohesive visual design systems (color palettes, cleared Google Fonts, glass/paper/HUD accents) across every scene using engine/director/visual_tokens.ts and engine/dist/nj_studio_tokens.css.
---

# NJ Studio Style Packs

Keep every frame visually cohesive by pulling colors, typography, spacing, and accent tokens from a single source of truth instead of hardcoding inline hex values.

## Guidelines

1. Use `engine/director/visual_tokens.ts` (TypeScript/Remotion) or `engine/dist/nj_studio_tokens.css` (HTML/CSS).
2. Stick to open-licensed fonts (e.g. `Inter`, `Montserrat`, `Anton`, `JetBrains Mono`, `Playfair Display`).
3. Maintain readable text contrast (`>= 4.5:1`) against the sampled background across every scene.
4. Vary visual families across consecutive episodes (editorial paper, dark dossier, cyber HUD, glass bento) to avoid template monotony.
