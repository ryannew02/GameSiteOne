# Architecture Overview — Multi-Project Web Platform

## Strict Project Isolation
Each project lives in its own sandbox under `src/projects/<slug>/` and is lazy-loaded by a thin Platform Shell (`src/platform/`). Projects **cannot** import from each other and **cannot** leak global CSS (`html`/`body` scroll locks).

```mermaid
flowchart TD
  Shell["src/platform/PlatformShell.tsx (Hash Router + Nav + ErrorBoundary)"]
  Shell --> Home["#/ Home Hub"]
  Shell --> Cat["#/games, #/apps, #/community"]
  Shell -- "React.lazy()" --> TB["src/projects/tower-builder/ (Fullscreen 3D Game)"]
  Shell -- "React.lazy() + subpath" --> RV["src/projects/<your-web-app>/ (e.g. RV Rentals)"]
  Shell -- "React.lazy() + subpath" --> Forum["src/projects/<your-forum>/ (e.g. Community Forum)"]
```

## Automated Isolation Firewalls (`scripts/verify-repo.mjs`)
1. **No cross-project imports**: `src/projects/<A>/` cannot import from `src/projects/<B>/`.
2. **Mandatory lazy code-splitting**: `src/platform/registry.ts` may only import `manifest.ts` from each project—heavy deps like Three.js never load on normal webpages.
3. **CSS isolation**: Project CSS must be scoped (`.proj-<slug>` / `.tb-root`), never global `html`/`body`.
4. **Compact files (≤ 240 lines)**, pure `game/` or `domain/` folders, centralized `storage.ts`, and zero `: any` / `@ts-ignore` escapes.
