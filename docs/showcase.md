# Showcase: Discro + GridWork (Archtificial) Launch Film

A live production film generated directly inside the [`archtificial-gridwork`](https://github.com/iqbalassyraf/archtificial-gridwork) codebase using **Fillmotion**, driven by real design tokens (`#171715` Carbon Ink, `#158056` Discro Emerald, `#2563eb` GridWork Cobalt, `#ff9900` Handoff Amber, `#c8254a` Archtificial Crimson), custom frame-pure vector marks, offline `@fontsource` typography (`Manrope`, `DM Sans`, `IBM Plex Mono`), and deterministic engine telemetry (`basf-chemical-prod.tfstate`).

![Discro + GridWork Ending Poster Frame](assets/discro-gridwork-poster.jpg)

## Production Specs & Verified Metrics

| Metric | H.264 MP4 Deliverable | VP9 WebM Deliverable |
| :--- | :--- | :--- |
| Resolution & Frame Rate | `1920×1080` · `60 fps` | `1920×1080` · `60 fps` |
| Duration | `52.000 s` (`26` bars @ `120 BPM`, `3,120` frames) | `52.000 s` (`3,120` frames) |
| Color Profile | Native `--color-space bt709` (`yuv420p`, `tv`) | Native `--color-space bt709` (`yuv420p`, `tv`) |
| File Size | `4.77 MB` (`4,766,581` bytes) | `7.69 MB` (`7,685,556` bytes) |
| Frame `0` Center (`verify.py`) | `[23, 23, 20]` (`#171715` target ±1 — **PASS**) | `[23, 23, 20]` (`#171715` target ±1 — **PASS**) |
| Loop Seam (`3119 -> 0`) | `0 px > 3` delta (`max 0` — **PASS**) | `57 px > 3` (`0.0027%`, `max 7` — **PASS**) |

## 52-Second Storyboard Contact Sheet

![Full 52s Contact Sheet (2s intervals)](assets/discro-gridwork-contact.png)

## Narrative Arc & Voiceover Sync (`124` words · `~143 WPM`)

1. **Opening (Bars 1–2):** `48 px` drafting grid wakes; the **Archtificial** arch draws on and fills bottom-up before introducing **Discro + GridWork**.
2. **Act 1 · Discovery (`< 5 ms` AST Scan + Horizons):** Ingests `basf-chemical-prod.tfstate` with zero LLM tokens, maps 5 TOGAF As-Is assets + Tier-1 regulatory citations (`osha.gov`, `echa.europa.eu`, `nist.gov`), plots McKinsey `H1` / `H2` / `H3` + Michael Nygard `ADR-002`.
3. **1-Click Handoff (`discroContext`):** OS cursor clicks `"Synthesize H2 in GridWork Studio"` and magic-moves the active horizon straight into GridWork with zero manual redrawing.
4. **Act 2 · Compiler, Compliance & Multi-Cloud:** Sweeps the 4-stage Neuro-Symbolic Compiler, validates deterministic Rules `R1–R13`, enforces `SOC 2` / `HIPAA` / `PDPA` (`Security: A+`), and pivots across `GCP`, `AWS`, and `Azure` surfacing `17%` SKU arbitrage savings (`GCP $643/mo` vs `AWS $775/mo`).
5. **Act 3 · Flight Simulator:** Ramps `M/M/c` queueing load (`500 → 2,500 → 10k QPS`), flags Cloud SQL at its `2,400 QPS` safe ceiling, and blocks an `OWASP LLM01` probe at `Cloud DLP`.
6. **Act 4 · SpecOps & Exports + Ending:** Zero-LLM `COCOMO II` WBS (`54 SP`, `60%` IaC reuse, `8/8` ARB Scorecard) fans out `main.tf`, `.drawio`, `ADR-002.md`, and Executive PDFs, resolving cleanly onto `"Deterministic by design."` + unified lockup.

## Engineering Lessons Rolled Directly Into Fillmotion v2.0

Building this 52-second film on a 2-vCPU cloud VM uncovered every rough edge fixed cleanly in Fillmotion v2.0:

- **Native `--color-space bt709`:** Eliminated the `in_color_matrix=bt601` dark shift (`[21, 23, 18]` → `[23, 23, 20]`).
- **`doctor.ts` + Staged Adaptive Render (`--subframes auto`, `--only`):** Avoids 10-minute VM command timeouts during `prores_ks` and VP9 encoding without sacrificing 240 fps `tmix` on fast local workstations.
- **`scaffold.ts` Tailwind v4 Isolation:** Avoided upward CSS resolution errors outside `videos/` and offline font timeouts.
- **`-fps_mode vfr` (`sheets.ts`, `render.ts`):** Eliminated FFmpeg 8/9 `-vsync vfr` crashes.
- **`React.useId()` on SVG textures & cloud logos:** Fixed disappearing fills when multiple SVG components shared static `<defs>` IDs.
