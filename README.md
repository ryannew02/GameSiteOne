# Project Hub — Multi-Project Web Platform

A modular web platform hosting **isolated web applications, playable React/3D games, and community pages** under one roof — engineered with strict cross-project isolation so local AI agents (**Cline + Qwen3.6-35B-A3B**) can build and upgrade any project without ever getting confused or breaking another project.

## Quick Start

```bash
npm install
npm run dev                                        # http://localhost:5173
npm run map                                        # High-level hub overview
npm run map tower-builder                          # Zoom into ONE project only
npm run new:project rv-rentals apps                # Scaffold isolated Web App
npm run new:project snake-3d games                 # Scaffold isolated Game
npm run new:project forum community                # Scaffold isolated Community page
npm run check:fast                                 # ~2s: guardrails + tsc + eslint + vitest
npm run check                                      # Full 5-gate verification + Vite build
```

## Hosted Sections

- **🎮 Games (`#/games`)** — Playable fullscreen games (includes **3D Tower Builder** at `#/games/tower-builder`)
- **🚀 Web Apps (`#/apps`)** — Multi-page interactive web apps (e.g. RV rentals, tools, portfolios)
- **💬 Community (`#/community`)** — Forums, discussion boards, and social pages

## Why Cline Won't Get Confused

1. **Strict Sandbox Isolation**: Every project lives in `src/projects/<slug>/`. `scripts/verify-repo.mjs` blocks cross-project imports and global `html`/`body` CSS bleed.
2. **Scoped Context (`npm run map <slug>`)**: Qwen inspects ONLY the project it is working on instead of burning tokens across unrelated projects.
3. **Lazy Code-Splitting**: Heavy libraries like Three.js only download when you open a 3D game — normal webpages stay lightweight and fast.
4. **Built-In Sub-Routing (`{ subpath, navigate }`)**: Full multi-page websites (listings, detail pages, forum threads) work out of the box on any static host via hash URLs.
5. **Per-Project Error Isolation**: If a work-in-progress project crashes, `ProjectErrorBoundary` keeps the rest of the Hub live with a 1-click **← Back to Hub** button.

See [AGENTS.md](AGENTS.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/UPGRADE_GUIDE.md](docs/UPGRADE_GUIDE.md), and [docs/PROMPT_TEMPLATES.md](docs/PROMPT_TEMPLATES.md).
