# 3D Tower Builder

A fast, mobile-friendly 3D stacking game built with React, Three.js, and Vite.

## Quick Start

```bash
# Install dependencies
npm install

# Start the dev server (localhost:5173)
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

## Tech Stack

- **Vite 7** — instant dev server, optimized builds
- **React 19** — UI and game state
- **React Three Fiber + Drei** — 3D rendering
- **Three.js** — graphics engine

## Deployment

The project is configured for public hosting:

- `vite.config.js` exposes the server on `0.0.0.0:5173` with `allowedHosts: true`
- Run `npm run build` to produce a static `dist/` folder ready for any static host (Netlify, Vercel, GitHub Pages, etc.)

## Git Setup (ryannew02)

```bash
cd /home/ryanj/projects/GameSiteOne
git init
git remote add origin git@github.com:ryannew02/TowerBuilder3D.git
git branch -M main
git add .
git commit -m "Initial commit: 3D Tower Builder game"
git push -u origin main
```
