# Engine: Remotion Scaffold, Kit Modules & Scene Rules

## One-Command Workspace Scaffold (`scripts/scaffold.ts`)

Instead of wiring Remotion, Tailwind v4, path aliases, and offline fonts by hand, run:

```bash
npx tsx skills/fillmotion/scripts/scaffold.ts --target /path/to/your-app
cd videos && npm install && ./node_modules/.bin/remotion browser ensure
```

What `scaffold.ts` guarantees:
- **Exact React & Remotion pin:** Matches the parent app's `react` version and pins all `remotion` / `@remotion/*` packages to a single exact version (`4.0.548`).
- **Tailwind v4 monorepo isolation:** Never imports the parent's `globals.css` across a boundary without `node_modules`. Writes `@import "tailwindcss";` inside `videos/src/styles.css` with `@source "../src";` so `@tailwindcss/webpack` resolves inside `videos/node_modules`.
- **CJS-safe Webpack override (`webpack-override.ts`):** Uses `process.cwd()` (never `import.meta.dirname`) and mirrors the parent `@` alias.
- **Offline `@fontsource` fonts + animation kill-switch:** Preloads font packages locally and disables all CSS `@keyframes` / `transition` inside Remotion renders so frames cannot drift.
- **Multi-composition `Root.tsx`:** Every film registers a `<Composition>` whose `calculateMetadata` scales `fps` and `durationInFrames = Math.round(DURATION * fps)` from props (`60` preview, `240`/`120`/`60` render) and optionally resolves dimensions via `getStage(format)`.

## Upgraded Kit (`src/kit/`)

| Module | What it provides |
|---|---|
| `grid.ts` | Zero-dependency `Grid`, `beatLength`, `at`, `clamp01`, `progress` |
| `time.ts` | Re-exports `grid.ts` + Remotion hook `useTime()` |
| `easing.ts` | Zero-dependency `cubicBezier()`, `EASE_ARCH`, `EASE_LAND`, `EASE_GLIDE` |
| `spring.ts` | Closed-form `step()`, multi-key `track()`, `critical()` |
| `stage.tsx` | `STAGE_PRESETS` (`16:9` `1920×1080`, `9:16` `1080×1920`, `1:1` `1080×1080`), `<SafeZoneOverlay />` |
| `move.ts` | `move()` magic-move traveler rect interpolator, `swapIn()` blur transition |
| `camera.ts` | Log-space zoom `camera()`, `project()`, `worldTransform()` with multi-aspect `frame` support |
| `cursor.tsx` | `cursorAt()`, `clickProgress()`, `<UserCursor />` (`zIndex: 100`, `visibleFrom`/`visibleUntil` fade) |
| `cursor-path.ts` | Hermite curve paths `pathAt()` + `followKeys()` |
| `punchlines.tsx` | Word-by-word punchlines with reserved slots, per-word `color` overrides, inline logos, `zIndex: 60` |
| `textures.tsx` | Frame-pure `<DraftingGrid />`, `<CanvasDotGrid />`, `<EditorialGrain />` (`useId()` scoped, `thinBand` behind words) |
| `telemetry.tsx` | Deterministic `countUp()`, `stepKey()`, `<FrameSpinner />`, `<ProgressRail />` |
| `dither.ts` | 4×4 ordered Bayer matrix `bayerPath()` & `bayerReveal()` |
| `debug.tsx` | `<TargetLog showBoxes />` (`zIndex: 9999`, prints `[data-target]` boxes & optional green bounding boxes) |

## Scene Code Rules

- Read `const t = useTime()` once at the scene top; derive every pixel from `t` and `cues.ts`.
- Keep all timing in `src/videos/<film>/cues.ts` using `b(bar, beat, fraction)` and `BEATS` export (for `vo.ts`).
- Keep all DOM-measured positions in `src/videos/<film>/layout.ts` commented with the `--debug` still frame they came from.
- Always scope dynamic SVG `<linearGradient>` / `<pattern>` / `<clipPath>` IDs with `React.useId()`.
- Animate only hex colors (`interpolateColors` cannot parse `color-mix()`).
- Prefer individual CSS transform properties (`translate`, `scale`, `rotate`) and never put `will-change` on camera-scaled containers.
