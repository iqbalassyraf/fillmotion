"""Mix and master a voiceover (and optional background music + SRT captions) onto an existing MP4 without re-rendering video.

    python3 scripts/mix.py \
        --video out/<film>/<film>-1080p60.mp4 \
        --vo path/to/voiceover.wav \
        [--music path/to/music-edit.wav --music-db -16 --duck-db -12] \
        [--srt videos/<film>.srt] \
        [--lufs -14] \
        --out out/<film>/<film>-1080p60-voiced.mp4

    # Or via uv when system ffmpeg is missing:
    uv run --with imageio-ffmpeg python3 scripts/mix.py ...
"""

import argparse
import os
import re
import shutil
import subprocess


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


def duration_of(path: str) -> float:
    info = subprocess.run([FF, "-hide_banner", "-i", path], capture_output=True, text=True).stderr
    match = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", info)
    if not match:
        raise RuntimeError(f"Could not determine duration of {path}")
    h, m, s = match.groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


def mix_audio(
    video: str,
    vo: str,
    out: str,
    music: str | None = None,
    music_db: float = -16.0,
    duck_db: float = -12.0,
    lufs: float = -14.0,
    srt: str | None = None,
    fade_out: float = 1.0,
) -> float:
    dur = duration_of(video)
    out_dir = os.path.dirname(os.path.abspath(out))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    cmd = [FF, "-v", "error", "-y", "-i", video, "-i", vo]
    if music:
        cmd += ["-stream_loop", "-1", "-i", music]
    if srt:
        cmd += ["-i", srt]

    fade_start = max(0.0, dur - max(0.0, fade_out))
    if music:
        ratio = max(2.0, min(20.0, abs(duck_db) / 1.5))
        filter_complex = (
            f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"loudnorm=I={lufs}:TP=-1.5:LRA=11,apad,atrim=0:{dur:.6f},asplit=2[vo_sc][vo_mix];"
            f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"volume={music_db}dB,atrim=0:{dur:.6f},"
            f"afade=t=out:st={fade_start:.6f}:d={min(fade_out, dur):.6f}[mus];"
            f"[mus][vo_sc]sidechaincompress=threshold=0.015:ratio={ratio:.2f}:attack=25:release=250:makeup=1[mus_duck];"
            f"[vo_mix][mus_duck]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,"
            f"atrim=0:{dur:.6f},alimiter=limit=0.89,loudnorm=I={lufs}:TP=-1.5:LRA=11[aout]"
        )
    else:
        filter_complex = (
            f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"loudnorm=I={lufs}:TP=-1.5:LRA=11,apad,atrim=0:{dur:.6f}[aout]"
        )

    cmd += [
        "-filter_complex",
        filter_complex,
        "-map",
        "0:v:0",
        "-map",
        "[aout]",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "-movflags",
        "+faststart",
    ]

    if srt:
        srt_idx = 3 if music else 2
        cmd += ["-map", f"{srt_idx}:s:0", "-c:s", "mov_text"]

    cmd.append(out)
    subprocess.run(cmd, check=True)
    return dur


def main():
    parser = argparse.ArgumentParser(description="Master voiceover + optional music ducking + SRT captions onto an existing MP4.")
    parser.add_argument("--video", required=True)
    parser.add_argument("--vo", required=True)
    parser.add_argument("--music", default=None)
    parser.add_argument("--music-db", type=float, default=-16.0)
    parser.add_argument("--duck-db", type=float, default=-12.0)
    parser.add_argument("--lufs", type=float, default=-14.0)
    parser.add_argument("--fade-out", type=float, default=1.0)
    parser.add_argument("--srt", default=None)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    dur = mix_audio(
        video=args.video,
        vo=args.vo,
        out=args.out,
        music=args.music,
        music_db=args.music_db,
        duck_db=args.duck_db,
        lufs=args.lufs,
        srt=args.srt,
        fade_out=args.fade_out,
    )
    size_mb = os.path.getsize(args.out) / 1e6
    print(f"mixed -> {args.out} ({dur:.3f}s, {size_mb:.2f} MB, target {args.lufs:.1f} LUFS)")


if __name__ == "__main__":
    main()
