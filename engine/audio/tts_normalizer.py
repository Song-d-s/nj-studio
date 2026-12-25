#!/usr/bin/env python3
"""
NJ STUDIO OS v6.5.2 — SMART TTS TEXT PREPROCESSOR & NORMALIZER
Location: .\\engine\\audio\\tts_normalizer.py

Normalizes natural text before feeding into Kokoro ONNX or edge-tts:
  - Currency normalization: $3.79B -> "3.79 billion dollars", $120M -> "120 million dollars"
  - Data / Metric units: 212GB -> "212 gigabytes", 132M -> "132 million"
  - Countdown rank pauses: "Three — 99 on Metacritic" -> "Three... 99 on Metacritic"
  - Poll / Call to Action letters: "Comment A or B" -> "Comment, letter A, or letter B,"
  - Sentence chunking for Kokoro: splits long paragraphs into natural sentences < 450 chars.
"""

import re
from typing import List


# Zero Em-Dash / En-Dash Law (NJ Studio OS v7.1)
# \u2014 (em-dash —) and \u2013 (en-dash –) are banned in ALL TTS input, hero_text, and captions.
# They cause inconsistent TTS pausing, caption glue bugs, and foreign-character render artifacts.
EM_DASH_CHARS = "\u2014\u2013"
_EM_DASH_REGEX = re.compile(r"[\u2014\u2013]")


def strip_em_dashes(text: str) -> str:
    """Replace em-dashes and en-dashes with a comma+space for natural TTS phrasing."""
    # Em-dash surrounded by spaces: ' — ' -> ', '
    text = re.sub(r"\s*[\u2014\u2013]\s*", ", ", text)
    return text


# A6: AI-Slop Phrase Regex Guard (NJ Studio OS v7.1)
AI_SLOP_PATTERNS = [
    r"\bin\s+this\s+video\b",
    r"\bdid\s+you\s+know\b",
    r"\blet['’]?s\s+(?:dive\s+in|explore|take\s+a\s+look)\b",
    r"\bit['’]?s\s+worth\s+noting\b",
    r"\bin\s+conclusion\b",
    r"\bwithout\s+further\s+ado\b",
    r"\bwelcome\s+back\s+to\s+(?:the|my)\s+channel\b",
    r"\bbuckle\s+up\b",
    r"\bhere['’]?s\s+the\s+kicker\b",
]
_AI_SLOP_REGEX = re.compile("|".join(AI_SLOP_PATTERNS), flags=re.IGNORECASE)


def detect_slop_phrases(text: str) -> List[str]:
    """Returns matched AI-slop filler phrases AND em/en-dash violations found in script text."""
    if not text:
        return []
    hits = [m.group(0) for m in _AI_SLOP_REGEX.finditer(text)]
    # Flag em-dash / en-dash as slop violations
    dash_hits = [m.group(0) for m in _EM_DASH_REGEX.finditer(text)]
    if dash_hits:
        hits.extend([f"EM_DASH_VIOLATION: '{d}' (\\u{ord(d):04X})" for d in dash_hits])
    return hits


def assert_no_slop_phrases(text: str) -> None:
    """Raises ValueError if banned AI-slop phrasing is detected in TTS input."""
    hits = detect_slop_phrases(text)
    if hits:
        raise ValueError(f"[A6 AI-Slop Guard] Banned filler phrase(s) detected: {hits}")


def normalize_currency(text: str) -> str:
    """Expands currency notations into spoken english."""
    # $3.79B or $3.79 Billion -> 3.79 billion dollars
    text = re.sub(r"\$([0-9]+(?:\.[0-9]+)?)\s*B(?:illion)?\b", r"\1 billion dollars", text, flags=re.IGNORECASE)
    # $32.5M or $32.5 Million -> 32.5 million dollars
    text = re.sub(r"\$([0-9]+(?:\.[0-9]+)?)\s*M(?:illion)?\b", r"\1 million dollars", text, flags=re.IGNORECASE)
    # $50K -> 50 thousand dollars
    text = re.sub(r"\$([0-9]+(?:\.[0-9]+)?)\s*K\b", r"\1 thousand dollars", text, flags=re.IGNORECASE)
    # $500 -> 500 dollars
    text = re.sub(r"\$([0-9]+(?:\.[0-9]+)?)\b", r"\1 dollars", text)
    return text


