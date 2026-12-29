# Workflow: Add a New Feature Plugin

Follow these steps strictly in order:

1. **Orient in 1 call**: Run `npm run map` to inspect current files and exports.
2. **Scaffold**: Run `npm run new:feature <kebab-case-slug>`.
   This creates `src/features/<slug>/index.tsx`, `src/features/<slug>/<slug>.test.ts`, and registers the feature in `src/features/registry.ts`.
3. **Implement logic first**:
   - Read `src/game/featureTypes.ts` and `src/features/types.ts` if you need exact hook signatures.
   - Implement gameplay logic inside `src/features/<slug>/index.tsx` using `initialState`, `onRunStart`, `getSwingSpeedMultiplier`, `getScoreBonus`, `onEvent`, `ctx.playTone(...)`, and `ctx.storage.getJson/setJson(...)`.
   - Add headless simulation tests in `src/features/<slug>/<slug>.test.ts` using `createGameEngine(createMemoryStorage(), [myFeature])`.
   - Run `npm run check:fast` and confirm all tests pass.
4. **Add UI or 3D slots (if needed)**:
   - Add `HudSlot`, `TitleSlot`, `GameOverSlot`, or `SceneSlot` to the feature object (read state via `useFeatureState`).
   - If the feature needs styles, keep them small or place them in `src/features/<slug>/styles.css` and import inside `index.tsx`.
5. **Final gate**: Run `npm run check` and fix every error until all 5 gates pass.
