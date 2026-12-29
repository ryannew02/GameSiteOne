# Upgrade Guide (Cline + Qwen3.6-35B-A3B)

Every common upgrade touches **0 core files** and is verified automatically by:
```bash
npm run map          # 1-call repo & export index (~40 lines)
npm run check:fast   # ~2s: guardrails + tsc + eslint + vitest
npm run check        # full gate: check:fast + vite production build
```

---

## Extension Recipes (Zero Core Edits)

### 1. Add a New Gameplay Feature, Power-Up, HUD Widget, or 3D Effect
1. Run `npm run new:feature <slug>` (e.g. `npm run new:feature slow-mo`).
   - Creates `src/features/<slug>/index.tsx`, `src/features/<slug>/<slug>.test.ts`, and registers it in `src/features/registry.ts`.
2. Implement logic hooks (`initialState`, `onRunStart`, `getSwingSpeedMultiplier`, `getScoreBonus`, `onEvent`) and optional UI/3D slots (`HudSlot`, `TitleSlot`, `GameOverSlot`, `SceneSlot`) inside `src/features/<slug>/index.tsx`.
   - Need custom sound? Call `ctx.playTone({ freq: 880, endFreq: 1320, duration: 0.14 })`.
   - Need persistence? Call `ctx.storage.getJson('my_key', fallback)` / `ctx.storage.setJson('my_key', val)`.
   - Need state in a React/3D slot? Call `useFeatureState('<slug>', INITIAL_STATE)`.
3. Add headless tests in `src/features/<slug>/<slug>.test.ts` and run `npm run check`.

### 2. Add a Visual Theme (1 File Only)
1. Add an entry to `THEMES` in `src/game/themes.ts`.
2. Run `npm run check`.

### 3. Add a Game Mode (1 File Only)
1. Add an entry to `GAME_MODES` in `src/game/modes.ts`.
2. Run `npm run check`.

### 4. Using Cline Slash Workflows
In Cline, invoke the built-in workflows under `.clinerules/workflows/`:
- `/add-feature`
- `/add-theme`
- `/add-mode`
- `/fix-bug`
