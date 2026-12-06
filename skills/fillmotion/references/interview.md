# Interview: ask what goes in

The user decides what the film shows and which ingredients it uses. Ask only after quick discovery sweeps complete, so every option names real features, screens, and marks found in the codebase.

Use Antigravity's `ask_question` tool (at most 4 questions per round, 2–4 options per question, `is_multi_select: true` where multiple fit, putting your `(Recommended)` choice first) or present concise numbered choices in Gemini CLI. Save every decision in `videos/BRAND.md` and `videos/.fillmotion-state.json`.

## Round 1: The Brief

| Question | Options (adapt to what discovery found) |
|---|---|
| Where will the film play & aspect ratio? | Launch / demo video (`16:9`) / Landing page muted loop (`16:9`) / Social cut (`9:16` Vertical or `1:1` Square) |
| How long? | `20 to 30 s` / `30 to 45 s` / `45 to 60 s` / `60 to 90 s` |
| Audio & Voiceover? | Silent + clean internal beat grid / Licensed music track / Background track + voiceover script (`.vo.md` + `.srt` + `-14 LUFS` mix) / Voiceover script only (silent video now, VO overlay later) |
| Which features must it show? (multi) | The 3–5 strongest discovered product features, named authentically |

## Round 2: Ingredients & Delivery

| Question | Options (offer only what the product supports) |
|---|---|
| What carries the brand on screen? (multi) | Vector logo draw-on animation / Wordmark + ending lockup / Mascot (only if one exists) / UI only |
| How do words appear? | Big Manrope punchlines between scenes (`<= 6` words) / Short fixed-band captions / UI & `.srt` captions only |
| How do scenes connect? | Magic moves (`kit/move.ts`) / Continuous camera canvas (`kit/camera.ts`) / Clean beat cuts |
| Extras & Delivery? (multi) | OS cursor interactions (`kit/cursor.tsx`) / Partner/cloud logos & proof metrics / Brand texture (`DraftingGrid`, grain) / Upload finished exports to Google Drive or GitHub Release |

## Round 3 (only if ambiguities remain)

- **Ending lockup:** Exact tagline, CTA pill, domain URL, or co-brand footer.
- **Cloud Destination:** If Google Drive or GitHub delivery was selected, confirm target Drive folder URL/ID (`## Delivery Destination` in `BRAND.md`) or release tag.
- **Claims boundaries:** Human-in-the-loop caveats, forbidden pricing/ROI wording.

## Don't ask

- Anything the code already answers (exact hex tokens, fonts, border radius, button gradients).
- Visual polish taste best decided via pictures — show the **3 style frames** at checkpoint instead.
