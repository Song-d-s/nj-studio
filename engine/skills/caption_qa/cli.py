#!/usr/bin/env python3
"""
Caption QA CLI - NJ Studio OS v13.3
Validates caption files for compliance with NJ Studio standards.
"""
import argparse
import json
import re
import sys
from pathlib import Path
from typing import List, Dict, Any, Tuple, Optional


EM_DASH = "\u2014"
EN_DASH = "\u2013"
FORBIDDEN_DASHES = [EM_DASH, EN_DASH]


RANK_PATTERNS = [
    r"^\s*\d+\.",          # "5."
    r"^\s*#\d+",           # "#5"
    r"^\s*Number\s+\d+",   # "Number 5"
    r"^\s*(Five|Four|Three|Two|One)\s*[—\-]",  # "Five —"
    r"^\s*And\s+one\s*[—\-]",  # "And one —"
]
RANK_REGEX = re.compile("|".join(f"({p})" for p in RANK_PATTERNS), re.IGNORECASE)

GLUED_TOKEN_PATTERNS = [
    r"[a-zA-Z]\d+\.",      # "moment1."
    r"[a-zA-Z][.!?]\d+",   # "ever.2"
    r"[.!?,][A-Za-z]",     # ".Then"
]


def parse_srt(content: str) -> List[Dict[str, Any]]:
    """Parse SRT content into list of {index, start, end, text}."""
    blocks = content.strip().split("\n\n")
    result = []
    for block in blocks:
        lines = block.strip().split("\n")
        if len(lines) < 3:
            continue
        try:
            idx = int(lines[0].strip())
            timecode = lines[1].strip()
            text = "\n".join(lines[2:]).strip()
            start_str, end_str = timecode.split("-->")
            start = parse_timecode(start_str.strip())
            end = parse_timecode(end_str.strip())
            result.append({"index": idx, "start": start, "end": end, "text": text})
        except Exception:
            continue
    return result


def parse_timecode(tc: str) -> float:
    """Parse HH:MM:SS,mmm or HH:MM:SS.mmm to seconds."""
    tc = tc.replace(",", ".")
    parts = tc.split(":")
    h = int(parts[0])
    m = int(parts[1])
    s = float(parts[2])
    return h * 3600 + m * 60 + s


def parse_vtt(content: str) -> List[Dict[str, Any]]:
    """Parse WebVTT content."""
    lines = content.strip().split("\n")
    result = []
    i = 0
    idx = 0
    while i < len(lines):
        line = lines[i].strip()
        if "-->" in line:
            idx += 1
            timecode = line
            text_lines = []
            i += 1
            while i < len(lines) and lines[i].strip():
                text_lines.append(lines[i].strip())
                i += 1
            start_str, end_str = timecode.split("-->")
            start = parse_timecode(start_str.strip())
            end = parse_timecode(end_str.strip())
            result.append({"index": idx, "start": start, "end": end, "text": "\n".join(text_lines)})
        i += 1
    return result


def parse_json(content: str) -> List[Dict[str, Any]]:
    """Parse JSON caption format: [{start, end, text}, ...]"""
    data = json.loads(content)
    result = []
    for i, item in enumerate(data):
        result.append({
            "index": i + 1,
            "start": float(item["start"]),
            "end": float(item["end"]),
            "text": str(item["text"])
        })
    return result


def check_em_en_dashes(text: str) -> List[str]:
    """Check for forbidden em/en dashes."""
    errors = []
    for dash in FORBIDDEN_DASHES:
        if dash in text:
            errors.append(f"Forbidden dash found: '{dash}' (U+{ord(dash):04X})")
    return errors


def check_glued_tokens(text: str) -> List[str]:
    """Check for glued tokens (no space between word and punctuation/number)."""
    errors = []
    for pattern in GLUED_TOKEN_PATTERNS:
        matches = list(re.finditer(pattern, text))
        for m in matches:
            errors.append(f"Glued token: '{m.group()}' at position {m.start()}")
    return errors


def check_rank_boundaries(chunks: List[Dict[str, Any]]) -> List[str]:
    """Check that rank items start new chunks (hard boundary)."""
    errors = []
    for i, chunk in enumerate(chunks):
        text = chunk["text"].strip()
        if RANK_REGEX.search(text):
            if i > 0:
                prev_end = chunks[i - 1]["end"]
                curr_start = chunk["start"]
                if curr_start < prev_end - 0.001:
                    errors.append(f"Rank item at chunk {chunk['index']} overlaps previous chunk (no hard boundary)")
    return errors


