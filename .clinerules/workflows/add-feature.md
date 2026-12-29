# Workflow: Add a Feature Plugin to 3D Tower Builder

1. **Orient**: Run `npm run map tower-builder` (do not read other projects).
2. **Scaffold**: Run `npm run new:feature <kebab-case-slug>`.
   Creates `src/projects/tower-builder/features/<slug>/index.tsx`, `<slug>.test.ts`, and registers it in `src/projects/tower-builder/features/registry.ts`.
3. **Implement & test**:
   - Add logic hooks (`initialState`, `onRunStart`, `getSwingSpeedMultiplier`, `getScoreBonus`, `onEvent`) and optional UI/3D slots (`HudSlot`, `TitleSlot`, `GameOverSlot`, `SceneSlot`).
   - Test with `createGameEngine(createMemoryStorage(), [myFeature])`.
4. **Verify**: Run `npm run check` until all 5 gates pass.
