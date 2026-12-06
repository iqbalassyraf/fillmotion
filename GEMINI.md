# Fillmotion v2.0 — Product Film Studio in Code

**Fillmotion** (maintained by **Iqbal Assyraf / Archtificial**, adapted under the MIT License with attribution to [`Rieranthony/product-film-skill`](https://github.com/Rieranthony/product-film-skill)) turns a real software repository into a deterministic, showreel-grade **Remotion** product film built from its own design tokens, UI components, vector marks, and music.

## Architecture & Native Commands

Read [`skills/fillmotion/SKILL.md`](skills/fillmotion/SKILL.md) before designing or writing any scene code.

In Gemini CLI (or when installed via `./install.sh`), invoke workflows directly via custom slash commands in `commands/fillmotion/`:

- `/fillmotion:doctor` — Audit hardware (CPU cores, RAM, FFmpeg filters, Python/`uv`, Chromium) and print optimal render flags before rendering.
- `/fillmotion:start [goal]` — Run 4 parallel read-only discovery sweeps, structured Round 1–2 interview (`ask_question` in Antigravity, concise numbered choices in Gemini CLI), initialize `videos/BRAND.md`, `.fillmotion-state.json`, and scaffold `videos/` cleanly via `scripts/scaffold.ts`.
- `/fillmotion:story [film]` — Author `videos/<film>-prompt.md` + `cues.ts`, generate `videos/<film>-beats.md` via `scripts/vo.ts`, render 3 style frames (`stills.ts`), and pause at the user checkpoint.
- `/fillmotion:review [film]` — Capture `--debug` DOM target stills and contact/handoff sheets via `scripts/sheets.ts`, inspect every image directly (`view_file` / Gemini Vision), and score all 10 criteria in the Vision QA rubric.
- `/fillmotion:render [film]` — Render native BT.709 deliverables via staged/adaptive `scripts/render.ts`, decode and verify pixels/duration/seam via `scripts/verify.py`, archive `out/<film>/vN/`, and upload to Google Drive (`## Delivery Destination` or `FILLMOTION_GDRIVE_FOLDER_ID`) when configured.
- `/fillmotion:vo [film or audio path]` — Export WPM-validated `<film>-vo.md` + `<film>.srt` from `cues.ts` (`scripts/vo.ts`), or master recorded voiceover (`-14 LUFS` + sidechain music ducking) directly onto existing MP4s (`scripts/mix.py`).

## Non-Negotiables

1. **Their design wins:** `videos/BRAND.md` overrides any default in this skill.
2. **Ask, don't assume:** Complete discovery first, then interview before writing scenes.
3. **Every frame is a pure function of `t`:** Zero CSS transitions/keyframes, `setTimeout`/`setInterval`, unseeded random state, or `Date.now()`. Never overwrite Tailwind's root resolution in monorepos.
4. **Measure, never guess:** Beats from `beats.py`, DOM target boxes via `stills.ts --debug` + `TargetLog`, decoded pixels via native `--color-space bt709` + `verify.py`.
5. **Preserve state across compactions:** Keep `videos/.fillmotion-state.json` up to date whenever discovery, interview choices, DOM measurements, active `vN` renders, or Drive IDs change.
6. **Verify visually via 10-Point Vision QA:** Inspect rendered stills, `contact.png`, `handoffs.png`, `poster.jpg`, and `loop-seam.png` directly before delivering or uploading to `## Delivery Destination`.
