#!/usr/bin/env python3
"""
Loudness Normalize CLI - NJ Studio OS v13.3
Two-pass EBU R128 normalization with multi-bus mixing.
"""
import argparse
import subprocess
import sys
from pathlib import Path
from typing import List, Optional


def run_ffmpeg(args: List[str]) -> subprocess.CompletedProcess:
    cmd = ["ffmpeg", "-v", "error", "-y"] + args
    return subprocess.run(cmd, capture_output=True, text=True, timeout=180)


def measure_loudness(input_path: Path) -> dict:
    """First pass: measure loudness."""
    result = run_ffmpeg([
        "-i", str(input_path),
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
        "-f", "null", "-"
    ])
    try:
        json_start = result.stderr.rfind("{")
        json_end = result.stderr.rfind("}") + 1
        if json_start >= 0:
            return json.loads(result.stderr[json_start:json_end])
    except Exception:
        pass
    return {}


def normalize_single(input_path: Path, output_path: Path, target_lufs: float, true_peak: float,
                     measured: Optional[dict] = None) -> bool:
    """Second pass: normalize with measured values."""
    af_args = ["loudnorm"]
    af_args.append(f"I={target_lufs}")
    af_args.append(f"TP={true_peak}")
    af_args.append("LRA=11")
    af_args.append("print_format=summary")

    if measured:
        af_args.append(f"measured_I={measured.get('input_i', target_lufs)}")
        af_args.append(f"measured_TP={measured.get('input_tp', true_peak)}")
        af_args.append(f"measured_LRA={measured.get('input_lra', 7)}")
        af_args.append(f"measured_thresh={measured.get('input_thresh', -99)}")
        af_args.append(f"offset={measured.get('target_offset', 0)}")
        af_args.append("linear=true")

    result = run_ffmpeg(["-i", str(input_path), "-af", ":".join(af_args), str(output_path)])
    return result.returncode == 0


def mix_buses(dialogue: Path, sfx: Optional[Path], music: Optional[Path],
              output: Path, duck_sfx: float, duck_music: float,
              target_lufs: float, true_peak: float) -> bool:
    """Mix multiple buses with sidechain ducking."""
    inputs = ["-i", str(dialogue)]
    filter_parts = ["[0:a]volume=1.0[a0]"]

    idx = 1
    if sfx:
        inputs.extend(["-i", str(sfx)])
        filter_parts.append(f"[{idx}:a]volume=1.0,acompressor=threshold=-{abs(duck_sfx)}dB:ratio=4:attack=5:release=50[a{idx}]")
        idx += 1
    if music:
        inputs.extend(["-i", str(music)])
        filter_parts.append(f"[{idx}:a]volume=1.0,acompressor=threshold=-{abs(duck_music)}dB:ratio=4:attack=10:release=100[a{idx}]")
        idx += 1

    # Mix all
    input_labels = "+".join(f"[a{i}]" for i in range(idx))
    filter_parts.append(f"{input_labels}amix=inputs={idx}:duration=first:dropout_transition=0[mixed]")

    # Measure
    tmp_mixed = output.with_suffix(".tmp.wav")
    result = run_ffmpeg(inputs + ["-filter_complex", ";".join(filter_parts), "-map", "[mixed]", str(tmp_mixed)])
    if result.returncode != 0:
        return False

    measured = measure_loudness(tmp_mixed)
    success = normalize_single(tmp_mixed, output, target_lufs, true_peak, measured)
    tmp_mixed.unlink(missing_ok=True)
    return success


def main():
    parser = argparse.ArgumentParser(
        description="Loudness Normalize - NJ Studio OS v13.3",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python -m engine.skills.loudness_normalize.cli --input mix.wav --output master.wav --target-lufs -14.0 --true-peak -1.0
  python -m engine.skills.loudness_normalize.cli --dialogue dialog.wav --sfx sfx.wav --music music.wav --output master.wav --duck-sfx -12 --duck-music -18
        """
    )
    parser.add_argument("--input", "-i", help="Single input file (simple normalize)")
    parser.add_argument("--output", "-o", required=True, help="Output file")
    parser.add_argument("--target-lufs", type=float, default=-14.0, help="Target integrated LUFS")
    parser.add_argument("--true-peak", type=float, default=-1.0, help="Target true peak dBTP")

    # Multi-bus
    parser.add_argument("--dialogue", help="Dialogue bus input")
    parser.add_argument("--sfx", help="SFX bus input")
    parser.add_argument("--music", help="Music bus input")
    parser.add_argument("--duck-sfx", type=float, default=-12, help="SFX duck threshold dB")
    parser.add_argument("--duck-music", type=float, default=-18, help="Music duck threshold dB")

    args = parser.parse_args()

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)

    if args.dialogue:
        if not Path(args.dialogue).exists():
            print(f"Error: Dialogue file not found: {args.dialogue}", file=sys.stderr)
            sys.exit(2)
        success = mix_buses(
            Path(args.dialogue),
            Path(args.sfx) if args.sfx else None,
            Path(args.music) if args.music else None,
            output,
            args.duck_sfx,
            args.duck_music,
            args.target_lufs,
            args.true_peak
        )
    elif args.input:
        input_path = Path(args.input)
        if not input_path.exists():
            print(f"Error: Input not found: {input_path}", file=sys.stderr)
            sys.exit(2)
        measured = measure_loudness(input_path)
        success = normalize_single(input_path, output, args.target_lufs, args.true_peak, measured)
    else:
        print("Error: Either --input or --dialogue must be provided", file=sys.stderr)
        sys.exit(2)

    if success:
        print(f"Normalized to {output}")
        # Verify
        measured = measure_loudness(output)
        if measured:
            print(f"  Integrated: {measured.get('output_i', 'N/A')} LUFS")
            print(f"  True Peak: {measured.get('output_tp', 'N/A')} dBTP")
        sys.exit(0)
    else:
        print("Normalization failed", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()