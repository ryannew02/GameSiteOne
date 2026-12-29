# 3D Tower Builder

A fast, mobile-friendly 3D stacking game built with React, React Three Fiber, Three.js, and Vite — structured in small, testable modules for easy iteration with local AI coding agents (e.g. Cline + Qwen).

## Quick Start

```bash
npm install
npm run dev      # Start dev server on http://localhost:5173
npm run check    # Run ESLint + unit tests + production build
npm run lint     # Run ESLint (catches undefined vars & hook bugs)
npm test         # Run unit tests for game math, state machine & themes
npm run build    # Production build into dist/
npm run preview  # Preview production build
```

## Controls

- **Tap / Click / Space / Enter** — Start, drop block, or restart after Game Over
- **⏸ button / P / Escape** — Pause or resume
- **🔊 / 🔇 button** — Toggle synthesized Web Audio SFX
- **Title Theme Picker** — Switch between Classic, Neon, and Sunset themes

## Project Structure

```text
docs/
└── UPGRADE_GUIDE.md          # Step-by-step recipes for adding features
src/
├── App.jsx                   # Thin top-level coordinator
├── index.css                 # Responsive mobile-safe styling
├── hooks/
│   └── useGameControls.js    # Keyboard shortcuts, auto-pause, restart cooldown
├── game/
│   ├── constants.js          # Tunable dimensions, speed, scoring
│   ├── themes.js             # Data-driven visual theme registry
│   ├── storage.js            # Safe localStorage wrapper
│   ├── reducer.js            # Pure lifecycle state machine (PHASES)
│   ├── reducer.test.js       # Unit tests for reducer & themes
│   ├── logic.js              # Pure stacking, slicing, combo & score math
│   ├── logic.test.js         # Unit tests for game math
│   └── audio.js              # Web Audio synth
└── components/
    ├── SceneEnvironment.jsx  # DynamicBackground, CameraRig, SceneLights
    ├── ScenePieces.jsx       # Platform, Tower, MovingBlock, FallingPiece, PerfectPulse
    ├── TowerScene.jsx        # 3D game loop
    ├── HUD.jsx               # Score, streak badge, pause/mute controls
    ├── GameOverlays.jsx      # Title, Pause, Game Over, WebGL-lost overlays
    └── ErrorBoundary.jsx     # Error boundary fallback
```

See [docs/UPGRADE_GUIDE.md](docs/UPGRADE_GUIDE.md) and `.clinerules` for feature extension recipes.
