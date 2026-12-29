# Local AI Upgrade Guide (Cline + Qwen)

This codebase is structured so every common feature upgrade touches only **1–3 small files** and can be verified immediately with:

```bash
npm run check
```

(`npm run check` runs ESLint + all unit tests + Vite production build.)

---

## Upgrade Recipes

### 1. Add a New Visual Theme (1 file)
1. Open `src/game/themes.js`.
2. Add a new entry to `THEMES` (copy `neon` or `sunset`, set `id`, `label`, colors, and `blockColor(idx)`).
3. Run `npm run check`. The Title Screen theme picker and 3D scene update automatically.

### 2. Tune Gameplay Speed, Scoring, or Block Size (1 file)
1. Open `src/game/constants.js` and edit `C`.
2. Run `npm run check` to verify tests still pass (update expectations in `src/game/logic.test.js` if thresholds changed).

### 3. Add a New Gameplay Mechanic (e.g., Difficulty Modes, Power-ups, Moving Bonus)
1. Put pure rules & math in `src/game/logic.js` (no React/Three.js imports).
2. Add unit tests for the new math in `src/game/logic.test.js`.
3. If the feature needs app-level state (e.g., `difficulty`, `coins`, `slowMoLeft`), add the field and action to `src/game/reducer.js` + a test in `src/game/reducer.test.js`.
4. If persisted across reloads, add a getter/setter to `src/game/storage.js`.
5. Wire visuals in `src/components/TowerScene.jsx` / `ScenePieces.jsx` and UI in `HUD.jsx` / `GameOverlays.jsx`.
6. Run `npm run check`.

### 4. Add a New Sound Effect (1 file + call site)
1. Export a new `playXxx()` function in `src/game/audio.js` (guard with `if (muted) return` and `const ctx = ensureAudio(); if (!ctx) return`).
2. Call it from `src/App.jsx` inside the matching event handler.
3. Run `npm run check`.

### 5. Add a New 3D Effect (2 files)
1. Add a small component in `src/components/ScenePieces.jsx` using `UNIT_BOX` + `scale={[w, h, d]}` and clamped `delta` in `useFrame` (freeze when `paused` is true).
2. Mount it inside `src/components/TowerScene.jsx`.
3. Run `npm run check`.

---

## Prompting Tips for Local Models
- Ask for **one feature per prompt** and name the target file(s) from the recipes above.
- Keep edits scoped: never ask the model to rewrite `App.jsx` or `TowerScene.jsx` from scratch when only `logic.js` or `themes.js` needs changes.
- Always end prompts with: *"Run `npm run check` and fix any lint, test, or build errors."*
