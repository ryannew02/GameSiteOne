# 3D Tower Builder

A fast, mobile-friendly 3D stacking game built with **TypeScript**, **React 19**, **React Three Fiber**, **Three.js**, and **Vite 7** — engineered specifically to be cleanly upgradable by local AI coding agents (e.g., Cline + Qwen3.6-35B-A3B).

## Quick Start

```bash
npm install
npm run dev         # Start dev server on http://localhost:5173
npm run check:fast  # ~2s inner loop: guardrails + tsc + eslint + vitest
npm run check       # Full 5-gate verification (+ production Vite build)
npm run preview     # Preview production build
```

## Controls & Modes

- **Tap / Click / Space / Enter** — Start, drop block, or restart after Game Over
- **⏸ / P / Escape** — Pause or resume
- **🔊 / 🔇** — Toggle synthesized Web Audio SFX
- **Game Modes** (`src/game/modes.ts`) — **Zen**, **Classic**, **Turbo** (2× score)
- **Visual Themes** (`src/game/themes.ts`) — **Classic**, **Neon**, **Sunset**

## Why This Repo Is Local-AI Friendly

1. **Strict TypeScript (`tsc --noEmit`)** with centralized contracts in `src/game/types.ts` — catches typos, bad props, and missing fields immediately.
2. **Single-Source-of-Truth Headless `GameEngine`** (`src/game/engine.ts`) — zero duplicated state between React and Three.js, zero prop drilling (`App.tsx` is ~60 lines), and full end-to-end game playthroughs tested headlessly in Vitest.
3. **Data-Driven Extension Registries** — add themes (`themes.ts`), game modes (`modes.ts`), or SFX (`audio.ts`) in 1–2 files.
4. **Automated Architectural Guardrails** (`scripts/verify-repo.mjs`) — fails fast if a file exceeds 240 lines, if `src/game/` imports React/Three, or if known R3F anti-patterns appear.
5. **Token-Budget Discipline** — `.clineignore` excludes `package-lock.json` and `dist/`, every source file stays compact, and `docs/PROMPT_TEMPLATES.md` + `docs/UPGRADE_GUIDE.md` provide copy-pasteable recipes.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/UPGRADE_GUIDE.md](docs/UPGRADE_GUIDE.md), and [docs/PROMPT_TEMPLATES.md](docs/PROMPT_TEMPLATES.md).
