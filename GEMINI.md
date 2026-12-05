# Fillmotion (Antigravity & Gemini Product Film Skill)

This repository provides the **`fillmotion`** Agent Skill at [`skills/fillmotion/SKILL.md`](skills/fillmotion/SKILL.md) for creating showreel-grade product films in code with [Remotion](https://www.remotion.dev), built directly from the target product's own design system, real components, brand tokens, and music.

## When Creating a Product Film

1. Read `skills/fillmotion/SKILL.md` first before designing or writing any scene code.
2. Follow all non-negotiables:
   - **Their design wins** (`videos/BRAND.md` overrides skill defaults).
   - **Ask, don't assume** (discovery first, then structured interview via `ask_question` in Antigravity or concise numbered questions in Gemini CLI).
   - **Every frame is a pure function of `t`** (no CSS transitions/keyframes, timers, or unseeded state).
   - **Measure, never guess** (beat grids from audio via `beats.py`, DOM target boxes via `stills.ts --debug` + `TargetLog`, decoded pixels via `verify.py`).
   - **Verify visually** by inspecting stills and contact sheets directly before delivering.
