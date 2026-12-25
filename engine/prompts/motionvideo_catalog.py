#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5.4 — MotionVideo Open-Source Catalog Indexer & Search Engine
Location: engine/prompts/motionvideo_catalog.py

Indexes, tags, classifies, and searches open-source prompts from motionvideohq:
- awesome-opus-5-5-motion-design
- awesome-gemini-4-argon-motion-design
- awesome-gemini-4-carbon-motion-design
- awesome-gpt-6-astra-motion-design

MIT License, ₹0 asset/prompt cost.
"""

import os
import sys
import json
import re
import argparse
from typing import Dict, List, Any, Optional

CATALOG_BASE = r".\docs\motionvideo_catalog"
PROMPTS_DIR = os.path.join(CATALOG_BASE, "prompts")
VIDEOS_JSON = os.path.join(CATALOG_BASE, "data", "videos.json")
MASTER_INDEX_JSON = os.path.join(CATALOG_BASE, "master_index.json")

# Mandatory 8 Core Categories
ALLOWED_CATEGORIES = [
    "Product UI",
    "Kinetic typography",
    "Animated charts",
    "Explainers",
    "Audio-reactive",
    "Abstract loops",
    "Characters",
    "Particles"
]

# Mandatory 4 Renderers
ALLOWED_RENDERERS = [
    "HyperFrames",
    "Remotion",
    "SVG",
    "Three.js"
]

# Mandatory 3 Channel Targets
ALLOWED_CHANNELS = [
    "ZeroDay Lore",
    "List Loot",
    "Portfolio"
]

# NJ Studio 25 Production Style Packs
STYLE_PACKS = [
    "ObsidianGold",
    "WarmPaper",
    "VoxCreamSlate",
    "NoirCrimson",
    "ListLootArcade",
    "CyberHUDVoltage",
    "AppleKeynoteUI",
    "SwissBrutalist",
    "BlueprintTechnicalCAD",
    "Velvet3DCarouselStage",
    "MagnatesDocumentary3D",
    "BloombergNoir",
    "TactileDeskCollage",
    "ChalkboardExplainer",
    "ComicHalftonePop",
    "LuxuryMagazineSerif",
    "TitaniumCourtroom",
    "RetroCRTArchive",
    "NeumorphicSoftUI",
    "LiquidChrome",
    "DarkDossierTerminal",
    "SportsRadarHUD",
    "PaperAtlasMap",
    "LightEditorialCutout",
    "SplitScreenVS"
]


def classify_category(raw_cats: List[str], title: str, prompt: str) -> str:
    """Classifies prompt strictly into one of the 8 canonical categories."""
    text = (title + " " + prompt).lower()
    raw = [c.lower() for c in (raw_cats or [])]

    # Explicit category mappings
    if "kinetic-type" in raw or any(w in text for w in ["lyric video", "kinetic type", "typography", "kinetic text", "wordmark squeeze", "showreel type", "kinetic typography"]):
        return "Kinetic typography"
    if "charts" in raw or any(w in text for w in ["chart", "metric", "graph", "growth curve", "revenue", "stock ticker", "bar chart", "data points"]):
        return "Animated charts"
    if "music" in raw or any(w in text for w in ["music video", "audio-reactive", "synthesizer", "bpm", "web audio", "beat sync", "frequency spectrum", "piano performance"]):
        return "Audio-reactive"
    if "particles" in raw or any(w in text for w in ["particle", "galaxy", "nebula", "constellation", "dust", "fireflies", "fluid sim"]):
        return "Particles"
    if "characters" in raw or any(w in text for w in ["character", "illustration", "mascot", "crayon cat", "robot", "hand-drawn figure"]):
        return "Characters"
    if "diagrams" in raw or any(w in text for w in ["diagram", "explainer", "flowchart", "architecture", "infographic", "system flow", "step by step"]):
        return "Explainers"
    if "shapes" in raw or any(w in text for w in ["abstract loop", "geometric", "torus", "kaleidoscope", "morphing shapes", "tunnel", "seamless loop"]):
        return "Abstract loops"
    if "product-ui" in raw or "code" in raw or "phone" in raw or any(w in text for w in ["product ui", "dashboard", "bento", "dock", "macos", "ios", "app interface", "terminal", "browser window"]):
        return "Product UI"

    # Secondary heuristic fallback
    if any(w in text for w in ["text", "title", "headline", "words", "type"]):
        return "Kinetic typography"
    if any(w in text for w in ["data", "count", "number", "stats"]):
        return "Animated charts"
    if any(w in text for w in ["sound", "audio", "voice", "beat"]):
        return "Audio-reactive"
    if any(w in text for w in ["ui", "button", "card", "window", "tab", "screen"]):
        return "Product UI"
    if any(w in text for w in ["loop", "sphere", "circle", "square", "gradient"]):
        return "Abstract loops"
    
    return "Product UI"


def classify_renderer(stack: Optional[str], prompt: str) -> str:
    """Classifies rendering engine into HyperFrames, Remotion, SVG, or Three.js."""
    st = (stack or "").lower()
    pr = prompt.lower()

    if "three" in st or "webgl" in st or "three.js" in pr or "glsl" in pr or "shader" in pr or "raymarch" in pr:
        return "Three.js"
    if "remotion" in st or "remotion" in pr or "react video" in pr:
        return "Remotion"
    if "svg" in st or "stroke-dashoffset" in pr or "svg animation" in pr or "svg morph" in pr:
        return "SVG"
    return "HyperFrames"


def extract_motion_moves(title: str, prompt: str, category: str) -> List[str]:
    """Extracts prominent DP & motion design choreography moves."""
    text = (title + " " + prompt).lower()
    moves = []

    move_patterns = [
        ("macro zoom", ["macro", "zoom", "punch-in", "close-up", "extreme macro", "magnification"]),
        ("rack focus", ["rack focus", "depth of field", "dof", "bokeh", "aperture blur", "focal band"]),
        ("motivated camera drift", ["drift", "camera drift", "slow pan", "continuous move", "pan along"]),
        ("spring stagger", ["spring", "stagger", "bounce", "overshoot", "tactile pop", "closed-form spring"]),
        ("autonomous chip-typing", ["typing", "typewriter", "live typing", "caret", "streaming text", "chip-typing"]),
        ("FLIP liquid morph", ["morph", "liquid glass", "melt", "shape shift", "gooey"]),
        ("directional whip-pan", ["whip-pan", "whip pan", "fast pan", "slide", "swipe"]),
        ("frame-locked counter roll", ["counter", "ticker", "count up", "rolling number", "metric ticker"]),
        ("kinetic text stagger", ["wordmark", "letter by letter", "text reveal", "staggered text", "word-by-word"]),
        ("specular rim sweep", ["specular", "sheen", "light leak", "glint", "flare", "rim light"]),
        ("iris wipe", ["iris", "mask wipe", "aperture close", "hexagonal aperture"]),
        ("volume squash & stretch", ["squash", "stretch", "anticipation dip", "elastic impact"]),
        ("tilted macro DOF", ["tilted", "oblique", "pitch", "yaw", "foreshortening", "perspective(1300px)"]),
        ("dense evidence grid", ["evidence", "dense data", "plausible rows", "table", "status badge", "bento grid"]),
        ("audio-reactive pulse", ["audio-reactive", "beat sync", "drop", "pulse", "bpm quantized", "sound keys"]),
        ("path draw", ["stroke-dashoffset", "trim path", "draw line", "animated arrow", "circuit trace"]),
        ("optical shutter blur", ["shutter blur", "motion blur", "tmix", "subframe blur", "180 degree blur"])
    ]

    for name, keywords in move_patterns:
        if any(k in text for k in keywords):
            moves.append(name)

    # Ensure baseline pro moves are present
    if not moves:
        if category == "Product UI":
            moves = ["tilted macro DOF", "motivated camera drift", "autonomous chip-typing", "spring stagger"]
        elif category == "Kinetic typography":
            moves = ["kinetic text stagger", "spring stagger", "specular rim sweep"]
        elif category == "Animated charts":
            moves = ["frame-locked counter roll", "spring stagger", "path draw"]
        elif category == "Audio-reactive":
            moves = ["audio-reactive pulse", "motivated camera drift", "specular rim sweep"]
        else:
            moves = ["motivated camera drift", "spring stagger", "specular rim sweep"]

    return moves[:6]


def classify_best_channel(title: str, prompt: str, category: str) -> str:
    """Classifies best suited NJ Studio channel."""
    text = (title + " " + prompt).lower()

    # List Loot keywords: rankings, stats, countdowns, gaming, money
    list_loot_words = ["ranking", "count", "countdown", "top 5", "top 10", "records", "vs", "versus", "metacritic", "gta", "game", "speedrun", "copies", "revenue", "tier", "billion", "arcade"]
    if any(w in text for w in list_loot_words) or category == "Animated charts":
        return "List Loot"

    # ZeroDay Lore keywords: investigative, tech dossiers, leaks, surveillance, scandals, terminals, code
    lore_words = ["terminal", "hacker", "exploit", "surveillance", "palantir", "dossier", "leak", "investigation", "dark", "classified", "secret", "scandal", "defense", "cia", "sec", "breach", "code", "architecture"]
    if any(w in text for w in lore_words):
        return "ZeroDay Lore"

    # Default to Portfolio for high-end SaaS product films, showreels, UI
    if category in ["Product UI", "Abstract loops"]:
        return "Portfolio"

    return "Portfolio"


def suggest_style_pack(title: str, prompt: str, category: str, channel: str) -> str:
    """Matches prompt to one of NJ Studio's 25 Style Packs."""
    text = (title + " " + prompt).lower()

    if "terminal" in text or "hacker" in text or "dossier" in text:
        return "DarkDossierTerminal"
    if "blueprint" in text or "cad" in text or "technical" in text:
        return "BlueprintTechnicalCAD"
    if "apple" in text or "keynote" in text or "liquid glass" in text or "ios" in text:
        return "AppleKeynoteUI"
    if "arcade" in text or "neon" in text or "voltage" in text or "cyber" in text:
        return "CyberHUDVoltage"
    if "paper" in text or "print" in text or "crayon" in text or "editorial" in text:
        return "WarmPaper"
    if "swiss" in text or "brutalist" in text or "bold type" in text:
        return "SwissBrutalist"
    if "bloomberg" in text or "finance" in text or "stock" in text or "corporate" in text:
        return "BloombergNoir"
    if "gold" in text or "luxury" in text or "documentary" in text:
        return "MagnatesDocumentary3D"
    if "court" in text or "law" in text or "titanium" in text:
        return "TitaniumCourtroom"
    if "crt" in text or "retro" in text or "vhs" in text or "analog" in text:
        return "RetroCRTArchive"
    if "chalk" in text or "math" in text:
        return "ChalkboardExplainer"
    if "map" in text or "geopolitics" in text:
        return "PaperAtlasMap"
    if "vs" in text or "comparison" in text or "split" in text:
        return "SplitScreenVS"
    if "chrome" in text or "metallic" in text:
        return "LiquidChrome"

    # Channel defaults
    if channel == "ZeroDay Lore":
        return "ObsidianGold"
    if channel == "List Loot":
        return "ListLootArcade"
    return "AppleKeynoteUI"