def check_monotonic_timing(chunks: List[Dict[str, Any]]) -> List[str]:
    """Check that chunk times are monotonically increasing."""
    errors = []
    for i in range(1, len(chunks)):
        if chunks[i]["start"] < chunks[i - 1]["start"] - 0.001:
            errors.append(f"Chunk {chunks[i]['index']} starts before previous chunk ends")
        if chunks[i]["end"] < chunks[i]["start"] - 0.001:
            errors.append(f"Chunk {chunks[i]['index']} end < start")
    return errors


def check_chunk_gaps(chunks: List[Dict[str, Any]]) -> List[str]:
    """Check that chunk[i].end <= chunk[i+1].start - 0.04."""
    errors = []
    for i in range(len(chunks) - 1):
        gap = chunks[i + 1]["start"] - chunks[i]["end"]
        if gap < 0.04 - 0.001:
            errors.append(f"Insufficient gap between chunk {chunks[i]['index']} and {chunks[i+1]['index']}: {gap:.3f}s (min 0.04s)")
    return errors


def check_no_chunks_zero_fallback(chunks: List[Dict[str, Any]]) -> List[str]:
    """Verify no logic falls back to chunks[0] when currentTime outside all chunks.
    This is a static check - we flag if first chunk starts > 0.5s (suggesting missing early content)."""
    errors = []
    if chunks and chunks[0]["start"] > 0.5:
        errors.append(f"First chunk starts at {chunks[0]['start']:.2f}s - possible missing early caption content")
    return errors


def validate_chunks(chunks: List[Dict[str, Any]]) -> Tuple[List[str], List[str]]:
    """Run all validation checks. Returns (errors, warnings)."""
    errors = []
    warnings = []

    all_text = " ".join(c["text"] for c in chunks)

    errors.extend(check_em_en_dashes(all_text))
    errors.extend(check_glued_tokens(all_text))
    errors.extend(check_rank_boundaries(chunks))
    errors.extend(check_monotonic_timing(chunks))
    errors.extend(check_chunk_gaps(chunks))
    warnings.extend(check_no_chunks_zero_fallback(chunks))

    return errors, warnings


def main():
    parser = argparse.ArgumentParser(
        description="Caption QA - NJ Studio OS v13.3",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python -m engine.skills.caption_qa.cli --input captions.srt
  python -m engine.skills.caption_qa.cli --input captions.json --format json --output report.json
  python -m engine.skills.caption_qa.cli --input captions.vtt --strict
        """
    )
    parser.add_argument("--input", "-i", required=True, help="Input caption file (SRT, VTT, JSON)")
    parser.add_argument("--format", "-f", choices=["text", "json"], default="text", help="Output format")
    parser.add_argument("--output", "-o", help="Output file (default: stdout)")
    parser.add_argument("--strict", action="store_true", help="Treat warnings as errors")
    args = parser.parse_args()

    input_path = Path(args.input)
    if not input_path.exists():
        print(f"Error: File not found: {input_path}", file=sys.stderr)
        sys.exit(2)

    content = input_path.read_text(encoding="utf-8")

    if input_path.suffix.lower() == ".srt":
        chunks = parse_srt(content)
    elif input_path.suffix.lower() == ".vtt":
        chunks = parse_vtt(content)
    elif input_path.suffix.lower() == ".json":
        chunks = parse_json(content)
    else:
        print(f"Error: Unsupported format: {input_path.suffix}", file=sys.stderr)
        sys.exit(2)

    if not chunks:
        print("Error: No valid caption chunks found", file=sys.stderr)
        sys.exit(2)

    errors, warnings = validate_chunks(chunks)

    if args.strict:
        errors.extend(warnings)
        warnings = []

    result = {
        "file": str(input_path),
        "chunks": len(chunks),
        "errors": errors,
        "warnings": warnings,
        "passed": len(errors) == 0
    }

    output = json.dumps(result, indent=2) if args.format == "json" else (
        f"Caption QA Report: {input_path}\n"
        f"Chunks: {len(chunks)}\n"
        f"Errors: {len(errors)}\n"
        f"Warnings: {len(warnings)}\n"
        f"Status: {'PASS' if len(errors) == 0 else 'FAIL'}\n"
        + ("\n".join(f"  ERROR: {e}" for e in errors) if errors else "")
        + ("\n".join(f"  WARN:  {w}" for w in warnings) if warnings else "")
    )

    if args.output:
        Path(args.output).write_text(output, encoding="utf-8")
    else:
        print(output)

    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()