<div align="center">

# Fillmotion v2.0

### Your codebase, directed and rendered in code.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Gemini CLI & Antigravity](https://img.shields.io/badge/Gemini_CLI_%26_Antigravity-Extension_v2.0-4285F4)](#install)
[![Built with Neon Orchestrator](https://img.shields.io/badge/Built_with-Neon_Orchestrator-ff9900)](#built-with-neon-orchestrator)
[![Remotion 4](https://img.shields.io/badge/Remotion-4.0.548-0b84f3)](https://www.remotion.dev)
[![CI](https://github.com/iqbalassyraf/fillmotion/actions/workflows/ci.yml/badge.svg)](https://github.com/iqbalassyraf/fillmotion/actions/workflows/ci.yml)

[Showcase](#live-showcase) · [What's New](#whats-new-in-fillmotion-v20) · [Install](#install) · [Slash Commands](#gemini-cli--antigravity-workflows) · [Architecture](#architecture-pipeline) · [Built with Neon Orchestrator](#built-with-neon-orchestrator) · [Credits](#credits--acknowledgments)

<p>
  <strong>Fillmotion</strong> is a Gemini CLI &amp; Antigravity Agent Skill and Extension by <strong>Iqbal Assyraf / Archtificial</strong> that inspects a live software repository, adopts its authentic design tokens, vector marks, typography, and real UI components, writes deterministic <a href="https://www.remotion.dev">Remotion</a> scenes on a musical beat grid, audits frames with multimodal Vision QA, masters voiceover &amp; captions, and delivers decoded, pixel-accurate video exports.
</p>

<a href="docs/showcase.md">
  <img src="docs/assets/discro-gridwork-poster.jpg" alt="Discro + GridWork Showcase Poster (Built with Fillmotion v2.0)" width="860" />
</a>

</div>

---

## Live Showcase

Every feature in **Fillmotion v2.0** was proven end-to-end by building and shipping a **52.0-second `1080p60` launch film** inside [`iqbalassyraf/archtificial-gridwork`](https://github.com/iqbalassyraf/archtificial-gridwork) — zero modifications to application source code, real repo tokens (`#171715` Carbon Ink, `#158056` Emerald, `#2563eb` Cobalt), offline `@fontsource` type, and deterministic `verify.py` decoded pixel verification.

Read the full case study: [`docs/showcase.md`](docs/showcase.md)

<details>
<summary><strong>View 52-Second Storyboard Contact Sheet &amp; Verified Pixel Telemetry</strong></summary>

<br />

<img src="docs/assets/discro-gridwork-contact.png" alt="Discro + GridWork 52s Storyboard Contact Sheet" width="100%" />

| Deliverable | Format & Color | Size | Duration | Decoded BG RGB (`verify.py`) | Loop Seam (`3119 -> 0`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `discro-gridwork-1080p60.mp4` | `1920×1080` · `60 fps` · `yuv420p` (`bt709`) | `4.77 MB` | `52.000 s` | `[23, 23, 20]` (`#171715` ±1) | `0 px > 3` (`max 0`) |
| `discro-gridwork-1080p60.webm` | `1920×1080` · `60 fps` · `vp9` (`bt709`) | `7.69 MB` | `52.000 s` | `[23, 23, 20]` (`#171715` ±1) | `57 px > 3` (`0.0027%`, `max 7`) |
| `poster.jpg` & `loop-seam.png` | `1920×1080` keyframe (`50.4 s`) & `8×2` seam tile | `66.7 KB` / `6.3 KB` | — | Verified visually | Seamless dissolve |

</details>

---

## Architecture Pipeline

```mermaid
flowchart LR
  A["1. doctor.ts\nCPU, RAM & FFmpeg Preflight"] --> B["2. 4-Sweep Discovery\nRules, Tokens, Clocks, Data"]
  B --> C["3. Interview & BRAND.md\nCompaction State Ledger"]
  C --> D["4. scaffold.ts\nTailwind v4 + Offline Fonts"]
  D --> E["5. Story, Beats & VO\n(cues.ts + vo.ts -> .srt / -vo.md)"]
  E --> F["6. Frame-Pure Kit\nStage 16:9 / 9:16 / 1:1"]
  F --> G["7. 10-Pt Vision QA\nstills.ts --debug + sheets.ts"]
  G --> H["8. Native BT.709 Render\nrender.ts + verify.py + mix.py"]
  H --> I["9. Cloud Delivery\nGoogle Drive / GitHub Release"]
```

---

## What's New in Fillmotion v2.0

| Area | v1.0 Baseline | Fillmotion v2.0 |
| :--- | :--- | :--- |
| **Color Accuracy** | FFmpeg `bt601 -> bt709` matrix conversion on master | Native `remotion render --color-space bt709` + matched BT.709 H.264/VP9 streams (prevents dark background lift & channel shifts) |
| **FFmpeg Portability** | Legacy `-vsync vfr` (fails on FFmpeg 8/9) | Portable `-fps_mode vfr` across `render.ts` and `sheets.ts` with `imageio-ffmpeg` / `uv` fallback |
| **Hardware & Cloud VMs** | Fixed `240 fps` `prores_ks` single pass (hits VM timeouts) | `doctor.ts` hardware detection + `--subframes auto\|4\|2\|1`, `--vp9-preset`, `--skip-master`, and staged `--only` passes |
| **Workspace Setup** | Manual Remotion/Tailwind wiring | `scaffold.ts` isolates Tailwind v4 (`@source`), writes CJS-safe `webpack-override.ts`, bundles offline `@fontsource*` fonts, and disables CSS clocks |
| **Gemini Native DX** | Single `SKILL.md` | 6 TOML slash commands (`commands/fillmotion/*.toml`), `gemini-extension.json` v2 settings, and `agents/*.md` sub-agents |
| **Voiceover & Captions** | Silent or music-only | `vo.ts` (beat sheet, `>160 WPM` warning validator, teleprompter copy, `.srt`) + `mix.py` (`-14 LUFS`, `-12 dB` sidechain music ducking via `-c:v copy`) |
| **Multi-Aspect Kit** | `16:9` starter helpers | Fixed `debug`/`cursor`/`punchlines` + new [`stage.tsx`](skills/fillmotion/templates/kit/stage.tsx) (`16:9`/`9:16`/`1:1` safe zones), [`textures.tsx`](skills/fillmotion/templates/kit/textures.tsx) (`useId()` scoped), [`telemetry.tsx`](skills/fillmotion/templates/kit/telemetry.tsx) |
| **QA, State & Cloud** | Ad-hoc stills | `sheets.ts` grids, **10-Point Vision QA rubric**, `.fillmotion-state.json` ledger, Google Drive (`gdrive`) & GitHub Release delivery |
| **Verification & CI** | Manual checks | Automated Node (`node:test`), Python (`unittest`), manifest/TOML/link validation, & GitHub Actions CI |

---

## Install

### Option 1: Gemini CLI Extension (Recommended)

```bash
gemini extensions install https://github.com/iqbalassyraf/fillmotion
```

Or link a local clone for development:

```bash
git clone https://github.com/iqbalassyraf/fillmotion.git
cd fillmotion
gemini extensions link .
```

### Option 2: Antigravity & Per-Project Script

Installs the `fillmotion` Agent Skill (`~/.agent/skills/fillmotion` & `~/.gemini/skills/fillmotion`) and all 6 slash commands (`~/.gemini/commands/fillmotion`):

```bash
git clone https://github.com/iqbalassyraf/fillmotion.git
cd fillmotion
./install.sh --check              # global install + host readiness check
# OR per repository:
./install.sh --project /path/to/your-app
```

---

## Gemini CLI & Antigravity Workflows

Invoke workflows directly via slash commands inside your product repository, or prompt naturally:

| Slash Command | Workflow Stage |
| :--- | :--- |
| `/fillmotion:doctor` | Audit CPU cores, RAM, FFmpeg filters (`tmix`, `tile`, `loudnorm`, `sidechaincompress`), Python/`uv`, and recommended render flags |
| `/fillmotion:start [goal]` | Run 4 parallel discovery sweeps, structured Round 1–2 interview (`ask_question` / CLI), `BRAND.md`, `.fillmotion-state.json`, and `scaffold.ts` |
| `/fillmotion:story [film]` | Author `videos/<film>-prompt.md` + `cues.ts`, generate `videos/<film>-beats.md` via `vo.ts`, render 3 inspected style frames, and pause at checkpoint |
| `/fillmotion:review [film]` | Capture `--debug` target stills + contact/handoff sheets (`sheets.ts`) and score all 10 criteria in the Vision QA rubric |
| `/fillmotion:render [film]` | Run adaptive native BT.709 `render.ts`, decode-verify via `verify.py`, archive `out/<film>/vN/`, and upload to Drive/GitHub if configured |
| `/fillmotion:vo [film or audio]` | Export WPM-checked `<film>-vo.md` + `<film>.srt`, or master recorded voiceover (`-14 LUFS` + music ducking) onto existing MP4 via `mix.py` |

```text
Example prompt:
  "Use fillmotion to build a 45-second 1080p60 launch film from this repo, generate a
   time-coded voiceover script + .srt captions, and upload the renders to my Drive folder."
```

### Voiceover, Mixing & Cloud Delivery Highlights

```bash
# 1. Generate WPM-checked voiceover cue sheet & .srt captions from cues.ts:
npx tsx scripts/vo.ts --from-cues src/videos/<film>/cues.ts \
  --beats-out <film>-beats.md --vo-out <film>-vo.md --srt-out <film>.srt

# 2. Mix recorded speech (-14 LUFS) + ducked music (-12 dB) + soft captions cleanly (no video re-render):
uv run --with imageio-ffmpeg python3 scripts/mix.py \
  --video out/<film>/<film>-1080p60.mp4 --vo voice.wav \
  --music public/audio/<film>/music/<film>-edit.wav --srt <film>.srt \
  --out out/<film>/<film>-1080p60-voiced.mp4

# 3. Verify pixel range, duration, seam, and audio loudness:
uv run --with numpy --with imageio-ffmpeg python3 scripts/verify.py \
  out/<film> --duration 52.0 --bg 23,23,21 --expect-audio
```

---

## Repository Structure

```text
├── GEMINI.md                             Gemini CLI & Antigravity extension context
├── gemini-extension.json                 Extension manifest (v2.0.0) & user settings
├── install.sh                            Global / project skill + slash-command installer
├── agents/
│   ├── film-discoverer.md                4-sweep parallel codebase discovery sub-agent
│   └── frame-critic.md                   10-point multimodal Vision QA reviewer sub-agent
├── commands/fillmotion/                  /fillmotion:{doctor,start,story,review,render,vo}.toml
├── docs/
│   ├── showcase.md                       Discro + GridWork 52s launch film case study
│   └── assets/                           Verified poster.jpg & contact.png renders
├── skills/fillmotion/
│   ├── SKILL.md                          Core workflow, craft guardrails, & production trap guide
│   ├── references/                       discovery, interview, story, ingredients, engine,
│   │                                     music, voiceover, review, render, delivery
│   ├── templates/
│   │   ├── BRAND.md                      Product design kit & delivery config template
│   │   ├── film-prompt.md                Film story brief template
│   │   └── kit/                          grid, time, easing, spring, stage, move, camera,
│   │                                     cursor, cursor-path, punchlines, textures,
│   │                                     telemetry, dither, debug
│   └── scripts/                          _ffmpeg, doctor, scaffold, beats, audio-edit,
│                                         stills, sheets, vo, render, mix, verify
└── tests/                                Automated Node + Python + schema tests & GitHub CI
```

---

## Requirements

- [Gemini CLI](https://github.com/google-gemini/gemini-cli) or [Antigravity](https://antigravity.google)
- **Node.js 20+**
- **Python 3.10+** with `numpy` and full **`ffmpeg`** (`tmix`, `tile`, `select`, `loudnorm`, `sidechaincompress`, `-fps_mode vfr`), or [`uv`](https://docs.astral.sh/uv/) (`uv run --with numpy --with imageio-ffmpeg`)
- **Remotion**, scaffolded cleanly inside `videos/` (Remotion carries its own [license](https://remotion.dev/license) — free for individuals and small teams)

---

## Built with Neon Orchestrator

Fillmotion v2.0 was engineered, refined, and battle-tested using **Neon Orchestrator** — combining parallel sub-agent discovery sweeps, Plan-and-Execute orchestration across cloud VM render constraints, automated multimodal Vision QA feedback loops, and deterministic verification before every release.

---

## Credits & Acknowledgments

- **Original Work & Inspiration:** Warm credit and deep appreciation to [`Rieranthony/product-film-skill`](https://github.com/Rieranthony/product-film-skill) (MIT License), whose craft philosophy — strict brand discovery first, closed-form spring kinematics, `TargetLog` DOM coordinate measurement, and decoded-pixel verification — established the foundation of this project.
- **Fillmotion v2.0 Engineering & Extension Architecture:** Designed and maintained by **Iqbal Assyraf / Archtificial**.
- **License:** Open-sourced under the MIT License — see [LICENSE](LICENSE).
