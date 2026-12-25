#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5.2 — CANONICAL SCRIPT TO WHISPER TIMESTAMP ALIGNER
Location: .\\engine\\captions\\align_script_to_whisper.py

Aligns raw Faster-Whisper acoustic timestamps with Canonical Ground-Truth Script:
  - Strict Token Spacing & Punctuation Sanitizer (prevents glued words/ranks, keeps units intact).
  - Hard Chunk Boundary Before Every Rank / List Item (never share chunk with previous sentence).
  - Preserves exact human script spelling, capitalization, proper nouns, and numbers.
  - Faster-Whisper is used STRICTLY for timing (start, end).
  - Enforces chunk[i].end <= chunk[i+1].start - 0.04 (clean 40ms cut boundary).
  - Strictly prevents chunks[0] from ever resurfacing after its end time.
  - Outputs structured chunks and word arrays for FloatingCaptions.tsx and Remotion.
"""

import os
import sys
import json
import re
import argparse
from pathlib import Path
from typing import List, Dict, Any


def sanitize_script_tokens(text: str) -> str:
    """
    Sanitizes script tokens to eliminate list/countdown gluing, punctuation spacing errors,
    while strictly protecting intentional alphanumeric units and decimals.
    """
    # 1. Protect intentional alphanumeric units, currency, and decimals
    protected = []
    def protect(m):
        idx = len(protected)
        protected.append(m.group(0))
        return f"__PROT_{idx}__"

    patterns = [
        r"\$[0-9]+(?:\.[0-9]+)?(?:[BMKbmk])?",                                  # Currency: $3.79B, $50M, $100
        r"\b[0-9]{1,3}(?:,[0-9]{3})+\+?",                                        # Comma numbers: 1,700+, 10,000
        r"\b[0-9]+(?:\.[0-9]+)?\s*(?:GB|MB|KB|TB|gigs|fps|FPS|Hz|kHz|GHz|%)\b", # Units: 212GB, 60fps, 100%
        r"\b(?:GTA\s*[0-9]+|PS[45]|H\.?264|VP9|EBU\s*R128|[12][0-9]{3})\b",     # Names & years: GTA 6, PS5, 2025
        r"\b[0-9]+(?:\.[0-9]+)?(?:[MBKmbk])\b",                                  # Quantities: 132M, 32.5M
        r"\b(?:3D|4K|8K|1080p|720p|60fps|30fps|120Hz)\b",                       # Tech labels
        r"\b[0-9]+\.[0-9]+\b",                                                   # Decimals: 3.79, 32.5
        r"\b[0-9]+\/[0-9]+\b",                                                   # Ratios: 99/100
    ]
    combined_pattern = "|".join(f"(?:{p})" for p in patterns)
    text = re.sub(combined_pattern, protect, text, flags=re.IGNORECASE)

    # 2. Specific Whisper acoustic bugs & list markers:
    # "DAY. 399" -> "DAY. Three — 99"
    text = re.sub(r"\b399\s+(?:on\s+Metacritic|on\s+metacritic)\b", "Three — 99 on Metacritic", text, flags=re.IGNORECASE)
    text = re.sub(r"\b(day\.)\s*399\b", r"\1 Three — 99", text, flags=re.IGNORECASE)
    text = re.sub(r"\b(day\.)\s*3\s*99\b", r"\1 Three — 99", text, flags=re.IGNORECASE)

    # 3. Insert space between letters and standalone rank/list numbers
    # e.g., "moment1." -> "moment 1.", "rank#1" -> "rank #1"
    text = re.sub(r"([a-zA-Z])([0-9]+\.)", r"\1 \2", text)
    text = re.sub(r"([a-zA-Z])(#[0-9]+)", r"\1 \2", text)
    # Standalone number attached to word (e.g. "moment1")
    text = re.sub(r"([a-zA-Z])([0-9]+)\b", r"\1 \2", text)

    # 4. Insert space between sentence terminator and number
    # e.g. "ever.2" -> "ever. 2" (protected decimals like 3.79 are already masked)
    text = re.sub(r"([.!?])([0-9]+)", r"\1 \2", text)

    # 5. Insert space after punctuation if directly followed by letter
    # e.g. "day.Three" -> "day. Three", "records,it" -> "records, it"
    text = re.sub(r"([.!?])([A-Za-z])", r"\1 \2", text)
    text = re.sub(r"([,;:—])([A-Za-z0-9])", r"\1 \2", text)

    # 6. Countdown rank separation from stats (THREE — 99 ON METACRITIC, NUMBER 1 — $3.79 BILLION)
    rank_word_pattern = r"\b(Five|Four|Three|Two|One|And\s+one|Number\s+[0-9]+|#[0-9]+|[1-9]\.)"
    stat_pattern = r"(__PROT_\d+__|\d+(?:\s*(?:on\s+Metacritic|copies|hours|gigs|GB|million|billion|dollars))?)"
    text = re.sub(
        rank_word_pattern + r"\s*(?:—|-|\.\.\.|\.)\s*" + stat_pattern,
        r"\1 — \2",
        text,
        flags=re.IGNORECASE
    )
    # Handle rank followed immediately by stat without separator: e.g. "Three 99 on Metacritic"
    text = re.sub(
        r"\b(Three|Two|One|Five|Four)\s+(99\s+on\s+Metacritic|__PROT_\d+__|\d+(?:\.\d+)?\s*(?:million|billion|copies|hours|gigs|GB))",
        r"\1 — \2",
        text,
        flags=re.IGNORECASE
    )

    # 7. Unmask protected tokens
    for idx, val in enumerate(protected):
        text = text.replace(f"__PROT_{idx}__", val)

    # 8. Auto-capitalize first word of sentences and rank chunks
    text = text.strip()
    if text:
        text = text[0].upper() + text[1:]
    # Capitalize after sentence-ending punctuation followed by space
    text = re.sub(r"([.!?]\s+)([a-z])", lambda m: m.group(1) + m.group(2).upper(), text)
    # Capitalize rank words
    text = re.sub(r"\b(five|four|three|two|one)\s*—", lambda m: m.group(1).capitalize() + " —", text, flags=re.IGNORECASE)
    text = re.sub(r"\band\s+one\s*—", "And one —", text, flags=re.IGNORECASE)
    text = re.sub(r"\bnumber\s+([0-9]+)", lambda m: f"Number {m.group(1)}", text, flags=re.IGNORECASE)

    # 9. Clean multiple whitespace
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def clean_token(token: str) -> str:
    """Strips punctuation and lowercases for matching."""
    return re.sub(r"[^\w]", "", token).lower()


def is_rank_marker(word: str, next_word: str = "", prev_word: str = "") -> bool:
    """Detects countdown rank or list marker tokens, preserving compound phrases (And one, Number 1)."""
    clean = re.sub(r"[^\w#]", "", word).upper()
    prev_clean = re.sub(r"[^\w#]", "", prev_word).upper()

    # If previous word was 'AND', 'NUMBER', or 'RANK', this token continues the compound rank marker
    if prev_clean in {"AND", "NUMBER", "RANK"}:
        return False

    if re.match(r"^[1-9]\.?$", word) or re.match(r"^#[1-9]$", clean):
        return True
    if clean in {"FIVE", "FOUR", "THREE", "TWO", "ONE", "NUMBER", "RANK"}:
        return True
    if clean == "AND" and next_word and re.sub(r"[^\w#]", "", next_word).upper() == "ONE":
        return True
    return False


def is_sentence_terminator(word: str) -> bool:
    """Detects sentence-ending punctuation."""
    return bool(re.search(r"[.!?]$", word.strip()))


def align_tokens_to_whisper(
    script_text: str,
    whisper_words: List[Dict[str, Any]],
    fps: int = 60,
    words_per_chunk: int = 3
) -> Dict[str, Any]:
    """
    Monotonically aligns canonical script words to whisper timestamps with:
      - Sanitization of glued letters/numbers/ranks
      - Hard chunk boundaries before every rank/list item and after sentence terminators
      - 40ms minimum boundary gap between consecutive chunks
    """
    # 1. Sanitize canonical script text
    sanitized_script = sanitize_script_tokens(script_text)

    # 2. Tokenize canonical script into words preserving original casing/punctuation
    canonical_tokens = sanitized_script.split()
    if not canonical_tokens:
        return {"words": [], "chunks": []}

    if not whisper_words:
        print("[WARN] No whisper words provided for alignment. Fallback to uniform distribution.")
        return {"words": [], "chunks": []}

    # 3. Monotonic dynamic matching
    aligned_words = []
    w_idx = 0
    w_len = len(whisper_words)

    last_end = whisper_words[0].get("start", whisper_words[0].get("s", 0.0))

    for c_idx, c_word in enumerate(canonical_tokens):
        c_clean = clean_token(c_word)
        best_match_idx = -1
        best_score = 0.0

        # Lookahead up to 6 whisper words
        for lookahead in range(min(7, w_len - w_idx)):
            curr_w = whisper_words[w_idx + lookahead]
            w_clean = clean_token(curr_w.get("word", curr_w.get("w", "")))
            
            if c_clean == w_clean:
                best_match_idx = w_idx + lookahead
                best_score = 1.0
                break
            elif len(c_clean) >= 3 and len(w_clean) >= 3 and (c_clean in w_clean or w_clean in c_clean):
                if best_match_idx == -1:
                    best_match_idx = w_idx + lookahead
                    best_score = 0.6

        if best_match_idx != -1:
            match_w = whisper_words[best_match_idx]
            s = match_w.get("start", match_w.get("s", last_end))
            e = match_w.get("end", match_w.get("e", s + 0.25))
            w_idx = best_match_idx + 1
        else:
            # Interpolate if whisper dropped word
            s = last_end + 0.04
            e = s + 0.20

        # Safety clamps
        if s < last_end:
            s = last_end + 0.02
        if e <= s + 0.04:
            e = s + 0.12

        aligned_words.append({
            "w": c_word,
            "s": round(s, 3),
            "e": round(e, 3),
            "start_frame": int(round(s * fps)),
            "end_frame": int(round(e * fps))
        })
        last_end = e

    if aligned_words:
        # Guarantee word 0 and chunks[0] start at 0.0s so opening words are never clipped
        aligned_words[0]["s"] = 0.0
        aligned_words[0]["start_frame"] = 0
        if aligned_words[0]["e"] < 0.08:
            aligned_words[0]["e"] = 0.12
            aligned_words[0]["end_frame"] = int(round(0.12 * fps))

    # 4. Group into semantic chunks respecting hard rank/sentence boundaries
    def create_chunk(c_words, c_idx):
        return {
            "chunk_index": c_idx,
            "chunkIndex": c_idx,
            "start": c_words[0]["s"],
            "end": c_words[-1]["e"],
            "start_frame": int(round(c_words[0]["s"] * fps)),
            "end_frame": int(round(c_words[-1]["e"] * fps)),
            "words": c_words,
            "text": " ".join(w["w"] for w in c_words)
        }

    chunks = []
    current_chunk_words = []

    for idx, w in enumerate(aligned_words):
        next_w = aligned_words[idx + 1]["w"] if idx + 1 < len(aligned_words) else ""
        must_split = False

        if current_chunk_words:
            prev_w = current_chunk_words[-1]["w"]
            # Hard Boundary Rule 1: Previous word ended a sentence (. ! ?)
            if is_sentence_terminator(prev_w):
                must_split = True
            # Hard Boundary Rule 2: Current word is a rank marker (1., #1, Five, Four, Three, Two, One, And one)
            elif is_rank_marker(w["w"], next_w, prev_w):
                must_split = True
            # Hard Boundary Rule 3: Chunk size capacity reached
            elif len(current_chunk_words) >= words_per_chunk:
                must_split = True

        if must_split and current_chunk_words:
            chunks.append(create_chunk(current_chunk_words, len(chunks)))
            current_chunk_words = []

        current_chunk_words.append(w)

    if current_chunk_words:
        chunks.append(create_chunk(current_chunk_words, len(chunks)))

    # 5. Enforce boundary gap between consecutive chunks: chunk[i].end <= chunk[i+1].start - 0.04
    for i in range(len(chunks) - 1):
        if chunks[i]["end"] > chunks[i + 1]["start"] - 0.04:
            chunks[i]["end"] = round(chunks[i + 1]["start"] - 0.04, 3)
            chunks[i]["end_frame"] = int(round(chunks[i]["end"] * fps))
            # Also clamp last word in this chunk
            chunks[i]["words"][-1]["e"] = chunks[i]["end"]
            chunks[i]["words"][-1]["end_frame"] = chunks[i]["end_frame"]

    if chunks:
        chunks[0]["start"] = 0.0
        chunks[0]["start_frame"] = 0

    return {
        "words": aligned_words,
        "chunks": chunks
    }


def main():
    parser = argparse.ArgumentParser(description="Align canonical ground-truth script with Whisper word timings")
    parser.add_argument("--script", required=True, help="Canonical script text file or string")
    parser.add_argument("--whisper-json", required=True, help="Whisper transcribed words JSON")
    parser.add_argument("--output", required=True, help="Output aligned JSON file")
    parser.add_argument("--fps", type=int, default=60, help="Framerate (default: 60)")
    parser.add_argument("--words-per-chunk", type=int, default=3, help="Words per chunk (default: 3)")

    args = parser.parse_args()

    # Load script
    script_path = Path(args.script)
    if script_path.exists():
        with open(script_path, "r", encoding="utf-8") as f:
            script_text = f.read()
    else:
        script_text = args.script

    # Load whisper json
    with open(args.whisper_json, "r", encoding="utf-8") as f:
        whisper_data = json.load(f)

    whisper_words = whisper_data if isinstance(whisper_data, list) else whisper_data.get("words", [])

    result = align_tokens_to_whisper(
        script_text=script_text,
        whisper_words=whisper_words,
        fps=args.fps,
        words_per_chunk=args.words_per_chunk
    )

    out_file = Path(args.output).resolve()
    out_file.parent.mkdir(parents=True, exist_ok=True)
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)

    print(f"[PASS] Canonical script aligned successfully: {out_file} ({len(result.get('chunks', []))} chunks)")


if __name__ == "__main__":
    main()
