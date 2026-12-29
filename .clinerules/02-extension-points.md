# Extension Points (Touch Minimal Files)

Use the built-in extension points for every new feature:

| Goal | Command / File(s) to Touch | Core Files Touched |
|---|---|---|
| **New gameplay feature, power-up, HUD badge, or 3D FX** | Run `npm run new:feature <slug>`, edit `src/features/<slug>/index.tsx` & `<slug>.test.ts` | **0** (auto-registered in `src/features/registry.ts`) |
| **New visual theme** | Add an entry to `THEMES` in `src/game/themes.ts` | **0** |
| **New game mode / difficulty** | Add an entry to `GAME_MODES` in `src/game/modes.ts` | **0** |
| **Custom sound effect inside a feature** | Call `ctx.playTone({ freq, endFreq, duration, type })` | **0** |
| **Persist feature data** | Call `ctx.storage.getJson(key, fallback)` / `ctx.storage.setJson(key, val)` | **0** |
| **Read feature state in UI/3D slot** | Call `useFeatureState(id, fallback)` from `src/hooks/useGameStore.ts` | **0** |

## Available `GameFeature` Hooks & Slots
- Logic hooks: `initialState`, `onRunStart(ctx)`, `getSwingSpeedMultiplier(ctx)`, `getScoreBonus(ctx, res)`, `onEvent(event, ctx)`
- UI / 3D slots (auto-mounted): `HudSlot`, `TitleSlot`, `GameOverSlot`, `SceneSlot`
