#!/usr/bin/env python3
"""
Generate Cue Sheet CLI - NJ Studio OS v13.3
Creates frame-accurate cue sheets from Whisper timings and beat markers.
"""
import argparse
import json
import sys
from pathlib import Path
from typing import List, Dict, Any, Optional


def load_words(path: Path) -> List[Dict[str, Any]]:
    """Load Whisper words.json format."""
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, dict) and "words" in data:
        return data["words"]
    if isinstance(data, list):
        return data
    return []


def load_beats(path: Path) -> List[Dict[str, Any]]:
    """Load beat markers JSON."""
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, dict) and "beats" in data:
        return data["beats"]
    if isinstance(data, list):
        return data
    return []


def time_to_frame(t: float, fps: int) -> int:
    return int(round(t * fps))


def frame_to_time(f: int, fps: int) -> float:
    return f / fps


def generate_sfx_cues_for_beat(beat: Dict[str, Any], words: List[Dict[str, Any]], fps: int) -> List[Dict[str, Any]]:
    """Generate SFX cues for a beat based on word emphasis."""
    cues = []
    beat_start = beat["startFrame"]
    beat_end = beat["endFrame"]

    beat_words = [w for w in words if beat_start <= time_to_frame(w["start"], fps) < beat_end]

    for i, word in enumerate(beat_words):
        if i == 0:
            cues.append({
                "type": "whoosh_in",
                "frame": max(beat_start, time_to_frame(word["start"], fps) - 2),
                "stem": "whoosh_rising",
                "gainDb": -6
            })
        if "?" in word["word"] or "!" in word["word"]:
            cues.append({
                "type": "impact",
                "frame": time_to_frame(word["end"], fps),
                "stem": "impact_hard",
                "gainDb": -4
            })
        if word["word"].lower() in ["now", "stop", "wait", "look", "listen"]:
            cues.append({
                "type": "stinger",
                "frame": time_to_frame(word["start"], fps),
                "stem": "stinger_sharp",
                "gainDb": -8
            })

    cues.append({
        "type": "transition",
        "frame": beat_end - 1,
        "stem": "transition_snap",
        "gainDb": -10
    })

    return cues


def generate_music_duck_schedule(beats: List[Dict[str, Any]], words: List[Dict[str, Any]], fps: int) -> List[Dict[str, Any]]:
    """Generate music ducking schedule aligned to speech."""
    schedule = []
    for beat in beats:
        beat_words = [w for w in words if beat["startFrame"] <= time_to_frame(w["start"], fps) < beat["endFrame"]]
        if not beat_words:
            continue

        speech_start = min(time_to_frame(w["start"], fps) for w in beat_words)
        speech_end = max(time_to_frame(w["end"], fps) for w in beat_words)

        schedule.append({
            "type": "duck",
            "startFrame": max(0, speech_start - 2),
            "endFrame": speech_end + 2,
            "duckDb": -14,
            "rampFrames": 3
        })

    return schedule


def generate_cue_sheet(words_path: Path, beats_path: Optional[Path], fps: int, duration_frames: int,
                       template: str) -> Dict[str, Any]:
    words = load_words(words_path)

    if beats_path:
        beats = load_beats(beats_path)
    else:
        beats = []
        if template == "talking_head":
            beat_duration = duration_frames // 4
            for i in range(4):
                beats.append({
                    "beat": i + 1,
                    "startFrame": i * beat_duration,
                    "endFrame": (i + 1) * beat_duration,
                    "label": ["Hook", "Body A", "Body B", "CTA"][i]
                })
        elif template == "list_loot":
            beat_duration = duration_frames // 5
            for i in range(5):
                beats.append({
                    "beat": i + 1,
                    "startFrame": i * beat_duration,
                    "endFrame": (i + 1) * beat_duration,
                    "label": [f"Item {5-i}"] + [f"Item {4-i}", f"Item {3-i}", f"Item {2-i}", "#1"][i] if i < 4 else ["#1"]
                })
        else:
            beat_duration = duration_frames // 3
            for i in range(3):
                beats.append({
                    "beat": i + 1,
                    "startFrame": i * beat_duration,
                    "endFrame": (i + 1) * beat_duration,
                    "label": f"Section {i+1}"
                })

    for beat in beats:
        beat["sfxCues"] = generate_sfx_cues_for_beat(beat, words, fps)
        beat["duckPoints"] = [d for d in generate_music_duck_schedule([beat], words, fps)]

    all_sfx = []
    for beat in beats:
        for cue in beat["sfxCues"]:
            cue_copy = cue.copy()
            cue_copy["beat"] = beat["beat"]
            all_sfx.append(cue_copy)

    music_duck = generate_music_duck_schedule(beats, words, fps)

    return {
        "fps": fps,
        "durationFrames": duration_frames,
        "beats": beats,
        "sfxManifest": all_sfx,
        "musicDuckSchedule": music_duck
    }


def main():
    parser = argparse.ArgumentParser(
        description="Generate Cue Sheet - NJ Studio OS v13.3",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python -m engine.skills.generate_cue_sheet.cli --words words.json --beats beats.json --fps 60 --output cues.json
  python -m engine.skills.generate_cue_sheet.cli --words words.json --duration 600 --fps 60 --template talking_head
        """
    )
    parser.add_argument("--words", "-w", required=True, help="Whisper words.json file")
    parser.add_argument("--beats", "-b", help="Beat markers JSON file (optional)")
    parser.add_argument("--fps", type=int, default=60, help="Frame rate (default: 60)")
    parser.add_argument("--duration", "-d", type=int, help="Total duration in frames (required if no --beats)")
    parser.add_argument("--template", choices=["talking_head", "list_loot", "generic"], default="generic",
                        help="Beat template if no --beats provided")
    parser.add_argument("--output", "-o", required=True, help="Output cue sheet JSON")

    args = parser.parse_args()

    words_path = Path(args.words)
    if not words_path.exists():
        print(f"Error: Words file not found: {words_path}", file=sys.stderr)
        sys.exit(2)

    beats_path = Path(args.beats) if args.beats else None
    if beats_path and not beats_path.exists():
        print(f"Error: Beats file not found: {beats_path}", file=sys.stderr)
        sys.exit(2)

    if not beats_path and not args.duration:
        print("Error: Either --beats or --duration must be provided", file=sys.stderr)
        sys.exit(2)

    duration_frames = args.duration or load_beats(beats_path)[-1]["endFrame"]

    cue_sheet = generate_cue_sheet(words_path, beats_path, args.fps, duration_frames, args.template)

    output_path = Path(args.output)
    output_path.write_text(json.dumps(cue_sheet, indent=2), encoding="utf-8")
    print(f"Cue sheet written to {output_path}")
    print(f"  Beats: {len(cue_sheet['beats'])}")
    print(f"  SFX cues: {len(cue_sheet['sfxManifest'])}")
    print(f"  Duck points: {len(cue_sheet['musicDuckSchedule'])}")


if __name__ == "__main__":
    main()