def build_master_index() -> List[Dict[str, Any]]:
    """Builds and saves master_index.json from all prompt catalogs."""
    print(f"Reading videos from: {VIDEOS_JSON}")
    if not os.path.exists(VIDEOS_JSON):
        raise FileNotFoundError(f"Missing {VIDEOS_JSON}")

    with open(VIDEOS_JSON, "r", encoding="utf-8") as f:
        raw_videos = json.load(f)

    master_entries = []
    seen_ids = set()

    for item in raw_videos:
        slug = item.get("slug") or item.get("id") or ""
        if not slug or slug in seen_ids:
            continue
        seen_ids.add(slug)

        title = item.get("title") or "Untitled Motion Design"
        creator = item.get("creator") or "Unknown"
        model = item.get("model") or "Claude Opus 5.5"
        raw_cats = item.get("categories") or []
        stack = item.get("stack")
        prompt_text = item.get("prompt") or ""

        # Check if full prompt file exists on disk
        prompt_filename = f"{slug}.md"
        prompt_file_path = os.path.join(PROMPTS_DIR, prompt_filename)
        if not os.path.exists(prompt_file_path):
            prompt_file_path = ""

        # Classification
        category = classify_category(raw_cats, title, prompt_text)
        renderer = classify_renderer(stack, prompt_text)
        motion_moves = extract_motion_moves(title, prompt_text, category)
        best_channel = classify_best_channel(title, prompt_text, category)
        suggested_pack = suggest_style_pack(title, prompt_text, category, best_channel)

        entry = {
            "id": slug,
            "title": title,
            "creator": creator,
            "model": model,
            "category": category,
            "renderer": renderer,
            "motion_moves": motion_moves,
            "best_channel": best_channel,
            "suggested_style_pack": suggested_pack,
            "original_categories": raw_cats,
            "stack": stack,
            "width": item.get("width", 1080),
            "height": item.get("height", 1920),
            "posted": item.get("posted"),
            "post_url": item.get("post_url"),
            "motionvideo_url": item.get("motionvideo_url"),
            "video_url": item.get("video_url"),
            "poster_url": item.get("poster_url"),
            "prompt_file": prompt_filename if prompt_file_path else None,
            "prompt": prompt_text,
            "source_repo": item.get("source_repo", "awesome-opus-5-5-motion-design")
        }
        master_entries.append(entry)

    os.makedirs(os.path.dirname(MASTER_INDEX_JSON), exist_ok=True)
    with open(MASTER_INDEX_JSON, "w", encoding="utf-8") as f:
        json.dump(master_entries, f, indent=2)

    print(f"Successfully generated master index with {len(master_entries)} entries at:")
    print(f"  {MASTER_INDEX_JSON}")
    return master_entries


