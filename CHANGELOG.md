# Changelog

## [0.2.0] — 2026-12-28

### Fixed
- **Live block drop position**: `MovingBlock` now writes its live per-frame position to a shared ref read by `resolveDrop()`, so tap timing accurately determines placement, slicing, and misses.
- **Alternating X/Z slicing geometry**: Slicing now alternates between X and Z layers, places the trimmed block at the exact overlap center (`prevCenter + diff / 2`), and drops accurately sized overhang pieces.
- **Restart reset**: Remounting `TowerScene` via `gameKey` cleanly resets the tower, streak, camera, and moving block on Play Again.
- **Three.js geometry & colors**: Replaced ignored `args` on `<primitive>` with shared unit `BoxGeometry` + mesh `scale={[w, h, d]}`; gave each tower block its own material so the HSL gradient renders properly.
- **Camera tracking & shake**: `CameraRig` smoothly follows tower height with non-drifting additive shake; directional key light follows tower height so shadows never clip.
- **Pause & frame-rate independence**: `MovingBlock`, `FallingPiece`, and `PerfectPulse` now use clamped `delta` time and freeze cleanly while paused; keyboard `Space`/`Enter` respects pause and restarts on Game Over.
- **Score, stats & cooldown**: Score accumulates across perfect bonuses instead of resetting on non-perfect drops; "Blocks Built" tracks actual blocks placed; Game Over immediately shows stats, persists `bestScore`, and animates a real 400ms restart cooldown.
- **Offline reliability**: Removed external CDN `<Environment preset="city" />` fetch in favor of local 3-point lighting; wrapped all `localStorage` and `AudioContext` access in `try/catch`.

### Refactored
- Split monolithic `src/App.jsx` (837 lines) into focused `<180`-line modules under `src/game/` and `src/components/`.
- Added zero-dependency unit tests (`npm test`) in `src/game/logic.test.js`.
- Added `.clinerules` with architecture map and R3F guardrails for Cline + local models.
- Added Vite vendor chunking for `three` and `@react-three/*`.

## [0.1.0] — 2026-12-27

### Added
- Initial 3D Tower Builder prototype with Title, Pause, and Game Over screens, Web Audio SFX, combo glow, camera shake, and mobile CSS.