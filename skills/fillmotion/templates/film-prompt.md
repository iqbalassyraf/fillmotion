<context>
<Product> <does what, for whom, in one or two sentences>.
This film plays <where, from the interview> (<16:9 | 9:16 | 1:1>). It must read <with the sound off, if muted, or with voiceover/SRT>.
Read `videos/BRAND.md` first. It holds the brief, the look, the brand element, the components, the claims rules, and any Delivery Destination. This prompt only adds the story.
</context>

<inputs>
Decided: <width>x<height>, 60 fps preview, <dark|light>, <N> bars at <BPM> BPM, <seconds> s. Audio: <title, artist, license | silent | voiceover + music>. Render profile: checked with `scripts/doctor.ts` (`--subframes auto|4|2|1`).
</inputs>

<direction>
<The feel in 3 short lines, in the product's own voice.>
Ingredients (from the interview): <brand element> · <how words appear> · <how scenes connect> · <extras>.
Only the product's own surfaces, colors, borders and effects.
Banned: <from BRAND.md, plus: unverified claims, glow/bounce effects the UI doesn't use>.
</direction>

<cast>
- The brand element: <the logo, a wordmark, a mascot the product has, or none>, and where it appears.
- Cursors: <the user's OS arrow, the product's own cursor, or none>.
- Demo world, from verified app state/data: <names, real sample inputs, pure engine outputs>.
</cast>

<structure>
<BPM>, 4/4, <N> bars. One beat is <s> s. Something happens on every beat.

Bars 1 and 2, opening. <how the brand element or hero screen comes alive>.
Bar 3, <punchline or caption>: "<words>".
Bars .., <feature 1>. <what moves, beat by beat>.
Bars .., <the strongest moment>.
Bars .., <proof, if chosen>.
Bars .., ending. "<tagline>" <call to action + domain URL, settled >= 1.5s for poster.jpg>.
Bars .., loop. <how it folds cleanly back into frame 0>.
</structure>

<build>
1. Initialize `videos/` via `scripts/scaffold.ts` (Tailwind v4 isolated, offline `@fontsource`, `src/kit/`, `scripts/`, `.fillmotion-state.json`).
2. Every style is a pure function of `t = useTime()`. Clocked UI components get frame-driven twins; SVG IDs use `React.useId()`.
3. `cues.ts` holds `GRID`, `DURATION`, `CUES`, and `BEATS`. Export `videos/<film>-beats.md` (+ optional `-vo.md` & `.srt`) via `scripts/vo.ts`.
4. Measure `[data-target]` positions with `scripts/stills.ts --debug` + `<TargetLog showBoxes />` before locking `layout.ts`.
5. Generate contact and handoff sheets via `scripts/sheets.ts` and pass the 10-point Vision QA rubric (`references/review.md`).
6. Render natively in `--color-space bt709` via `scripts/render.ts` (`--silent` / `--only` if staged), decode-verify via `scripts/verify.py`, archive to `out/<film>/v1/`, and upload to `## Delivery Destination` if configured.
7. If voiceover audio is supplied later, master & duck cleanly via `scripts/mix.py` (`-c:v copy`, `-14 LUFS`) + verify with `verify.py --expect-audio`.
</build>

<gotchas>
Never put `will-change` on anything the camera scales. Text never crosses text. Reserve every word slot upfront. Thin grid/grain textures behind punchlines. Keep `<32px` SVG icons out of large punchlines. Use `-fps_mode vfr` (never `-vsync vfr`) and `--color-space bt709` natively. Frame 0 and last frame must match within encoder noise.
<Product claims: human-in-the-loop caveats, forbidden numbers.>
</gotchas>

<start>
Read `videos/BRAND.md`. Run `doctor.ts` + `scaffold.ts`, then build `cues.ts`, `<film>-beats.md`, and 3 inspected style frames (opening, feature, strongest moment) before full scene code. Wait for OK.
</start>
