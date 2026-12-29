# Architecture Overview

## Single Source of Truth + Pluggable Features
All state lives in one headless `gameEngine` (`src/game/engine.ts`). Future features plug into `src/features/` without editing core files (`App.tsx`, `TowerScene.tsx`, `HUD.tsx`, `GameOverlays.tsx`, `engine.ts`, `audio.ts`, or `storage.ts`).

```mermaid
flowchart LR
  Input["Canvas Tap / Keyboard / Buttons"] --> Engine["gameEngine (src/game/engine.ts)"]
  Moving["MovingBlock useFrame (60fps)"] -- "setLiveMovingPos()" --> Engine
  Engine -- "pure math" --> Logic["resolveDrop() (src/game/logic.ts)"]
  Engine -- "hooks & featureState" --> Plugins["Feature Plugins (src/features/registry.ts)"]
  Engine -- "useGameSnapshot()" --> UI["HUD / GameOverlays / TowerScene"]
  Plugins -- "auto-mounted FeatureSlots" --> UI
```

## Layer Boundaries (Enforced by `npm run verify`)
1. **`src/game/` (Pure Domain — zero React, zero Three.js)**
   - `types.ts`, `featureTypes.ts`, `engineTypes.ts`: All shared TypeScript contracts.
   - `themes.ts` & `modes.ts`: 1-file data-driven registries (`satisfies`).
   - `storage.ts`: Centralized `localStorage` + generic `getJson`/`setJson` for features.
   - `logic.ts`, `featureRunner.ts`, `engine.ts`: Headless engine runnable in Node/Vitest.
   - `audio.ts`: Event-driven Web Audio + reusable `playTone()` primitive for features.
2. **`src/features/` (Zero-Core-Touch Extension Layer)**
   - `types.ts`, `registry.ts`, `FeatureSlots.tsx`: Auto-mounts `HudSlot`, `TitleSlot`, `GameOverSlot`, and `SceneSlot`.
   - Each new feature lives in `src/features/<slug>/` (created via `npm run new:feature <slug>`).
3. **`src/components/` & `src/components/pieces/` (Thin Views)**
   - Small, single-component files (~20–160 lines each) reading from `useGameSnapshot()`.
4. **`src/styles/` (Split CSS)**
   - `base.css`, `hud.css`, `overlays.css`.
