# Discovery: learn the product before drawing a frame

The film is judged against the product's own look. Collect it first, write it down into `videos/BRAND.md`, and treat it as law. Record paths and decisions in `videos/.fillmotion-state.json` so context compactions never erase verified facts.

## 4 Parallel Research Sweeps

Run 4 read-only sweeps in parallel (via `invoke_subagent` with `TypeName: "research"` or `agents/film-discoverer.md` in Antigravity, or parallel search/read batches in Gemini CLI). Require exact file paths, line numbers, raw hex tokens, and verbatim quotes — no speculation.

### Sweep 1 — Rules, Voice & Claims
- Inspect `GEMINI.md`, `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `docs/brand*`, pricing sections, and legal/compliance pages.
- Extract: exact casing (`GridWork`, `RedHand`), heading case/period rules, dash rules (`—` vs `–`), mono usage, approved taglines, and **Claims** boundaries (what it actually does vs forbidden pricing/ROI exaggerations).

### Sweep 2 — Design Tokens, Fonts & Textures
- Inspect `globals.css`, `@theme`, `tailwind.config.*`, and root layout font imports (`layout.tsx`).
- Extract: exact hex values (`#171715`, `#f7f6f2`, status greens/ambers/reds, borders), radii per component class, Tailwind version (`v4` vs `v3`), Google/Fontsource fonts (for offline `@fontsource*` loading in `videos/`), CSS easing curves (`cubic-bezier`), and texture primitives (coordinate grids, dot grids, noise).

### Sweep 3 — Logos, Partner Icons & Component Clocks
- Inspect brand logo components, `public/logos/**`, icon libraries, and interactive UI views intended for the video.
- Flag every component that runs an internal clock (`framer-motion`, `motion`, `@xyflow/react`, `requestAnimationFrame`, `setInterval`, CSS `@keyframes`, async `Avatar` / `next/image`) → label **Import as-is**, **Frame-driven twin**, or **Vector redraw**.
- Inspect SVG logos for tiny viewBoxes (`< 32 px`, unsuitable for 120 px+ punchline blowups) and static gradient/pattern IDs (rewrite with `React.useId()`).

### Sweep 4 — Core Features & Deterministic Demo Data
- Locate the real user workflows, sample datasets (`SAMPLE_*`), pure math/engine functions, and export formats (`.tf`, `.drawio`, PDFs, etc.).
- If engines are pure TypeScript, compute and store ground-truth demo figures in `src/videos/<film>/demo-data.ts` rather than inventing numbers.

## Tour the live site

If the app has a running dev preview or public URL, open it at desktop width using Antigravity's `browser` subagent (`invoke_subagent` with `TypeName: "browser"` — or Playwright in Gemini CLI):
- Scroll every hero/feature section and capture key UI states.
- Inspect screenshots directly (`view_file`) and note spacing, borders, CTA hover/active look, and live typography scale before moving on.

## Feed the interview

Stop discovery once you can name the product's exact features, components, logo marks, partner icons, and textures. Then run the structured interview ([interview.md](interview.md)) and record all answers into `videos/BRAND.md` and `videos/.fillmotion-state.json`.