def load_master_index() -> List[Dict[str, Any]]:
    """Loads master_index.json, rebuilding if missing."""
    if not os.path.exists(MASTER_INDEX_JSON):
        return build_master_index()
    with open(MASTER_INDEX_JSON, "r", encoding="utf-8") as f:
        return json.load(f)


def print_stats(entries: List[Dict[str, Any]]):
    """Prints comprehensive stats by category, renderer, channel, and model."""
    from collections import Counter
    cat_counts = Counter(e["category"] for e in entries)
    ren_counts = Counter(e["renderer"] for e in entries)
    chn_counts = Counter(e["best_channel"] for e in entries)
    mod_counts = Counter(e["model"] for e in entries)

    print("\n" + "=" * 65)
    print(f"  🎬 MOTIONVIDEO MASTER CATALOG STATS ({len(entries)} Total Indexed Prompts)")
    print("=" * 65)
    print("\n📂 BY CATEGORY:")
    for cat in ALLOWED_CATEGORIES:
        cnt = cat_counts.get(cat, 0)
        pct = (cnt / len(entries)) * 100 if entries else 0
        print(f"  • {cat:<24} : {cnt:>4} prompts  ({pct:5.1f}%)")

    print("\n⚡ BY RENDERER:")
    for ren in ALLOWED_RENDERERS:
        cnt = ren_counts.get(ren, 0)
        pct = (cnt / len(entries)) * 100 if entries else 0
        print(f"  • {ren:<24} : {cnt:>4} prompts  ({pct:5.1f}%)")

    print("\n🎯 BY CHANNEL TARGET:")
    for chn in ALLOWED_CHANNELS:
        cnt = chn_counts.get(chn, 0)
        pct = (cnt / len(entries)) * 100 if entries else 0
        print(f"  • {chn:<24} : {cnt:>4} prompts  ({pct:5.1f}%)")

    print("\n🧠 BY MODEL:")
    for mod, cnt in mod_counts.most_common():
        pct = (cnt / len(entries)) * 100 if entries else 0
        print(f"  • {mod:<24} : {cnt:>4} prompts  ({pct:5.1f}%)")
    print("=" * 65 + "\n")


