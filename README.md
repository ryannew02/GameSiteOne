# 3D Tower Builder

A fast, mobile-friendly 3D stacking game built with **TypeScript**, **React 19**, **React Three Fiber**, **Three.js**, and **Vite 7** — architected around **zero-core-touch feature plugins**, **1-file registries**, and **5-gate automated verification** for effortless upgrades using Cline + local models (e.g. Qwen3.6-35B-A3B).

## Quick Start

```bash
npm install
npm run dev                  # Start dev server on http://localhost:5173
npm run map                  # Compact repo + export index (~40 lines) for AI orientation
npm run new:feature <slug>   # Scaffold & register a tested feature plugin in 1 command
npm run check:fast           # ~2s gate: verify + tsc + eslint + vitest
npm run check                # Full 5-gate verification (+ production Vite build)
```

## Extensibility for Local AI Agents

| Future Upgrade | What You Touch | Core Files Edited |
|---|---|---|
| New gameplay feature, power-up, HUD widget, or 3D FX | `npm run new:feature <slug>` → `src/features/<slug>/` | **0** |
| New visual theme | `src/game/themes.ts` | **0** |
| New game mode / difficulty | `src/game/modes.ts` | **0** |
| Custom SFX in a feature | `ctx.playTone(...)` | **0** |
| Feature persistence | `ctx.storage.getJson/setJson(...)` | **0** |

## Built-In Cline Workflows & Rules
- `.clinerules/` — Modular orientation, extension-point, and guardrail rules
- `.clinerules/workflows/` — Slash workflows (`/add-feature`, `/add-theme`, `/add-mode`, `/fix-bug`)
- `.clineignore` — Excludes `package-lock.json` and `dist/` from Cline's context window
- `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/UPGRADE_GUIDE.md`, `docs/PROMPT_TEMPLATES.md`
