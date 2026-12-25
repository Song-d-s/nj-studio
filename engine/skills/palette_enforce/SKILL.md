# Palette Enforce Skill

Validates that rendered frames use only approved palette colors from the active Style Pack.
Flags any off-palette pixels (hex values not in theme tokens).

## CLI Usage

```bash
python -m engine.skills.palette_enforce.cli --help
python -m engine.skills.palette_enforce.cli --input render.mp4 --theme tokens.json --output report.json --tolerance 15
```