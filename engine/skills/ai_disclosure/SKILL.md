# AI Disclosure Skill

Generates and embeds AI content disclosure metadata in video files and sidecar JSON.
Tracks which shots use Google Flow, AI-generated assets, or synthetic media.

## CLI Usage

```bash
python -m engine.skills.ai_disclosure.cli --help
python -m engine.skills.ai_disclosure.cli --input render.mp4 --disclosures disclosures.json --output render_disclosed.mp4
python -m engine.skills.ai_disclosure.cli --generate-template --output disclosures_template.json
```