def search_catalog(
    entries: List[Dict[str, Any]],
    category: Optional[str] = None,
    query: Optional[str] = None,
    channel: Optional[str] = None,
    renderer: Optional[str] = None,
    style_pack: Optional[str] = None,
    prompt_id: Optional[str] = None,
    limit: int = 10
) -> List[Dict[str, Any]]:
    """Performs fast search across catalog entries."""
    results = entries

    if prompt_id:
        results = [e for e in results if e["id"].lower() == prompt_id.lower()]
        return results

    if category:
        cat_lower = category.lower()
        results = [e for e in results if cat_lower in e["category"].lower()]

    if channel:
        chn_lower = channel.lower()
        results = [e for e in results if chn_lower in e["best_channel"].lower()]

    if renderer:
        ren_lower = renderer.lower()
        results = [e for e in results if ren_lower in e["renderer"].lower()]

    if style_pack:
        sp_lower = style_pack.lower()
        results = [e for e in results if sp_lower in e["suggested_style_pack"].lower()]

    if query:
        q_tokens = query.lower().split()
        scored_results = []
        for e in results:
            text = f"{e['title']} {e['creator']} {' '.join(e['motion_moves'])} {e['prompt'][:1000]}".lower()
            score = sum(1 for t in q_tokens if t in text)
            if score > 0:
                scored_results.append((score, e))
        scored_results.sort(key=lambda x: x[0], reverse=True)
        results = [e for _, e in scored_results]

    return results[:limit]


