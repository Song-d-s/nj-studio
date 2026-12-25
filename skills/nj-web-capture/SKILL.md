---
name: nj-web-capture
description: Capture crisp high-DPI web screenshots/scrolls with Playwright, fetch open-licensed starter assets and SVG icons, and transcode alpha/legacy clips to browser-safe codecs.
---

# NJ Studio Web Capture & Assets

Use the utilities in `engine/assets/` to gather clean, browser-ready media without bundling copyrighted packs.

## Tools

- **`engine/assets/capture_web_assets.py`** — High-DPI Playwright captures of public web pages, docs, repos, and charts with popup/cookie dismissal.
- **`engine/assets/prepare_web_asset.py`** — Transcodes `.mov`/`.mkv` assets into browser-safe VP9 `.webm` (alpha) or H.264 `.mp4` inside a local cache directory.
- **`engine/assets/fetch_cc0_starter.py`** — Fetches open-licensed CC0 starter assets.
- **`engine/assets/fetch_svgl.py`** — Fetches clean vector brand icons on demand.
- **`engine/assets/asset_selector.py`** — Picks varied assets by mood/role while avoiding repeats inside a single video.
