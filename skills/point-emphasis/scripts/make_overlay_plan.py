#!/usr/bin/env python3
"""Generate an FFmpeg filtergraph + render plan that composites timed insert
clips over a base video while preserving (and normalizing) its dialogue.

Input manifest (JSON):

{
  "base": "/abs/path/source.mp4",
  "inserts": [
    {"clip": "/abs/path/insert-1.mp4", "start": 8.55},
    {"clip": "/abs/path/insert-2.mp4", "start": 60.7}
  ],
  "output": "output/final.mp4",
  "width": 1920,
  "height": 1080,
  "fps": "30000/1001",
  "fade": 0.25,
  "lufs": -16.0,
  "true_peak": -1.5,
  "loudness_range": 11.0
}

Each insert's duration is probed from the real file. The base audio loudness is
measured up front so loudnorm runs in linear (two-pass) mode; single-pass
dynamic loudnorm routinely misses the true-peak target and fails validation.

Usage:
  python3 make_overlay_plan.py manifest.json --plan-dir /path/to/edit-project
Then:
  python3 <video-editing>/scripts/video_workbench.py render-ffmpeg \
      /path/to/edit-project/render-plan.json
"""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path


def probe_duration(path: Path) -> float:
    out = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "csv=p=0",
            str(path),
        ],
        check=True,
        capture_output=True,
        text=True,
    ).stdout.strip()
    return float(out)


def measure_loudness(path: Path, lufs: float, tp: float, lra: float) -> dict:
    result = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-nostats",
            "-i",
            str(path),
            "-map",
            "0:a:0",
            "-af",
            f"loudnorm=I={lufs}:TP={tp}:LRA={lra}:print_format=json",
            "-f",
            "null",
            "-",
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    stderr = result.stderr
    marker = stderr.rfind('"input_i"')
    start = stderr.rfind("{", 0, marker) if marker != -1 else -1
    if start == -1:
        raise SystemExit(f"Could not find loudnorm JSON in ffmpeg output:\n{stderr}")
    parsed, _ = json.JSONDecoder().raw_decode(stderr[start:])
    return parsed


def build(manifest: dict, plan_dir: Path) -> None:
    base = Path(manifest["base"]).expanduser().resolve()
    inserts = manifest["inserts"]
    if not inserts:
        raise SystemExit("Manifest has no inserts.")
    fade = float(manifest.get("fade", 0.25))
    width = int(manifest.get("width", 1920))
    height = int(manifest.get("height", 1080))
    fps = str(manifest.get("fps", "30000/1001"))
    lufs = float(manifest.get("lufs", -16.0))
    tp = float(manifest.get("true_peak", -1.5))
    lra = float(manifest.get("loudness_range", 11.0))

    base_duration = probe_duration(base)
    measured = measure_loudness(base, lufs, tp, lra)

    lines = [f"[0:v]scale={width}:{height},setsar=1[base];"]
    for i, insert in enumerate(inserts, start=1):
        clip = Path(insert["clip"]).expanduser().resolve()
        start = float(insert["start"])
        duration = probe_duration(clip)
        clip_fade = min(fade, duration / 4)
        fade_out_start = max(0.0, duration - clip_fade)
        lines.append(
            f"[{i}:v]format=yuva420p,"
            f"fade=t=in:st=0:d={clip_fade:.3f}:alpha=1,"
            f"fade=t=out:st={fade_out_start:.3f}:d={clip_fade:.3f}:alpha=1,"
            f"setpts=PTS-STARTPTS+{start:.3f}/TB[i{i}];"
        )
        if start + duration > base_duration:
            print(
                f"WARNING: insert {clip.name} ends at {start + duration:.2f}s, "
                f"past base duration {base_duration:.2f}s"
            )
    prev = "base"
    for i in range(1, len(inserts) + 1):
        label = "vout" if i == len(inserts) else f"v{i}"
        lines.append(f"[{prev}][i{i}]overlay=eof_action=pass[{label}];")
        prev = label
    loudnorm = (
        f"loudnorm=I={lufs}:TP={tp}:LRA={lra}"
        f":measured_I={measured['input_i']}"
        f":measured_TP={measured['input_tp']}"
        f":measured_LRA={measured['input_lra']}"
        f":measured_thresh={measured['input_thresh']}"
        f":offset={measured['target_offset']}:linear=true"
    )
    lines.append(
        f"[0:a]{loudnorm},aresample=48000,"
        f"atrim=start=0:end={base_duration:.3f},asetpts=PTS-STARTPTS[aout]"
    )

    plan_dir.mkdir(parents=True, exist_ok=True)
    (plan_dir / "filtergraphs").mkdir(exist_ok=True)
    graph_path = plan_dir / "filtergraphs" / "point-emphasis.ffgraph"
    graph_path.write_text("\n".join(lines) + "\n")

    plan = {
        "version": 1,
        "inputs": [str(base)]
        + [str(Path(i["clip"]).expanduser().resolve()) for i in inserts],
        "filtergraph": "filtergraphs/point-emphasis.ffgraph",
        "output": manifest.get("output", "output/point-emphasis.mp4"),
        "work_dir": "output/work",
        "video_map": "[vout]",
        "audio_map": "[aout]",
        "video": {
            "codec": manifest.get("video_codec", "h264_videotoolbox"),
            "args": ["-b:v", "12M", "-maxrate", "18M", "-bufsize", "24M"],
            "pixel_format": "yuv420p",
            "fps": fps,
            "width": width,
            "height": height,
        },
        "audio": {
            "codec": "aac",
            "args": ["-b:a", "192k"],
            "sample_rate": 48000,
        },
        "validation": {
            "duration": round(base_duration, 3),
            "duration_tolerance": 0.3,
            "codec": "h264",
            "pixel_formats": ["yuv420p"],
            "lufs": lufs,
            "true_peak": tp,
            "loudness_range": lra,
        },
    }
    plan_path = plan_dir / "render-plan.json"
    plan_path.write_text(json.dumps(plan, indent=2) + "\n")
    print(f"Filtergraph: {graph_path}")
    print(f"Render plan: {plan_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument(
        "--plan-dir",
        type=Path,
        required=True,
        help="Edit-project directory to write filtergraphs/ and render-plan.json into",
    )
    args = parser.parse_args()
    manifest = json.loads(args.manifest.read_text())
    build(manifest, args.plan_dir.expanduser().resolve())


if __name__ == "__main__":
    main()
