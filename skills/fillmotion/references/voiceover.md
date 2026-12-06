# Voiceover, `.srt` Captions & Broadcast Mixing (`vo.ts` + `mix.py`)

Give every product film clean narration, accessible `.srt` subtitles, and broadcast-level loudness without re-rendering a single Remotion frame.

## 1. Authoring & Timing Voiceover Scripts (`scripts/vo.ts`)

- **Target pacing:** `130–145 WPM` for calm, authoritative B2B / developer explainers. Hard per-beat warning threshold: **`160 WPM`** (any beat faster than `160 WPM` leaves no breath and collides with on-screen punchlines).
- **Punchline rhythm:** Keep VO lines on 1-bar punchlines (`2.0 s` at `120 BPM`) to `<= 4–5 words` so you reinforce the big headline word-for-word rather than talking over it.
- **Breathing room:** Reserve `1.0–1.5 s` at the end of the closing lockup (`50.4s+`) so the brand mark lands cleanly in silence or over the music ring-out.

Generate both `<film>-vo.md` (cue table + per-beat WPM validation + clean teleprompter copy + pronunciation table) and `<film>.srt` from `cues.ts` or JSON:

```bash
./node_modules/.bin/tsx scripts/vo.ts \
  --from-cues src/videos/<film>/cues.ts \
  --beats-out <film>-beats.md \
  --vo-out <film>-vo.md \
  --srt-out <film>.srt \
  --max-wpm 160
```

Look for any `> [!WARNING]` block in `<film>-vo.md` and tighten wording before recording.

## 2. Instant Audio Mastering & Sidechain Ducking (`scripts/mix.py`)

Once you record human speech (`.wav` / `.mp3` / `.m4a`) or generate VO audio (e.g., ElevenLabs / local TTS), mix and mux directly onto the already-verified `1080p60` MP4 using stream-copy (`-c:v copy` — zero video re-encode, completes in seconds):

```bash
# Voiceover only (normalized to EBU R128 -14 LUFS) + embedded soft captions:
uv run --with imageio-ffmpeg python3 scripts/mix.py \
  --video out/<film>/<film>-1080p60.mp4 \
  --vo path/to/recording.wav \
  --srt <film>.srt \
  --out out/<film>/<film>-1080p60-voiced.mp4

# Voiceover + background music with automatic sidechain ducking (-12 dB under speech):
uv run --with imageio-ffmpeg python3 scripts/mix.py \
  --video out/<film>/<film>-1080p60.mp4 \
  --vo path/to/recording.wav \
  --music public/audio/<film>/music/<film>-edit.wav \
  --music-db -16 --duck-db -12 \
  --srt <film>.srt \
  --out out/<film>/<film>-1080p60-voiced.mp4
```

What `mix.py` guarantees:
1. Video bitstream stays pixel-identical (`-c:v copy`), keeping every verified BT.709 color value intact.
2. Trims & pads audio cleanly to the exact millisecond duration of the MP4 (`duration_of(video)`).
3. Applies broadcast `-14 LUFS` `loudnorm` (`TP=-1.5`) + `alimiter` so vocals cut clearly without clipping.
4. Automatically ducks music cleanly (`sidechaincompress` attack `25 ms`, release `250 ms`) whenever voice speaks.

Verify the mastered file immediately before delivery:

```bash
uv run --with numpy --with imageio-ffmpeg python3 scripts/verify.py out/<film> \
  --duration <DURATION> --bg <R,G,B> --expect-audio
```
