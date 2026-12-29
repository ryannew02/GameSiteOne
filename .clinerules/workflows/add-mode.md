# Workflow: Add a Game Mode (1-File Change)

1. Read `src/game/modes.ts`.
2. Add a new entry to `GAME_MODES` matching `GameModeDefinition` (`id`, `label`, `description`, `baseSpeed`, `speedStep`, `maxSpeedMult`, `perfectThreshold`, `comboThreshold`, `comboExpansion`, `scoreMultiplier`).
3. Do NOT edit `types.ts`, `GameOverlays.tsx`, or `engine.ts` — they pick up the new mode automatically.
4. Run `npm run check` until all 5 gates pass.
