# AGENTS.md — 3D Tower Builder

Quick guide for any AI coding agent (Cline, Qwen, Cursor, Antigravity, etc.).

## 1. Orient Fast
```bash
npm run map          # Compact file, line-count, and export index (~40 lines)
```

## 2. Extend Without Touching Core Files
- **New gameplay/UI/3D feature**: `npm run new:feature <slug>` → edit `src/features/<slug>/index.tsx` + `<slug>.test.ts`
- **New visual theme**: edit `src/game/themes.ts` (1 file)
- **New game mode**: edit `src/game/modes.ts` (1 file)
- **Custom SFX inside a feature**: `ctx.playTone({ freq, endFreq, duration })`
- **Persist feature data**: `ctx.storage.getJson(key, fallback)` / `ctx.storage.setJson(key, val)`

## 3. Verify Everything
```bash
npm run check:fast   # ~2s: guardrails + tsc + eslint + vitest
npm run check        # full gate: check:fast + vite build
```

See `.clinerules/` and `docs/UPGRADE_GUIDE.md` for full rules and recipes.
