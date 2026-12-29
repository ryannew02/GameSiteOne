# Workflow: Fix a Bug Safely (Test-First)

1. Run `npm run map` to locate the relevant file(s).
2. Write a failing Vitest test reproducing the bug in `src/game/logic.test.ts`, `src/game/engine.test.ts`, or `src/features/<slug>/<slug>.test.ts`.
3. Run `npm test` to confirm the test fails for the right reason.
4. Apply the minimal root-cause fix without expanding unrelated files.
5. Run `npm run check` until all 5 gates pass.
