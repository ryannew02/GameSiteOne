# Changelog

## [0.6.0] — 2026-12-28

### Converted to Multi-Project Web Platform (Cline-Safe Isolation)
- **Platform Shell (`src/platform/`)**: Added hash router (`#/`, `#/games`, `#/apps`, `#/community`, and nested project `subpath` routing), Home Hub, Category pages, sticky nav bar, fullscreen Back pill, lazy `React.lazy()` code-splitting per project, and per-project `ProjectErrorBoundary`.
- **Isolated Project Sandboxes (`src/projects/<slug>/`)**: Moved **3D Tower Builder** into `src/projects/tower-builder/` with CSS scoped under `.tb-root` so normal webpages scroll and select text cleanly.
- **1-Command Project Scaffolder**: Added `npm run new:project <slug> [games|apps|community]` (`scripts/new-project.mjs`).
- **Scoped AI Repo Map**: Upgraded `npm run map` to show a compact hub overview and `npm run map <slug>` to zoom into a single project.
- **Cross-Project Isolation Firewalls**: Upgraded `scripts/verify-repo.mjs` to block cross-project imports, non-lazy project imports in `platform/registry.ts`, global `html`/`body` CSS bleed inside projects, and unregistered project folders.
- **Cline Workflows**: Added `/add-project` workflow and updated `.clinerules/`, `AGENTS.md`, and docs.

## [0.5.0] — 2026-12-28
- Added mid-round restart (`↻` HUD button + `R` key), Pause & Settings menu, Return to Title, zero-core-touch Tower Builder feature plugin system, and 5-gate verification.

## [0.4.0] — 2026-12-28
- Migrated to strict TypeScript, single-source-of-truth headless `GameEngine`, Vitest, split CSS, and `.clineignore`.