---
name: fillmotion
description: Make a showreel-grade product film (landing-page loop, launch video, promo, demo reel, social cut) in code with Remotion, built on the product's own design system, components, voiceover, and brand tokens. Supports Antigravity and Gemini CLI with hardware-adaptive native BT.709 rendering, 10-point Vision QA, SRT/voiceover mastering, and cloud delivery.
---

# Fillmotion v2.0

A deterministic product film that looks like your product made it: its exact colors, typography, real UI components, vector marks, voiceover, and music. Built in **Remotion** right alongside your codebase so every component stays editable and pixel-verified.

Maintained by **Iqbal Assyraf / Archtificial** under the MIT License, honoring [`Rieranthony/product-film-skill`](https://github.com/Rieranthony/product-film-skill) for the original craft foundations.

## Non-negotiables

- **Their design wins.** Every rule comes from the product: its tokens, components, rules files, landing page, and copy. `videos/BRAND.md` overrides any default in this skill.
- **Ask, don't assume.** Discover the codebase first, then interview the user before writing the story ([references/interview.md](references/interview.md)). Offer concrete options named after real features and screens.
- **Every frame is a pure function of `t`.** No CSS transitions or `@keyframes`, no `setInterval` / `setTimeout`, no `Date.now()`, no unseeded state carried between frames. Components with their own clock get frame-driven twins.
- **Measure, never guess.** Beats from audio (`scripts/beats.py`), DOM target boxes from `--debug` renders (`TargetLog` via `scripts/stills.ts`), pacing WPM from `scripts/vo.ts`, and final pixel/audio integrity from `scripts/verify.py`.
- **Honest claims.** Show only what the product truly computes and supports; cite deterministic demo outputs where possible.
- **Ask first** before committing, pushing, or widening sharing permissions. Preserve every rendered version (`out/<film>/v1`, `v2`, ...).

## Workflow

1. **Doctor (`scripts/doctor.ts`).** Check CPU cores, RAM, `ffmpeg` filters (`tmix`, `tile`, `select`, `loudnorm`, `sidechaincompress`, `-fps_mode vfr`), Python/`numpy`/`uv`, and Chromium so render settings fit the machine.
2. **Discovery (`references/discovery.md`).** Run 4 parallel read-only sweeps (Rules & Claims, Tokens & Fonts, Logos & Clocks, Features & Demo Data — see `agents/film-discoverer.md`), and tour the live app if running.
3. **Interview (`references/interview.md`).** Two concise rounds (`ask_question` in Antigravity, numbered options in Gemini CLI) covering placement & aspect ratio (`16:9` / `9:16` / `1:1`), length, music or voiceover, top features, ingredients, and cloud delivery destination.
4. **Scaffold & Brand Kit (`scripts/scaffold.ts` → `videos/BRAND.md`).** Initialize an isolated `videos/` workspace (Tailwind v4 safe, offline `@fontsource`, `src/kit/`, `scripts/`, and `.fillmotion-state.json`) and capture every design rule in `videos/BRAND.md`.
5. **Story, Beat Grid & Style Checkpoint (`references/story.md`).** Author `videos/<film>-prompt.md` + `src/videos/<film>/cues.ts`, export `videos/<film>-beats.md` via `scripts/vo.ts`, render 3 style frames (`stills.ts`), inspect visually, and wait for user approval.
6. **Music Cut (`references/music.md`).** Skip if silent. Measure stems with `scripts/beats.py` and cut clean bars with `scripts/audio-edit.py`.
7. **Scene Build (`references/engine.md`).** Compose scenes purely from `useTime()`, `kit/stage.tsx`, `kit/textures.tsx`, `kit/telemetry.tsx`, `kit/move.ts`, `kit/camera.ts`, `kit/cursor.tsx`, and `kit/punchlines.tsx`. Keep `.fillmotion-state.json` current across context compactions.
8. **10-Point Vision QA (`references/review.md`).** Measure all `[data-target]` boxes via `stills.ts --debug`, build `contact.png` and `handoffs.png` via `scripts/sheets.ts`, and score every criterion (`agents/frame-critic.md`).
9. **Adaptive BT.709 Render & Verify (`references/render.md`).** Run `scripts/render.ts` (uses native `--color-space bt709` + adaptive `--subframes` / staged `--only` flags for cloud VMs) and decode-verify every output with `scripts/verify.py`.
10. **Voiceover / Audio Master & Cloud Delivery (`references/voiceover.md`, `references/delivery.md`).** Export WPM-validated `<film>-vo.md` + `<film>.srt` (`scripts/vo.ts`), master recorded voiceovers at `-14 LUFS` with music sidechain ducking onto existing MP4s without re-rendering (`scripts/mix.py`), archive `vN/`, and upload to the user's Google Drive or GitHub Release destination if configured.

## Traps that cost real time

- **Color drift (`bt709` vs `bt601`):** Always pass `--color-space bt709` directly to `remotion render` (`render.ts` v2 does this automatically). Applying FFmpeg `in_color_matrix=bt601:out_color_matrix=bt709` on Remotion `yuv444p` shifts `#171715` to `[21, 23, 18]` or lifts `#0a0a0a` to gray!
- **FFmpeg v7–v9 `-vsync` removal:** `-vsync vfr` fails fatally in modern FFmpeg 8/9 (`imageio-ffmpeg`). Always use `-fps_mode vfr` (`sheets.ts` and `render.ts` use `-fps_mode vfr`).
- **Cloud VM Timeouts (2–4 vCPUs):** At `1080p`, `240 fps` (`--subframes 4`) renders 12,000+ frames and software `prores_ks` + VP9 `-deadline good` can hit 10-minute background command limits. Use `doctor.ts` and staged `--only master` / `--only mp4,extras` / `--only webm` with `--subframes 1 --vp9-preset fast`.
- **Tailwind v4 monorepo trap:** Never import `../src/app/globals.css` across workspace boundaries without local dependencies; `@tailwindcss/webpack` walks upward from the CSS file and fails outside `videos/`. Put `@import "tailwindcss";` inside `videos/src/styles.css` with `@source "../src";` (`scaffold.ts` does this cleanly).
- **SVG ID collisions & tiny icons:** Never hardcode `id="gcp-gradient"` or `id="grid-pattern"` inside reusable SVG components; multiple mounted icons/textures break fills. Always scope IDs with `React.useId()`. Never upscale tiny `< 32 px` SVGs inside 120 px+ punchline cards.
- **Headless fonts:** Cloud VMs often restrict external CDNs. Bundle `@fontsource*` packages or local font files (`styles.css` via `scaffold.ts`) so typography never falls back silently.
- **`animate-none` CSS safeguard & async images:** Kill all CSS transitions/animations in `styles.css`, and twin async UI images (`next/image`, Radix/base-ui `Avatar`) with Remotion `<Img>`.
- **Remotion stills don't forward console logs:** Measure every target in the rendered PNG using `TargetLog` (`templates/kit/debug.tsx`).
