# Story: the shape, the beat plan and the checkpoint

Build the story from the interview's answers. Each part below is optional unless the brief needs it; [ingredients.md](ingredients.md) says how to make each one good.

## A shape that works (30 to 60 s)

1. **Opening (1 to 2 bars).** The brand element comes alive: the logo draws, the wordmark lands, the mascot wakes, or the hero screen is already moving. Something moves in the first second.
2. **Who and what (1 bar).** A punchline or a caption: `"Meet X."` or the one-line promise.
3. **Features (3 to 6).** For each, an optional one-line punchline that frames it, then a 2 to 4 bar scene of the product's real UI moving. Consecutive scenes connect with the chosen transition.
4. **The strong moment on the drop.** The automation turning on, the compiler validating, the bottleneck revealed, the result appearing.
5. **Proof (optional).** The grounded outcome: metrics, benchmarks, exports, or live citations.
6. **Ending.** The product's own tagline, CTA or domain URL, and the unified logo lockup (held `>= 1.5 s` so `poster.jpg` captures a settled lockup).
7. **Loop (if it loops).** Dissolve cleanly back to frame 0's pure canvas.

Keep each scene to one idea. Cut anything that needs explaining.

## Words

- Write strictly from the product's approved lines and claims rules (casing, dashes, reading level, banned words).
- Punchlines: at most 6 words (`<= 2` lines). Captions: one short line. Scenes: only authentic product UI copy.
- Check partner/cloud SVG viewBox resolutions before placing logos inside large punchlines (small `< 32 px` UI icons turn blocky at 120 px — keep them crisp inside UI cards if they aren't full marks).

## The beat plan (`cues.ts`) & Automated Beat Sheet (`vo.ts`)

- Measure the song first ([music.md](music.md)). Plan in bars and beats; for a silent film, lock `GRID` to `120 BPM` (`1 beat = 0.5 s`, `1 bar = 2.0 s`).
- Every moment in scene code uses `b(bar, beat, fraction)` from `GRID` — never literal frame numbers.
- Export `BEATS` (`BeatEntry[]`, optionally with `vo` voice lines) from `cues.ts` and generate docs cleanly with `scripts/vo.ts`:

```bash
./node_modules/.bin/tsx scripts/vo.ts --from-cues src/videos/<film>/cues.ts --beats-out <film>-beats.md
```

- Rough pacing budget: opening `1–2` bars, punchline `1` bar, feature scene `2–4` bars, proof `1.5–2.5` bars, ending `2` bars. Something changes on every beat.

## Checkpoint before building everything

Show the user:
- the generated beat sheet (`<film>-beats.md`)
- **3 style frames** via `scripts/stills.ts`: the opening, one feature scene, the strongest moment (plus a pose sheet if marks/mascots animate)

Inspect all PNGs visually (`view_file` / Gemini Vision) before sharing, then wait for explicit feedback/approval before building the remaining acts.
