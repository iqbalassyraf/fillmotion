# fillmotion

An **Antigravity & Gemini-native** Agent Skill that makes a showreel-grade product film in code: a landing-page loop, a launch video, a promo, or a demo reel. It uses [Remotion](https://www.remotion.dev), your product's real components, its design tokens, its logo, and its voice.

Adapted cleanly from [`Rieranthony/product-film-skill`](https://github.com/Rieranthony/product-film-skill) (MIT License) for **Antigravity** and **Gemini CLI**, with portable `Node.js` (`npx tsx` / `bun`) and `Python 3` (`ffmpeg` / `uv`) scripts.

The film looks like your product made it. Gemini/Antigravity first learns your design system: rules files, tokens, components, the live site, and what you can and cannot claim. Then it asks you what the film should include, with options named after your real features and components. It writes all of that down as `videos/BRAND.md`, which wins over any default in the skill. Then it writes the story, cuts music on the beat, builds the scenes, reviews frames visually with you, and renders a verified final film.

## Install

### Antigravity / Gemini (one-command script)

```bash
git clone https://github.com/iqbalassyraf/fillmotion.git
cd fillmotion
./install.sh              # installs to ~/.agent/skills/fillmotion and ~/.gemini/skills/fillmotion
```

To install into a specific product repository instead:

```bash
./install.sh --project /path/to/your-app
```

### Gemini CLI Extension

```bash
gemini extensions install https://github.com/iqbalassyraf/fillmotion
```

Or copy `skills/fillmotion` manually into `~/.gemini/skills/fillmotion` (or `<repo>/.agent/skills/fillmotion`).

## Use

In your product's repo, ask Antigravity or Gemini for the film:

> Make a 45 second landing-page video for this product, with this song.

The skill takes it from there:

1. **Discovery.** Parallel read-only passes over your design rules, tokens, components, logo, live site, and claims.
2. **Interview.** It asks where the film plays, how long it runs, the music, and the features to show (`ask_question` in Antigravity, concise numbered questions in Gemini CLI). Then it asks which ingredients to use, all optional:
   - a logo animation, or your mascot if you have one
   - big word-by-word punchlines, captions, or no words at all
   - transitions: magic moves, camera moves, or cuts on the beat
   - extras: cursor interactions, partner logos, proof moments, your brand texture
3. **Brand kit and story.** Your answers and your design become `videos/BRAND.md` and a beat sheet. It checks in with 3 style frames before building.
4. **Music.** It measures the beat grid, cuts the song on bars, and places sound effects on their peaks.
5. **Build.** One Remotion composition, every frame a pure function of time, scenes connected the way you chose.
6. **Review.** Stills at every handoff, contact sheets, and a half-res draft. It inspects rendered pixels, fixes issues, and shows you frames.
7. **Final render.** A 240 fps master with optical motion blur (`tmix`). You get a muted loop for your page, a version with music, a WebM, and a poster, all decoded and checked for colors, duration, and a seamless loop.

## What's inside

```text
├── GEMINI.md                     Gemini / Antigravity extension context
├── gemini-extension.json         Gemini CLI extension manifest
├── install.sh                    Global or per-project skill installer
└── skills/fillmotion/
    ├── SKILL.md                  Workflow, craft defaults, and Remotion traps
    ├── references/               discovery, interview, ingredients, story, engine, music, review, render
    ├── templates/
    │   ├── BRAND.md              Fill-in design kit for your product
    │   ├── film-prompt.md        Fill-in film brief
    │   └── kit/                  Time grid, springs, camera, cursors, magic moves, punchlines, dither, debug overlay
    └── scripts/
        ├── beats.py              Beat grid from the song (numpy + ffmpeg)
        ├── audio-edit.py         Cut the song on bars
        ├── stills.ts             Review stills, bundled once
        ├── render.ts             Final render and deliverables (240 fps -> 60 fps blur)
        └── verify.py             Decode the final files and verify duration, colors, and loop seam
```

## Requirements

- [Antigravity](https://antigravity.google) or [Gemini CLI](https://github.com/google-gemini/gemini-cli) running in a local workspace.
- **Node.js 20+** (`npx tsx` works out of the box; [Bun](https://bun.sh) also works).
- **Python 3** with `numpy` and a full **`ffmpeg`** on `PATH` (with `tmix`, `select`, and `tile` filters — or use [`uv`](https://docs.astral.sh/uv/) with `--with numpy --with imageio-ffmpeg` as a fallback).
- **Remotion**, added to your project by the skill. **Remotion has its own license:** it is free for individuals and small teams, and larger companies need a company license. See [remotion.dev/license](https://www.remotion.dev/license).
- Music you have the rights to use.

## Credits & License

- Adapted for Antigravity and Gemini from [`Rieranthony/product-film-skill`](https://github.com/Rieranthony/product-film-skill).
- **MIT License** for the skill's own text and code. See [LICENSE](LICENSE).
