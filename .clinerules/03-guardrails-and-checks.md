# Guardrails & Verification

## Enforced Automatically by `npm run verify`
1. **Max 240 lines per file** in `src/`. Split helpers or subcomponents instead of growing monoliths.
2. **Pure `src/game/` core**: Never import `react`, `react-dom`, `three`, or `@react-three/*` inside `src/game/`.
3. **Storage boundary**: Never reference `localStorage` outside `src/game/storage.ts`.
4. **No type escapes**: Never use `: any`, `as any`, `@ts-ignore`, or `@ts-expect-error`.
5. **R3F safety**:
   - Never pass `args` to `<primitive>` — use `geometry={UNIT_BOX}` + `scale={[w, h, d]}` on `<mesh>`.
   - Never use `<Environment preset="...">` (external CDN fetch).
   - Never use `window.dispatchEvent(new CustomEvent(...))`.
   - Never hardcode `* 0.016` — always use `Math.min(rawDelta, 0.05)` and freeze when `phase === 'paused'`.
   - Never share one mutated material across differently colored meshes.
6. **Feature registration**: Every folder in `src/features/<slug>/` must be imported in `src/features/registry.ts`.

## Mandatory Commands
- Fast inner loop (~2s): `npm run check:fast` (`verify` + `tsc` + `eslint` + `vitest`)
- Required before finishing: `npm run check` (`check:fast` + `vite build`)
