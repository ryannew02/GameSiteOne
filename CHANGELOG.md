# Changelog

## [0.5.0] — 2026-12-28

### Local-AI Extensibility Architecture (Zero-Core-Touch Upgrades)
- **Feature Plugin System (`src/game/featureTypes.ts`, `src/game/featureRunner.ts`, `src/features/`)**: Self-contained plugins hook into `initialState`, `onRunStart`, `getSwingSpeedMultiplier`, `getScoreBonus`, `onEvent`, namespaced `featureState`, generic `storage.getJson/setJson`, generic `playTone()` SFX, and auto-mounted `HudSlot`, `TitleSlot`, `GameOverSlot`, and `SceneSlot`.
- **1-File Registries**: `src/game/themes.ts` and `src/game/modes.ts` use `satisfies Record<string, ...>` so adding themes or modes requires editing only 1 file.
- **Ample File-Size Headroom**: Split `ScenePieces.tsx` into tiny 10–60 line files under `src/components/pieces/` and extracted `src/game/engineTypes.ts` so every core file stays well under the 240-line cap.
- **AI-Native CLI Tools**: Added `npm run map` (`scripts/repo-map.mjs`) for 1-call repo orientation and `npm run new:feature <slug>` (`scripts/new-feature.mjs`) for 1-command feature scaffolding & auto-registration.
- **Cline Modular Rules & Slash Workflows**: Replaced single `.clinerules` with `.clinerules/` + `.clinerules/workflows/{add-feature,add-theme,add-mode,fix-bug}.md` and universal `AGENTS.md`.
- **Stronger Guardrails**: `scripts/verify-repo.mjs` now also blocks `: any`, `as any`, `@ts-ignore`, `@ts-expect-error`, and unregistered feature folders.

## [0.4.0] — 2026-12-28
- Migrated to strict TypeScript, single-source-of-truth headless `GameEngine`, Vitest, split CSS, and `.clineignore`.

## [0.3.0] — 2026-12-28
- Added state reducer, theme registry, ESLint, and initial upgrade guide.

## [0.2.0] — 2026-12-28
- Fixed live block drop timing, alternating X/Z slicing, restart reset, R3F geometry scaling, camera/shadow tracking, pause, and score accumulation.

## [0.1.0] — 2026-12-27
- Initial 3D Tower Builder prototype.