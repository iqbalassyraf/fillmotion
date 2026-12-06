# Review Loop & 10-Point Vision QA

Stills are cheap; full encodes are not. Inspect rendered frames directly with `view_file` (or Gemini multimodal vision) at every stage below.

## 1. Measure DOM Targets & Stills (`scripts/stills.ts`)

```bash
./node_modules/.bin/tsx scripts/stills.ts out/review/debug 390 1075 1860 --composition MyFilm --debug
```

- Pass `<TargetLog showBoxes />` (and `<SafeZoneOverlay format={format} />` for vertical/square cuts) when `debug` is true.
- Read the exact `x=.. y=.. box(left, top, width, height)` lines directly in the rendered PNG and write them into `layout.ts` + `.fillmotion-state.json`. Re-measure whenever upstream copy/padding changes.

## 2. Contact & Handoff Sheets (`scripts/sheets.ts`)

Never fight shell escaping or deprecated `-vsync` flags. Use `scripts/sheets.ts`:

```bash
# Half-res draft (fast check of full motion & pacing)
./node_modules/.bin/remotion render src/index.ts MyFilm out/review/draft.mp4 --scale=0.5 --codec=h264 --crf=24 --concurrency=2 --log=error

# Full timeline contact sheet (1 frame every 2s)
./node_modules/.bin/tsx scripts/sheets.ts contact out/review/draft.mp4 out/review/contact.png --interval 2 --cols 6 --width 320

# +/- 0.1s around major cuts / magic-move handoffs
./node_modules/.bin/tsx scripts/sheets.ts handoffs out/review/draft.mp4 out/review/handoffs.png --cuts 4.0,6.0,12.0,18.0,20.0,28.0,36.0,48.0
```

## 3. 10-Point Gemini Multimodal Vision QA Rubric

Run this rubric on every draft (`agents/frame-critic.md`) before committing CPU time to a final render:

1. **Background Uniformity:** Frame `0`, transitions, and margins match exact hex (`#171715` / `#0a0a0a`) with zero gray banding or BT.601 wash-out.
2. **Safe Zones:** Headlines, badges, and buttons stay comfortably inside preset margins (`16:9`: `96×72 px`; `9:16`: `72×220 px` clear of social HUD).
3. **Zero Overlap & Slot Stability:** Text never touches other text, badges, or cursors. Word-by-word punchlines reserve full slots upfront so lines never shift horizontally while building.
4. **TargetLog Alignment (`<= 4 px`):** Cursor tips and magic-move rects land inside `[data-target]` boxes on beat cues.
5. **Width-Stable Loading Pills:** Status/loading pills keep identical width (`minWidth`) across idle, scanning, and done states.
6. **Crisp Vectors & SVG Hygiene:** No jagged upscaled `< 32 px` icon SVGs inside large headings, no missing fills from duplicate SVG `<defs id>` collisions, and background-masked mark cut-outs.
7. **No Empty "Dead" Panels:** Pre-populate subtle skeleton/teaser rows in multi-column screens before delayed data cards pop in.
8. **Calm Textures Behind Words:** Grid/dot textures stay dimmed (`<= 0.12` opacity) behind dense UI and thin cleanly behind punchlines.
9. **Poster Lockup Completeness:** Verify the `poster.jpg` timestamp lands when tagline, dual logos, producer lockup, and domain CTA pill are ALL settled on screen.
10. **Seamless Loop & Handoffs:** `loop-seam.png` dissolves cleanly back to frame `0` (`0px>3` or `<= 0.1%` encoder delta), and `handoffs.png` shows zero hard pops or half-faded artifacts across cuts.