def display_results(results: List[Dict[str, Any]], show_prompt: bool = False):
    """Pretty prints search results to console."""
    if not results:
        print("\n❌ No matching motion design prompts found.\n")
        return

    print(f"\n🔍 Found {len(results)} matching prompt blueprints:\n")
    for i, e in enumerate(results, 1):
        moves_str = ", ".join(e["motion_moves"][:4])
        print(f"[{i:02d}] 🎥 ID: {e['id']}")
        print(f"     Title:       {e['title']}")
        print(f"     Creator:     @{e['creator']} ({e['model']})")
        print(f"     Category:    {e['category']} | Renderer: {e['renderer']}")
        print(f"     Channel:     {e['best_channel']} | Style Pack: {e['suggested_style_pack']}")
        print(f"     Moves:       {moves_str}")
        print(f"     Watch URL:   {e.get('motionvideo_url', 'N/A')}")
        
        if show_prompt or len(results) == 1:
            print("     " + "-" * 55)
            prompt_preview = e['prompt'].strip()
            if not show_prompt and len(prompt_preview) > 600:
                prompt_preview = prompt_preview[:600] + "\n     [...truncated; pass --full to view full prompt...]"
            print("     Prompt Blueprint:")
            for line in prompt_preview.splitlines():
                print(f"       {line}")
        print()


def main():
    parser = argparse.ArgumentParser(description="NJ Studio MotionVideo Open-Source Catalog Search Engine")
    parser.add_argument("--category", "-c", type=str, help="Filter by category (e.g. 'Kinetic typography', 'Product UI', 'Animated charts')")
    parser.add_argument("--query", "-q", type=str, help="Search query keywords (e.g. 'showreel', 'keynote', 'piano', 'bento')")
    parser.add_argument("--channel", type=str, help="Filter by channel ('ZeroDay Lore', 'List Loot', 'Portfolio')")
    parser.add_argument("--renderer", "-r", type=str, help="Filter by renderer ('HyperFrames', 'Remotion', 'SVG', 'Three.js')")
    parser.add_argument("--style-pack", "-s", type=str, help="Filter by suggested style pack")
    parser.add_argument("--id", type=str, help="Retrieve specific prompt by ID")
    parser.add_argument("--limit", "-n", type=int, default=10, help="Max results to display (default: 10)")
    parser.add_argument("--full", action="store_true", help="Print full prompt text")
    parser.add_argument("--stats", action="store_true", help="Display catalog distribution stats")
    parser.add_argument("--rebuild", action="store_true", help="Rebuild master_index.json from disk")

    args = parser.parse_args()

    if args.rebuild:
        entries = build_master_index()
    else:
        entries = load_master_index()

    if args.stats or len(sys.argv) == 1:
        print_stats(entries)
        if len(sys.argv) == 1:
            print("Tip: Run with --help or --query 'keyword' or --category 'Kinetic typography' to search.\n")
            return

    results = search_catalog(
        entries,
        category=args.category,
        query=args.query,
        channel=args.channel,
        renderer=args.renderer,
        style_pack=args.style_pack,
        prompt_id=args.id,
        limit=args.limit
    )

    display_results(results, show_prompt=args.full)


if __name__ == "__main__":
    main()

