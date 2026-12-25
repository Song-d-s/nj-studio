# Safe Zone Check Skill

Validates that all critical content (headlines, hooks, CTAs, captions) falls within platform safe zones:
- 9:16 (Reels/Shorts/TikTok): y=180–1640 (hard), y=200–1620 (recommended)
- 16:9 (YouTube): y=90–990 (hard)
- 4:5 (LinkedIn): y=180–1260 (hard)
- 1:1 (Ads): y=270–810 (hard)

## CLI Usage

```bash
python -m engine.skills.safe_zone_check.cli --help
python -m engine.skills.safe_zone_check.cli --input render.mp4 --aspect 9:16 --check-captions --output report.json
```