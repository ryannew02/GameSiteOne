# Guardrails & Verification

## Enforced Automatically by `npm run verify`
1. **Hard project isolation**: Files in `src/projects/<A>/` MUST NEVER import from `src/projects/<B>/`.
2. **Lazy platform loading**: `src/platform/registry.ts` may ONLY import `manifest.ts` from projects.
3. **CSS isolation & light theme**: Project `.css` files MUST NEVER style global `html`, `body`, `#root`, or `:root`. Scope all rules under `.proj-<slug>` (or `.tb-root`) and reuse platform light design tokens (`--pf-bg`, `--pf-surface`, `--pf-border`, `--pf-ink`, `--pf-muted`, `--pf-accent`) for web apps and community pages.
4. **Max 240 lines per file** in `src/`. Split helpers, domain logic, and subcomponents cleanly.
5. **Pure domain folders**: Any `game/` or `domain/` folder stays React-free and Three.js-free.
6. **Storage boundary**: Wrap `localStorage` inside a dedicated `storage.ts` module.
7. **No type escapes**: Never use `: any`, `as any`, `@ts-ignore`, or `@ts-expect-error`.
8. **Registration integrity**: Every folder in `src/projects/<slug>/` needs `manifest.ts` registered in `src/platform/registry.ts`.

## Verification Commands
- Single-project fast test: `npx vitest run src/projects/<slug>`
- Fast inner loop (~2s): `npm run check:fast` (`verify` + `tsc` + `eslint` + `vitest`)
- Required before finishing: `npm run check` (`check:fast` + `vite build`)
