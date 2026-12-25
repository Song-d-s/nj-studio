# Asset Inventory Skill

Scans local asset vault (assets/, public/, cache/) and produces a deduplicated manifest with:
- File paths, sizes, hashes (SHA256)
- MIME types and codec info (via ffprobe for media)
- Usage tracking from studio_history.json
- Duplicate detection (perceptual hash for images, duration+size for video)
- Style pack tagging

## CLI Usage

```bash
python -m engine.skills.asset_inventory.cli --help
python -m engine.skills.asset_inventory.cli --root assets --output vault_index.json
python -m engine.skills.asset_inventory.cli --root public --include-cache --dedupe --output manifest.json
```