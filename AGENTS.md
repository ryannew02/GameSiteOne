# AGENTS.md — Multi-Project Web Platform

Quick guide for any AI coding agent (Cline, Qwen, Cursor, Antigravity).

## 1. Orient Without Burning Context
- Read `ARCHITECTURE.md` first for exact exports, guardrails, and menu contracts (avoids scanning source files).
```bash
npm run map                  # Platform overview (lists projects)
npm run map <project-slug>   # Zoom into ONE project's files & exports
```

## 2. Build Isolated Projects (Zero Cross-Project Interference)
- **New web app (e.g. RV rental site)**: `npm run new:project <slug> apps`
- **New game (Games section)**: `npm run new:project <slug> games`
- **New forum / community page**: `npm run new:project <slug> community`
- **New Tower Builder feature plugin**: `npm run new:feature <slug>`

## 3. Rules & Verification
- Stay strictly inside `src/projects/<slug>/` when working on a project.
- Never import from another project or style global `html`/`body` in project CSS.
- Always run `npm run check` before finishing (`verify` + `tsc` + `eslint` + `vitest` + `vite build`).
