# Orientation & Token Discipline

1. At the start of any task, run `npm run map` ONCE to see every file, line count, and export symbol (~40 lines) instead of scanning the codebase.
2. Read only the 1–3 files relevant to your task. Never read `package-lock.json` or `dist/`.
3. Prefer adding new functionality through the **extension points** in `02-extension-points.md` instead of modifying core files (`App.tsx`, `TowerScene.tsx`, `HUD.tsx`, `GameOverlays.tsx`, `engine.ts`).
4. Keep every edit minimal, strictly typed, and verified with `npm run check`.
