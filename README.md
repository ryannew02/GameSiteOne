# 3D Tower Builder

A fast, mobile-friendly 3D stacking game built with React, React Three Fiber, Three.js, and Vite.

## Quick Start

```bash
npm install
npm run dev      # Start dev server on http://localhost:5173
npm test         # Run core game logic unit tests
npm run build    # Production build into dist/
npm run preview  # Preview production build
```

## Controls

- **Tap / Click / Space / Enter** — Start, drop block, or restart after Game Over
- **⏸ button / P / Escape** — Pause or resume
- **🔊 / 🔇 button** — Toggle synthesized Web Audio SFX

## Project Structure

```text
src/
├── App.jsx                   # Top-level game state & input wiring
├── index.css                 # Responsive mobile-safe styling
├── game/
│   ├── constants.js          # Tunable dimensions, speed, scoring, colors
│   ├── logic.js              # Pure stacking, slicing, combo, and score math
│   ├── logic.test.js         # Fast Node unit tests (`npm test`)
│   └── audio.js              # Web Audio synth & mute persistence
└── components/
    ├── TowerScene.jsx        # 3D lighting, CameraRig, and game loop
    ├── ScenePieces.jsx       # Platform, Tower, MovingBlock, FallingPiece, PerfectPulse
    ├── HUD.jsx               # Score, streak badge, pause/mute controls
    ├── GameOverlays.jsx      # Title, Pause, Game Over, WebGL-lost overlays
    └── ErrorBoundary.jsx     # Error boundary fallback
```

## Tech Stack

- **Vite 7** — Dev server and production bundling (split vendor chunks)
- **React 19** — UI and game state
- **React Three Fiber + Drei + Three.js** — 3D rendering
- **Node `node:test`** — Zero-dependency unit tests for game math
