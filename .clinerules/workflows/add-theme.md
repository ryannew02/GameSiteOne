# Workflow: Add a Visual Theme (1-File Change)

1. Read `src/game/themes.ts`.
2. Add a new entry to `THEMES` matching `ThemeDefinition` (`id`, `label`, `platformColor`, `rimLightColor`, `hemiSkyColor`, `hemiGroundColor`, `skyBaseHue`, `skySaturation`, `skyLightness`, `blockColor(idx)`).
3. Do NOT edit `types.ts`, `GameOverlays.tsx`, or `TowerScene.tsx` — they pick up the new theme automatically.
4. Run `npm run check` until all 5 gates pass.
