# Contributing to NJ Studio

Thanks for your interest in contributing to **NJ Studio**!

## Ways to Contribute

- **New motion primitives** under `engine/primitives/` (keep components pure, deterministic, and driven by frame/props).
- **Audio & caption improvements** under `engine/audio/` and `engine/captions/`.
- **Bug fixes & portability improvements** (especially cross-platform Windows/macOS/Linux path handling).
- **Documentation & example blueprints** under `engine/blueprints/`.

## Ground Rules

1. **No copyrighted assets or secrets** — never commit licensed editing packs, SFX, fonts, LUTs, `.env` files, or API keys.
2. **Keep PRs focused and small** — one clear feature or bug fix per PR.
3. **Use cleared fonts only** (e.g. open-licensed Google Fonts such as Inter, Montserrat, Anton, JetBrains Mono, Playfair Display).
4. **Verify your changes** before opening a PR (run `python -m py_compile` on changed Python files and TypeScript/lint checks where applicable).

## Submitting a Pull Request

1. Fork the repository and create a branch from `main`.
2. Make your changes and verify them locally.
3. Open a pull request describing what changed, why, and how you tested it.
