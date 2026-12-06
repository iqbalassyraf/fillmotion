"""Check rendered deliverables by decoding them: duration, colors, loop seam, and optional audio loudness.

    python3 scripts/verify.py out/<film> \
        --duration 52.8 --bg 10,10,10 [--probe 9.4:944,800] [--expect-audio]

    # Or if numpy/ffmpeg aren't installed system-wide:
    uv run --with numpy --with imageio-ffmpeg python3 scripts/verify.py out/<film> ...

For every .mp4 and .webm in the folder:
- auto-detects video dimensions (16:9, 9:16, 1:1, etc.), or asserts explicit `--size WxH`
- duration matches (to within 1.5 frames at `--fps`)
- frame 0 at the center decodes to the background (within +-2 per channel)
- the last frame vs frame 0: only encoder noise (a loop must not jump)
- each probe (seconds:x,y) prints its decoded color, to check an accent or a surface
- optional `--expect-audio`: confirms an audio stream exists and mean_volume > -60 dB
Exits non-zero when a check fails.
"""

import argparse
import glob
import os
import re
import shutil
import subprocess
import sys

import numpy as np


def find_ffmpeg() -> str:
    env = os.environ.get("FFMPEG_BIN")
    if env:
        return env
    found = shutil.which("ffmpeg")
    if found:
        return found
    import imageio_ffmpeg

    return imageio_ffmpeg.get_ffmpeg_exe()


FF = find_ffmpeg()


def frame(path: str, index: int, width: int, height: int):
    raw = subprocess.run(
        [FF, "-v", "error", "-i", path, "-vf", f"select=eq(n\\,{index})", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.uint8).reshape(height, width, 3).astype(int)


def stream_info(path: str):
    info = subprocess.run([FF, "-hide_banner", "-i", path], capture_output=True, text=True).stderr
    dur_match = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", info)
    if not dur_match:
        raise RuntimeError(f"Could not parse Duration from ffmpeg output for {path}")
    h, m, s = dur_match.groups()
    dur = int(h) * 3600 + int(m) * 60 + float(s)

    size_match = re.search(r"Video:.*?,\s*(\d{2,5})x(\d{2,5})\b", info)
    if not size_match:
        raise RuntimeError(f"Could not parse WxH dimensions from ffmpeg output for {path}")
    width, height = int(size_match.group(1)), int(size_match.group(2))

    has_audio = bool(re.search(r"Stream #\d+:\d+.*?: Audio:", info))
    return dur, width, height, has_audio


def audio_mean_db(path: str) -> float | None:
    out = subprocess.run(
        [FF, "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True,
        text=True,
    ).stderr
    match = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", out)
    return float(match.group(1)) if match else None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("folder")
    parser.add_argument("--duration", type=float, required=True)
    parser.add_argument("--bg", default="10,10,10")
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--size", default=None, help="Optional expected WxH (auto-detected if omitted)")
    parser.add_argument("--probe", action="append", default=[])
    parser.add_argument("--expect-audio", action="store_true", help="Fail if a deliverable has no non-silent audio track")
    args = parser.parse_args()

    expected_size = tuple(int(v) for v in args.size.split("x")) if args.size else None
    bg = np.array([int(v) for v in args.bg.split(",")])
    last = round(args.duration * args.fps) - 1
    failed = False
    files = sorted(glob.glob(os.path.join(args.folder, "*.mp4")) + glob.glob(os.path.join(args.folder, "*.webm")))

    for path in files:
        name = os.path.basename(path)
        dur, width, height, has_audio = stream_info(path)
        ok_size = True if expected_size is None else (width, height) == expected_size

        first, end = frame(path, 0, width, height), frame(path, last, width, height)
        center = first[height // 2, width // 2]
        diff = np.abs(first - end).max(axis=2)
        noisy = int((diff > 3).sum())
        ok_dur = abs(dur - args.duration) < 1.5 / args.fps
        ok_bg = bool(np.all(np.abs(center - bg) <= 2))
        ok_seam = noisy < 0.001 * width * height and int(diff.max()) < 24

        audio_note = ""
        ok_audio = True
        if args.expect_audio:
            mean_db = audio_mean_db(path) if has_audio else None
            ok_audio = has_audio and mean_db is not None and mean_db > -60.0
            audio_note = f" | audio {mean_db:.1f}dB {'ok' if ok_audio else 'SILENT/MISSING'}" if mean_db is not None else " | audio MISSING"

        failed |= not (ok_size and ok_dur and ok_bg and ok_seam and ok_audio)
        print(
            f"{name} ({width}x{height}{'!' if not ok_size else ''}): {dur:.3f}s {'ok' if ok_dur else 'WRONG'} | bg {center.tolist()} {'ok' if ok_bg else 'OFF (color range?)'} | seam {noisy}px>3 max {int(diff.max())} {'ok' if ok_seam else 'JUMPS'}{audio_note}"
        )
        for probe in args.probe:
            when, point = probe.split(":")
            x, y = (int(v) for v in point.split(","))
            print(f"    probe {probe}: {frame(path, round(float(when) * args.fps), width, height)[y, x].tolist()}")

    if not files:
        print("no .mp4 or .webm files found")
        failed = True
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
