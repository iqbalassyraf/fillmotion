# <Product> video kit

The look, rules, assets and code for every <Product> film. Each film prompt points here and only adds its story.
Sources: <landing URL>, <design system path>, <rules files>, product owner notes. When this file and the repo's rules files disagree, the repo wins.

## The brief (from the interview)
- Plays: <landing loop, muted | social, with sound | launch or demo video>. Format: <16:9 | 9:16 | 1:1>. Length: <s>.
- Audio: <track, license | silent | voiceover + music>.
- Must show: <features, by their product names>.
- Ingredients chosen: <brand element: logo animation / mascot / wordmark / UI only> · <words: punchlines / captions / none> · <transitions: magic moves / camera / cuts> · <extras: cursors, partner logos, proof moments, texture>.
- Ending: <tagline, call to action, URL>.

## Hard rules
<!-- Every rule with its source. Capture what the product says; do not copy another product's rules. -->
- Casing: (source)
- Type: <type styles, where mono is allowed> (source)
- Corners: <radius token> (source)
- Surfaces: background `<token>`; other surfaces only where the product has them: <which> (source)
- Borders and shadows: <what the product does> (source)
- Copy: <dashes, reading level, banned words> (source)
- Claims: see "Claims".

## Frame (<width>x<height>, 60 fps, <dark|light>)
- Framing: <full bleed | the product's own framing> (source or default); preset from `kit/stage.tsx` (`safeX` / `safeY`).
- Words: <punchline or caption style from the interview: font, weight, size, accent>.
- Scenes: UI text only unless captions were chosen; read content inside preset safe margins.

## Color
| Token | Value | Use |
|---|---|---|
| background | | |
| foreground | | |
| muted foreground | | |
| surface | | only where the product shows one |
| border | | only where the product uses one |
| accent | | |
| status tones | | pass / warn / fail, from the product |

Hex only for anything that animates (`interpolateColors` cannot parse `color-mix()`).

## Type
- Fonts and where they load from (offline `@fontsource*` packages in `videos/src/styles.css` so headless renders never block on external CDNs):
- Sizes at delivery scale (`16:9` / `9:16` / `1:1`): words __ px, headline __ px, UI 24+ px at 1080p.

## Signature elements
| Element | Look | Source | In films |
|---|---|---|---|
| Buttons (and loading state) | | | fixed width (`minWidth`) across loading states |
| Status markers or badges | | | |
| Loader or spinner | | | frame-driven `<FrameSpinner />` |
| Brand and partner icons | | | inline with names; `React.useId()` on every `<pattern>` / gradient |
| Texture or pattern (if any) | | | `DraftingGrid` / `CanvasDotGrid` / `EditorialGrain` (`thinBand` under words) |

## Logo and brand element
- Logo: (SVG path or component). Animation used: (draws itself / reveal / none).
- Mascot or character: (only if the product has one and the user chose it) model or asset, what drives it, its looks and poses.
- Never: (anything off brand; never upscale tiny `<32px` SVG icons in big punchlines).

## Cursors (if chosen)
- User: the OS arrow (`kit/cursor.tsx`). Product: <its own cursor, if it automates> (source).
- A click = synchronized `clickProgress(t, clickCue)` squash, then target reacts.

## Components
| Need | Component (path) | In films: import / twin / redraw, and why |
|---|---|---|
| | | |

## Motion
- Springs and easing from the product: (values — plus `EASE_ARCH`, `EASE_LAND`, `EASE_GLIDE`).
- Transitions chosen: (magic moves / camera / cuts), and their rules.

## Claims
- What the product does (films may show):
- What it never does (films must not show):
- Approved lines:
- Words to avoid:

## Voiceover & Captions
- Mode: <None (silent / music-only) | Time-coded script + SRT | Mastered voiceover MP4 (`mix.py`)>
- Target pacing: `130–145 WPM` (hard warn ceiling `160 WPM` via `scripts/vo.ts`)
- Pronunciation notes: <brand / technical acronyms>

## Delivery Destination
- Archive folder: `videos/out/<film>/v1/`
- Cloud destination (optional): <Google Drive folder ID & URL | GitHub Release | Local only>

## Workspace
- Folder: `<repo>/videos/` initialized via `scripts/scaffold.ts`, tracking `.fillmotion-state.json`.
- Pinned Remotion version + `@fontsource*` + Tailwind v4 isolated `styles.css`.
- Scripts: `doctor.ts`, `scaffold.ts`, `beats.py`, `audio-edit.py`, `stills.ts`, `sheets.ts`, `vo.ts`, `render.ts`, `mix.py`, `verify.py`.
