# Copy-Paste Prompt Templates for Cline (Qwen3.6-35B-A3B)

Tip: Always name the target project slug so Qwen zooms into ONLY that folder via `npm run map <slug>`.

---

## Template 1: Create a New Web App (e.g. RV Rental Website)
```text
/add-project
Scaffold a new "apps" project with `npm run new:project rv-rentals apps`.
Build an RV rental website inside `src/projects/rv-rentals/` with:
- Pure domain logic & catalog in `src/projects/rv-rentals/domain/` + Vitest tests
- Multi-page views using `{ subpath, navigate }` (listings with filters, RV detail + date/price calculator, booking confirmation)
- CSS scoped strictly under `.proj-rv-rentals`
Do not touch `src/projects/tower-builder/` or `src/platform/`.
Run `npm run check` and fix all errors.
```

## Template 2: Create a New Game in the Games Section
```text
/add-project
Scaffold a new "games" project with `npm run new:project <game-slug> games`.
Keep all game logic in `src/projects/<game-slug>/game/` with Vitest tests, and UI/canvas in `src/projects/<game-slug>/components/`.
Scope CSS to `.proj-<game-slug>`.
Run `npm run check` and fix all errors.
```

## Template 3: Create a Forum / Community Page
```text
/add-project
Scaffold a new "community" project with `npm run new:project forum community`.
Use `{ subpath, navigate }` for thread list (`/`), thread view (`/thread/<id>`), and new post (`/new`), with persistence via `src/projects/forum/storage.ts` and pure logic tests.
Run `npm run check` and fix all errors.
```

## Template 4: Upgrade an Existing Project Safely
```text
Working ONLY on project `<slug>`.
1. Run `npm run map <slug>` first (do not inspect other projects).
2. Implement <feature or change> inside `src/projects/<slug>/`.
3. Add or update Vitest tests inside `src/projects/<slug>/`.
4. Run `npm run check` until all 5 gates pass.
```
