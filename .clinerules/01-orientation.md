# Orientation & Project Isolation

This repository is a **Multi-Project Web Platform** (`src/platform/` shell + strictly isolated projects under `src/projects/<slug>/`).

1. **Always zoom into ONE project first**:
   - Unknown repo layout? Run `npm run map` (prints a tiny 10-line platform overview).
   - Working on a specific project (e.g. `tower-builder`, `rv-rentals`, `forum`)? Run `npm run map <slug>` to see ONLY that project's files and exports.
2. **Never read or modify unrelated projects** under `src/projects/<other>/`.
3. **Never touch `src/platform/`** unless the user specifically asks to change the hub navigation or router.
4. Keep every edit minimal, strictly typed, and verified with `npm run check`.
