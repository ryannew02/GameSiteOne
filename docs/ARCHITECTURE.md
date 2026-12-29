# Architecture Overview

## Single Source of Truth
All gameplay state lives in **one** headless, framework-free engine (`src/game/engine.ts`). React components never duplicate `score`, `blocks`, or `streak`—they read directly via `useGameSnapshot()` (`useSyncExternalStore`) and call typed methods on `gameEngine`.

```mermaid
flowchart LR
  Input["Canvas Tap / Keyboard / Buttons"] --> Engine["gameEngine (src/game/engine.ts)"]
  Moving["MovingBlock useFrame (60fps)"] -- "setLiveMovingPos() (no React re-render)" --> Engine
  Engine -- "pure math" --> Logic["resolveDrop() (src/game/logic.ts)"]
  Engine -- "persistence" --> Storage["storage (src/game/storage.ts)"]
  Engine -- "useGameSnapshot()" --> UI["HUD / GameOverlays / TowerScene"]
  Engine -- "typed GameEvent" --> FX["Audio / Shake / Perfect Toast"]
```

## Layer Boundaries (Enforced by `npm run verify`)
1. **`src/game/` (Pure Domain — zero React, zero Three.js)**
   - `types.ts`: Every shared interface, union, and event contract.
   - `constants.ts`: Dimensions, camera, and base scoring constants.
   - `themes.ts` / `modes.ts`: Data-driven registries for themes and game modes.
   - `storage.ts`: The **only** file allowed to touch `localStorage`.
   - `logic.ts`: Pure drop/slice/combo/scoring math.
   - `engine.ts`: Stateful headless controller + typed `GameEvent` emitter.
   - `audio.ts`: Event-driven Web Audio synthesizer.
2. **`src/hooks/` (Browser & React Glue)**
   - `useGameStore.ts`: `useSyncExternalStore` subscription.
   - `useGameControls.ts`: Keyboard shortcuts, tab auto-pause, restart cooldown, audio/shake/toast event listeners.
3. **`src/components/` (Thin Views)**
   - `TowerScene.tsx` / `SceneEnvironment.tsx` / `ScenePieces.tsx`: 3D rendering only.
   - `HUD.tsx` / `GameOverlays.tsx` / `ErrorBoundary.tsx`: UI only.
4. **`src/styles/` (Split CSS)**
   - `base.css`, `hud.css`, `overlays.css` — each under ~180 lines.
