# NJ Studio — Programmatic Short-Form Video & Motion Graphics Engine

[![CI](https://github.com/nikhiljangid120/nj-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/nikhiljangid120/nj-studio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An open-source, code-first video production engine combining **Remotion**, **Three.js**, **GSAP**, **Whisper word alignment**, **EBU R128 audio mastering**, and **Playwright web captures** to build broadcast-grade 9:16 vertical videos entirely from code.

## Highlights

- **First-Party Agent Skills (`skills/`)** — 5 original, ready-to-use `SKILL.md` guides teaching coding agents how to drive NJ Studio end to end (`nj-motion-primitives`, `nj-audio-mastering`, `nj-caption-aligner`, `nj-web-capture`, `nj-render-qa`).
- **Deterministic Motion Primitives (`engine/primitives/`)** — Camera null rigs, bezier/spring speed curves, animated SVG trim-path arrows, floating Whisper-synced captions, aspect reframers, and reusable editorial/HUD components.
- **Continuous Camera & Post FX (`engine/camera/`, `engine/post/`)** — Multi-beat camera worlds, rack-focus depth fields, film grain, and cinema compositing passes.
- **Audio & Voice Pipeline (`engine/audio/`)** — Smart TTS normalizer, human voice broadcast chain (highpass, denoise, silence trim, EQ, compression), micro-foley spotting, beat mapping, sidechain ducking, and EBU R128 loudness mastering (`-14 LUFS`, `-1.5 dBTP`).
- **Word-Accurate Captions (`engine/captions/`)** — Aligns canonical ground-truth scripts to Whisper timestamps with strict spacing, unit preservation, and hard chunk boundaries.
- **Asset & Web Capture Utilities (`engine/assets/`)** — High-DPI Playwright capture helper, codec bridge (`.mov`/`.mkv` → browser-safe `.webm`/`.mp4`), SVGL brand icon fetcher, CC0 starter fetcher, and anti-repetition asset selector.
- **Director & Storyboard Schema (`engine/director/`)** — Camera presets, choreography helpers, layout safety guards, and design token system.
- **3D & Map Modules (`engine/3d/`, `engine/v15/`)** — Reusable 3D documentary props, animated map timelines, and scene transition primitives.
- **Automated Render CLI (`engine/render_cli.py`)** — Unified command-line entry point for rendering and verification workflows.

## Directory Structure

```text
nj-studio/
├── engine/
│   ├── 3d/           # Three.js documentary props
│   ├── assets/       # Web capture, codec bridge, CC0 & SVGL fetchers
│   ├── audio/        # Whisper, TTS normalizer, SFX spotting, EBU R128 mastering
│   ├── blueprints/   # Example storyboard timing blueprints
│   ├── camera/       # 3D null camera & continuous world rigs
│   ├── captions/     # Canonical script ↔ Whisper aligner
│   ├── director/     # Camera presets, layout guard, choreography, tokens
│   ├── dist/         # Generated CSS/JSON design tokens
│   ├── media/        # Clip preparation helpers
│   ├── modules/      # Illustrated & 3D modules
│   ├── motion/       # After Effects-style easing curves
│   ├── post/         # Cinema compositor & film grain pass
│   ├── preprocess/   # Subject matting & velocity prep
│   ├── primitives/   # Core Remotion motion graphics & caption components
│   ├── v15/          # Map timeline, transitions, ambience FX
│   ├── video/        # Subject matte helpers
│   └── render_cli.py # CLI entry point
├── skills/           # 5 original NJ Studio agent skills (see skills/README.md)
├── assets/           # Bring your own CC0 / licensed local media (see assets/README.md)
├── .github/workflows/# CI workflow (Python syntax verification)
├── CONTRIBUTING.md
├── LICENSE           # MIT
└── package.json
```

## Quick Start

### Requirements

- **Node.js** 18+ (for Remotion, Three.js, GSAP, Playwright)
- **Python** 3.10+ (for audio mastering, Whisper alignment, asset indexing)
- **FFmpeg** on `PATH` (for video/audio encoding and EBU R128 loudness normalization)

### Install

```bash
git clone https://github.com/nikhiljangid120/nj-studio.git
cd nj-studio
npm install
```

### Bring Your Own Assets

No copyrighted editing packs, proprietary fonts, or licensed SFX are bundled in this repository. See [`assets/README.md`](assets/README.md) for how to organize your own CC0 or licensed media locally.

## License

Released under the [MIT License](LICENSE). Third-party libraries retain their respective licenses.
