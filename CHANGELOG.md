# Changelog

## [0.3.0] — 2026-12-28

### Improved (Local AI Upgradability)
- **Explicit state machine**: Replaced loose `started`/`over`/`paused` booleans with a pure, unit-tested `gameReducer` and `PHASES` enum (`src/game/reducer.js`, `src/game/reducer.test.js`).
- **Data-driven theme registry**: Added `src/game/themes.js` (`Classic`, `Neon`, `Sunset`) with a Title Screen theme picker as a clean 1-file extension pattern.
- **Centralized persistence**: Consolidated all `localStorage` access into `src/game/storage.js`.
- **Smaller modules (<200 lines each)**: Extracted `src/components/SceneEnvironment.jsx` and `src/hooks/useGameControls.js`, cutting `App.jsx` and `TowerScene.jsx` down significantly.
- **Automated safety net (`npm run check`)**: Added lightweight ESLint (`eslint.config.js` with `react-hooks` + `no-undef`), expanded unit tests, and added `docs/UPGRADE_GUIDE.md` + updated `.clinerules`.

## [0.2.0] — 2026-12-28

### Fixed
- **Live block drop position**: `MovingBlock` writes its live per-frame position to a shared ref read by `resolveDrop()`.
- **Alternating X/Z slicing geometry**: Exact overlap center (`prevCenter + diff / 2`) and accurately sized overhang pieces.
- **Restart, pause, camera & shadows**: Clean remount on restart, pause freezing, height-tracking camera rig with non-drifting shake, and moving key light.
- **Three.js geometry & colors**: Shared unit `BoxGeometry` with mesh `scale` and per-block materials.
- **Score, stats & offline reliability**: Proper score accumulation, accurate Blocks Built count, immediate Game Over stats with 400ms cooldown, and removal of external CDN HDR fetch.

## [0.1.0] — 2026-12-27

### Added
- Initial 3D Tower Builder prototype.