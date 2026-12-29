# Changelog

## [0.4.0] — 2026-12-28

### Upgraded (Local-AI First Architecture)
- **Strict TypeScript migration (`tsconfig.json`, `tsc --noEmit`)**: Migrated entire codebase to `.ts`/`.tsx` with centralized contracts in `src/game/types.ts` (`strict: true`, `noUncheckedIndexedAccess: true`).
- **Single-source-of-truth headless `GameEngine` (`src/game/engine.ts`)**: Eliminated all duplicated state (`score`, `streak`, `blocks`) and prop drilling across `App`, `TowerScene`, `HUD`, and `GameOverlays` via `useSyncExternalStore` (`src/hooks/useGameStore.ts`) and typed `GameEvent`s.
- **Game Modes registry (`src/game/modes.ts`)**: Added `Zen`, `Classic`, and `Turbo` (2× score) modes alongside the `Classic` / `Neon` / `Sunset` theme registry, both selectable on the Title Screen and persisted via `src/game/storage.ts`.
- **Automated architectural guardrails (`scripts/verify-repo.mjs`)**: Hard-enforces <=240 lines/file, pure framework-free `src/game/`, centralized `localStorage`, and blocks R3F anti-patterns inside `npm run check`.
- **Vitest + headless full-game simulation tests**: Added `src/game/logic.test.ts` and `src/game/engine.test.ts` running end-to-end game playthroughs in Node.
- **Cline optimization**: Added `.clineignore` (excluding `package-lock.json` and `dist/`), split CSS into `src/styles/{base,hud,overlays}.css`, and added `docs/ARCHITECTURE.md`, `docs/UPGRADE_GUIDE.md`, and `docs/PROMPT_TEMPLATES.md`.

## [0.3.0] — 2026-12-28
- Added state reducer, theme registry, ESLint, and initial upgrade guide.

## [0.2.0] — 2026-12-28
- Fixed live block drop timing, alternating X/Z slicing, restart reset, R3F geometry scaling, camera/shadow tracking, pause, and score accumulation.

## [0.1.0] — 2026-12-27
- Initial 3D Tower Builder prototype.