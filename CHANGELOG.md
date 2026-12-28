# Changelog

## [0.1.0] — 2026-12-27

### Added
- **Title screen** with auto-rotating 3D tower and animated PLAY button
- **Pause overlay** with manual toggle (⏸ button) and auto-pause on `document.visibilitychange` (app backgrounded)
- **Game Over screen** with compact stats grid (Final Score, Best Score, Max Combo, Blocks Built), tap-to-restart, and 400ms cooldown bar with animated progress fill
- **localStorage best-score tracking** — survives page refresh
- **Web Audio sound effects** — synthesized slice swoosh, place chime, perfect sparkle, and game-over descending tone (no external assets)
- **Mute toggle** (🔊/🔇) persisted to localStorage
- **Combo system** — 3+ consecutive perfects expand the next block and trigger a golden glow pulse on the tower
- **Floating "PERFECT! +5" indicator** with scale/fade animation
- **Camera shake** on heavy slices and game over (respects `prefers-reduced-motion`)
- **Dynamic background color** that shifts hue every 10 blocks
- **Speed ramp** — block swing speed increases with tower height, capped at 2.8×

### Optimized (Mobile 60 FPS)
- **Falling piece cleanup** — `FallingPiece`, `PerfectIndicator`, and `Platform` now memoize their Three.js geometries via `useMemo` and dispose both geometry and material on unmount via `useEffect` cleanup, preventing GPU memory leaks during long sessions
- **`MovingBlock` callback stability** — `done` and `onDrop` props held in `useRef` so the click handler's `useCallback` has an empty dependency array and never recreates
- **`Tower` glow geometry memoized** — combo-glow box geometry created once instead of every render
- **Device pixel ratio capped** — `dpr={[1, 2]}` prevents mobile HiDPI screens from rendering at 2.5–3× (up to 56% fewer pixels)
- **Shadow maps reduced** — 2048² → 1024² (75% fewer shadow map texels)
- **GPU power preference** — `powerPreference: 'high-performance'` on the GL context
- **Dead state removed** — eliminated unused `currentCombo` React state

### Hardened
- **React Error Boundary** — wraps the entire App; catches WebGL context-lost errors and displays a styled recovery overlay with a refresh button
- **Mobile-hardened CSS** — `touch-action: none`, `user-select: none`, `env(safe-area-inset-*)` for notched devices, glassmorphism overlays with `backdrop-filter`

### Configuration
- **Vite dev server** — `host: '0.0.0.0'`, `port: 5173`, `allowedHosts: true`