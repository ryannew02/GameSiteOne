# Upgrade Guide (Cline + Qwen3.6-35B-A3B)

## Essential Commands
```bash
npm run map                                   # List all projects
npm run map <project-slug>                    # Zoom into ONE project only
npm run new:project <slug> <apps|games|community>  # Create isolated project
npm run new:feature <slug>                    # Add Tower Builder feature plugin
npm run check:fast                            # ~2s: guardrails + tsc + eslint + vitest
npm run check                                 # Full 5-gate check + production build
```

---

## Adding a Brand-New Project (RV Rental Site, New Game, Forum, etc.)
1. Run `npm run new:project rv-rentals apps` (or `games` / `community`).
2. Keep all code inside `src/projects/rv-rentals/`:
   - `manifest.ts` — title, icon, tagline, category, tags, lazy loader.
   - `domain/` — pure TypeScript data models, pricing/search/filtering logic, and tests (no React imports).
   - `components/` — focused UI components (<240 lines each).
   - `index.tsx` — uses `{ subpath, navigate }` props to route internal pages (e.g. `/`, `/rv/12`, `/bookings`).
   - `styles.css` — scoped strictly to `.proj-rv-rentals`.
3. Run `npx vitest run src/projects/rv-rentals` during development, and `npm run check` when done.

## Upgrading Existing 3D Tower Builder
- Run `npm run map tower-builder` first.
- Add a feature plugin: `npm run new:feature <slug>`
- Add a visual theme: edit `src/projects/tower-builder/game/themes.ts` (1 file)
- Add a game mode: edit `src/projects/tower-builder/game/modes.ts` (1 file)
