# Copy-Paste Prompt Templates for Cline (Qwen3.6-35B-A3B)

Keep prompts **short, single-feature, and file-scoped** so Qwen stays sharp within its active-parameter budget and self-verifies via `npm run check`.

---

## Template 1: Add a New Theme
```text
Add a "<NAME>" visual theme (palette: <colors>).
Read only `src/game/types.ts` and `src/game/themes.ts`.
Follow `docs/UPGRADE_GUIDE.md` Recipe 1.
Run `npm run check` and fix any errors.
```

## Template 2: Add a New Game Mode
```text
Add a "<NAME>" game mode (<speed / tolerance / multiplier description>).
Read only `src/game/types.ts` and `src/game/modes.ts`.
Follow `docs/UPGRADE_GUIDE.md` Recipe 2.
Run `npm run check` and fix any errors.
```

## Template 3: Add a Gameplay Mechanic (Engine-First)
```text
Implement <MECHANIC> in two clean steps:
1. Update `src/game/types.ts`, `src/game/logic.ts`, `src/game/engine.ts`, and add simulation tests in `src/game/engine.test.ts`. Run `npm run check:fast`.
2. Wire the minimal UI/3D view in `<HUD.tsx or ScenePieces.tsx>`. Run `npm run check`.
Do not add props to `App.tsx`; read state via `useGameSnapshot()`.
```

## Template 4: Add a Visual Polish / 3D Effect
```text
Add <VISUAL EFFECT> when <EVENT> happens.
Read `src/game/types.ts`, `src/components/ScenePieces.tsx`, and `src/components/TowerScene.tsx`.
Use `UNIT_BOX` + `scale`, clamped `delta`, and freeze when `paused`.
Run `npm run check` and fix any errors.
```

## Template 5: Fix a Bug Safely
```text
Bug: <DESCRIBE SYMPTOM>.
1. Write a failing test reproducing this in `src/game/logic.test.ts` or `src/game/engine.test.ts` first.
2. Fix the root cause with minimal changes.
3. Run `npm run check` until all 5 gates pass.
```