def normalize_units_and_quantities(text: str) -> str:
    """Expands data storage and raw millions/billions."""
    # 212GB -> 212 gigabytes
    text = re.sub(r"\b([0-9]+(?:\.[0-9]+)?)\s*GB\b", r"\1 gigabytes", text, flags=re.IGNORECASE)
    # 10TB -> 10 terabytes
    text = re.sub(r"\b([0-9]+(?:\.[0-9]+)?)\s*TB\b", r"\1 terabytes", text, flags=re.IGNORECASE)
    # 500MB -> 500 megabytes
    text = re.sub(r"\b([0-9]+(?:\.[0-9]+)?)\s*MB\b", r"\1 megabytes", text, flags=re.IGNORECASE)
    # 132M hours -> 132 million hours
    text = re.sub(r"\b([0-9]+(?:\.[0-9]+)?)\s*M\s+(hours|copies|views|users|downloads|dollars|people)\b", r"\1 million \2", text, flags=re.IGNORECASE)
    # 132M alone -> 132 million
    text = re.sub(r"\b([0-9]+(?:\.[0-9]+)?)\s*M\b", r"\1 million", text)
    return text


def normalize_countdown_ranks(text: str) -> str:
    """
    Inserts dramatic breath ellipses after countdown numbers:
    'Five — just downloading it' -> 'Five... just downloading it'
    'Three — 99 on Metacritic' -> 'Three... 99 on Metacritic'
    """
    rank_words = r"(?:And\s+one|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Rank\s*#?[0-9]+)"
    pattern = rf"\b({rank_words})\s*(?:[—–-]|:\s*)\s*"
    text = re.sub(pattern, r"\1... ", text, flags=re.IGNORECASE)
    return text


def normalize_cta_polls(text: str) -> str:
    """
    Prevents TTS from mispronouncing isolated letters like 'A' as article 'uh':
    'Comment A or B' -> 'Comment, letter A, or letter B,'
    """
    # Comment 'A' for ... or 'B' for ...
    text = re.sub(
        r"\bComment\s+['\"]?([A-Za-z])['\"]?\s+for\s+([^,.]+?)\s*(?:or|\.\.\.)\s*['\"]?([A-Za-z])['\"]?\s+for\b",
        r"Comment, letter \1, for \2, or letter \3, for",
        text,
        flags=re.IGNORECASE
    )
    # or 'B' for ...
    text = re.sub(r"\bor\s+['\"]?([A-Za-z])['\"]?\s+for\b", r"or letter \1, for", text, flags=re.IGNORECASE)
    # Comment 'A' or 'B'
    text = re.sub(
        r"\bComment\s+['\"]?([A-Za-z])['\"]?\s+or\s+['\"]?([A-Za-z])['\"]?(?=[.,!?\s]|$)",
        r"Comment, letter \1, or letter \2,",
        text,
        flags=re.IGNORECASE
    )
    # Isolated "letter A" / "letter B" protection
    text = re.sub(r"\bComment\s+['\"]?A['\"]?(?=[.,!?\s]|$)", "Comment, letter A,", text)
    text = re.sub(r"\bComment\s+['\"]?B['\"]?(?=[.,!?\s]|$)", "Comment, letter B,", text)
    return text


# TTS-only acronym pronunciation map (keeps uppercase intact in captions)
ACRONYM_PRONUNCIATION_MAP = {
    # Natural-word acronyms
    "ICE": "Ice",
    "SEVIS": "Seh-vis",
    "SAM.gov": "Sam dot gov",
    "NASA": "Nah-sah",
    "NATO": "Nay-toe",
    "DARPA": "Dar-pah",
    "RAG": "Rag",
    "ImmigrationOS": "Immigration O S",
    # True initialisms spaced cleanly for Kokoro
    "FBI": "F B I",
    "CIA": "C I A",
    "ICM": "I C M",
    "DHS": "D H S",
    "USG": "U S G",
}


