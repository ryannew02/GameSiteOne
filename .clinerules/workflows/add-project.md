# Workflow: Add a New Project (Web App, Game, or Community Page)

Follow these steps strictly in order:

1. **Choose category**:
   - `apps` — full web apps / sites (e.g. RV rental website, portfolio, tools)
   - `games` — fullscreen playable games inside the Games Arcade section
   - `community` — forums, discussion boards, social pages
2. **Scaffold in 1 command**:
   ```bash
   npm run new:project <kebab-case-slug> <apps|games|community>
   ```
   This creates `src/projects/<slug>/{manifest.ts,index.tsx,styles.css,<slug>.test.ts}` and registers it lazily in `src/platform/registry.ts`.
3. **Stay strictly inside `src/projects/<slug>/`**:
   - Put pure domain/business logic & mock/API data models in `src/projects/<slug>/domain/` (no React/Three imports) and test them in Vitest.
   - Use `{ subpath, navigate }` props for multi-page routes (e.g. `/listings`, `/listings/:id`, `/thread/:id`).
   - Scope all CSS under `.proj-<slug>` (never style `html`, `body`, or `#root`).
   - Keep every file under 240 lines; split components into `src/projects/<slug>/components/`.
4. **Verify**:
   - Fast test during iteration: `npx vitest run src/projects/<slug> && npm run check:fast`
   - Final gate: `npm run check`
