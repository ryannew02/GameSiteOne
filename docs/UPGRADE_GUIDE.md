# Upgrade Guide (Cline + Local AI)

Every common upgrade touches **1–3 small files** and is verified automatically by:
```bash
npm run check:fast   # ~2s: guardrails + tsc + eslint + vitest (great inner loop)
npm run check        # full gate: check:fast + vite production build
```

---

## Recipes

### 1. Add a Visual Theme (2 files)
1. Add the new ID to `ThemeId` in `src/game/types.ts`.
2. Add the theme entry to `THEMES` in `src/game/themes.ts`.
3. Run `npm run check`. The Title picker, lighting, sky, and block colors update automatically.

### 2. Add a Game Mode (2 files)
1. Add the new ID to `ModeId` in `src/game/types.ts`.
2. Add the mode config to `GAME_MODES` in `src/game/modes.ts`.
3. Run `npm run check`. The Title picker, speed ramp, snap tolerance, and score multiplier update automatically.

### 3. Add a New Sound Effect (2 files)
1. Add a new event variant to `GameEvent` in `src/game/types.ts` (or reuse an existing one).
2. Add a synth helper and switch case in `src/game/audio.ts`.
3. Emit the event in `src/game/engine.ts` and test it in `src/game/engine.test.ts`.
4. Run `npm run check`.

### 4. Add a Gameplay Mechanic (Power-up, Coins, Daily Target, etc.)
1. Add data fields to `GameSnapshot` / `GameEvent` in `src/game/types.ts`.
2. Implement pure math in `src/game/logic.ts` and unit-test in `src/game/logic.test.ts`.
3. Wire state transitions in `src/game/engine.ts` and simulate a full playthrough in `src/game/engine.test.ts`.
4. If persisted, add getter/setter to `GameStorage` (`types.ts` + `storage.ts`).
5. Render UI in `HUD.tsx` / `GameOverlays.tsx` or 3D meshes in `ScenePieces.tsx` / `TowerScene.tsx` using `useGameSnapshot()`.
6. Run `npm run check`.

### 5. Add a New 3D Effect (2 files)
1. Create a small component in `src/components/ScenePieces.tsx` (use `UNIT_BOX` + `scale={[w, h, d]}` and clamped `delta`, freeze when `paused`).
2. Render it in `src/components/TowerScene.tsx`.
3. Run `npm run check`.
