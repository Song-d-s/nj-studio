# Local Assets Directory

NJ Studio does **not** bundle any copyrighted video packs, SFX libraries, overlays, LUTs, or proprietary fonts.

Drop your own **CC0**, **public domain**, or **properly licensed** assets into these optional subdirectories (all ignored by `.gitignore`):

```text
assets/
├── bgm/        # Background music tracks (WAV / MP3)
├── sfx/        # Sound effect stems (WAV / MP3)
├── textures/   # Looping background textures (MP4 / WebM)
├── overlays/   # Light leaks, dust, film grain overlays (MP4 / WebM)
├── fonts/      # Cleared open-source fonts (e.g. Google Fonts)
└── icons/      # SVG brand/UI icons
```

You can also run the bundled helper scripts to fetch open-licensed starter assets:

```bash
python engine/assets/fetch_cc0_starter.py
python engine/assets/fetch_svgl.py
```
