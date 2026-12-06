# Final Render & Pixel Verification

## 1. Check Host Capacity First (`scripts/doctor.ts`)

```bash
npx tsx scripts/doctor.ts
```

`render.ts` v2 automatically reads your hardware profile (or env vars `FILLMOTION_DEFAULT_SUBFRAMES`, `FILLMOTION_DEFAULT_CONCURRENCY`, `FILLMOTION_VP9_PRESET`):
- **`>= 8` cores:** `--subframes 4` (`240 fps` optical motion blur via `tmix`), `--concurrency 6`, `--vp9-preset balanced`.
- **`4–7` cores:** `--subframes 2` (`120 fps` `tmix`), `--concurrency 4`, `--vp9-preset balanced`.
- **`<= 3` cores (cloud devboxes):** `--subframes 1` (`60 fps` direct, skips slow `prores_ks`), `--concurrency 2`, `--vp9-preset fast`.

Always report honestly in delivery summaries which `--subframes` count and VP9 preset ran.

## 2. Render Pipeline (`scripts/render.ts`)

```bash
# Single command (workstations) or silent / vertical flags:
./node_modules/.bin/tsx scripts/render.ts MyFilm my-film --duration 52.0 --poster 50.4 [--silent] [--format 16:9|9:16|1:1]
```

**Cloud VM Staged Execution (recommended when `--only` avoids 10-min shell command timeouts):**

```bash
# Stage 1: Native BT.709 Remotion master
./node_modules/.bin/tsx scripts/render.ts MyFilm my-film --duration 52.0 --poster 50.4 --silent --subframes 1 --only master

# Stage 2: H.264 MP4 + poster.jpg + loop-seam.png
./node_modules/.bin/tsx scripts/render.ts MyFilm my-film --duration 52.0 --poster 50.4 --silent --subframes 1 --skip-master --only mp4,extras

# Stage 3: VP9 WebM (fast single-pass realtime cu5)
./node_modules/.bin/tsx scripts/render.ts MyFilm my-film --duration 52.0 --poster 50.4 --silent --subframes 1 --skip-master --only webm

# Stage 4: Clean up master before running verify.py!
rm -f out/my-film/master-*.mp4
```

Key v2.0 engineering guarantees inside `render.ts`:
- Passes `--color-space bt709` natively to `remotion render` (prevents `[21, 23, 18]` dark-channel shifts).
- Tags both `.mp4` and `.webm` (`bt709`, `tv` limited range, `+faststart`).
- Uses FFmpeg v7–v9 `-fps_mode vfr` (never deprecated `-vsync vfr`).

## 3. Decode & Verify (`scripts/verify.py`)

Move or delete `master-*.mp4` before running `verify.py` (it checks every `*.mp4` and `*.webm` in `out/<film>/`):

```bash
uv run --with numpy --with imageio-ffmpeg python3 scripts/verify.py out/my-film \
  --duration 52.0 --bg 23,23,21 \
  --probe 5.0:960,540 --probe 50.4:960,540 [--expect-audio]
```

Checks:
- Auto-detects `WxH` dimensions across `16:9`, `9:16`, and `1:1` (or enforces explicit `--size`).
- Verifies exact duration within `1.5` frames.
- Decodes frame `0` center RGB within `±2` of `--bg`.
- Diffs last frame vs frame `0` (`< 0.1%` pixels `> 3`, `max < 24`).
- Prints probe RGB values and (with `--expect-audio`) verifies audio mean volume `> -60 dB`.

## 4. Final Review, Versioning & Next Steps

- Regenerate final `contact.png` and `handoffs.png` via `scripts/sheets.ts` directly from the final encoded `*-1080p60.mp4` and inspect all 4 images (`poster.jpg`, `loop-seam.png`, `contact.png`, `handoffs.png`).
- Archive every approved render into `out/<film>/vN/` before overwriting.
- Adding a voiceover track later? Run `scripts/mix.py` ([voiceover.md](voiceover.md)) — instant `-c:v copy` mux with zero video re-render!
- Uploading off a remote VM? Follow [delivery.md](delivery.md).