def normalize_acronyms_for_tts(text: str) -> str:
    """Replaces acronyms with natural phonetic spellings or spaced initialisms for TTS-only output."""
    if not text:
        return ""
    for src, spoken in ACRONYM_PRONUNCIATION_MAP.items():
        pattern = rf"(?<![A-Za-z0-9]){re.escape(src)}(?![A-Za-z0-9])"
        text = re.sub(pattern, spoken, text)
    return text


def normalize_micro_pauses(text: str) -> str:
    """Normalizes punctuation for conversational micro-pauses in Kokoro TTS."""
    if not text:
        return ""
    text = re.sub(r"\s*;\s*", ", ", text)
    text = re.sub(r"\s*:\s*", "... ", text)
    text = re.sub(r"\.{4,}", "...", text)
    return text


def get_sentence_cadence(sentence: str, is_punchline: bool = False) -> dict:
    """
    Returns natural Kokoro cadence parameters:
      - speed: 0.96x on punchlines/reveals, 1.04x on setup lines
      - pause_s: 0.18s-0.28s natural pauses on sentence-ending punctuation
    """
    s = (sentence or "").strip()
    speed = 0.96 if is_punchline else 1.04
    if s.endswith("?") or s.endswith("!"):
        pause_s = 0.26
    elif s.endswith("."):
        pause_s = 0.22
    else:
        pause_s = 0.18
    return {"speed": speed, "pause_s": pause_s}


def normalize_for_tts(text: str, allow_slop: bool = False) -> str:
    """Master normalization pipeline before Kokoro synthesis."""
    if not text:
        return ""
    # Strip em/en-dashes FIRST so slop-check and downstream normalizers see clean text
    text = strip_em_dashes(text)
    if not allow_slop:
        assert_no_slop_phrases(text)
    text = normalize_acronyms_for_tts(text)
    text = normalize_currency(text)
    text = normalize_units_and_quantities(text)
    text = normalize_countdown_ranks(text)
    text = normalize_cta_polls(text)
    text = normalize_micro_pauses(text)
    # Clean up double spaces or awkward punctuation
    text = re.sub(r"\s+", " ", text).strip()
    return text


def chunk_text_for_tts(text: str, max_chars: int = 420) -> List[str]:
    """
    Splits long scripts into sentence chunks strictly under max_chars.
    Kokoro ONNX degrades or truncates when fed >500 characters in one pass.
    """
    normalized = normalize_for_tts(text)
    if len(normalized) <= max_chars:
        return [normalized]

    # Split on sentence terminals
    sentences = re.split(r"(?<=[.!?])\s+", normalized)
    chunks = []
    current_chunk = []
    current_len = 0

    for s in sentences:
        s = s.strip()
        if not s:
            continue
        if current_len + len(s) + 1 <= max_chars:
            current_chunk.append(s)
            current_len += len(s) + 1
        else:
            if current_chunk:
                chunks.append(" ".join(current_chunk))
            current_chunk = [s]
            current_len = len(s)

    if current_chunk:
        chunks.append(" ".join(current_chunk))

    return chunks


if __name__ == "__main__":
    test_cases = [
        "And one — $3.79B in 24 hours. More than any movie ever made.",
        "Five — just downloading it broke the internet. 212GB, smashing records.",
        "Four — fans watched 132M hours of it on launch day.",
        "Three — 99 on Metacritic. Tied for the highest score ever.",
        "Comment 'A' for yes, all the time, or 'B' for never noticed.",
        "Comment A or B below."
    ]
    print("=== TTS Normalizer Self-Test ===")
    for tc in test_cases:
        norm = normalize_for_tts(tc)
        print(f"Original:   {tc}")
        print(f"Normalized: {norm}\n")
