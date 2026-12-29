# Workflow: Fix a Bug Safely (Test-First)

1. Run `npm run map <project-slug>` (or `npm run map platform`) to locate ONLY the relevant files.
2. Write a failing Vitest test reproducing the bug inside that project's test file.
3. Run `npx vitest run src/projects/<project-slug>` to confirm it fails.
4. Apply the smallest root-cause fix strictly inside that project.
5. Run `npm run check` until all 5 gates pass.
