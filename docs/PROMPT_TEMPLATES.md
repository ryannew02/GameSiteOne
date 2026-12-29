# Copy-Paste Prompt Templates for Cline (Qwen3.6-35B-A3B)

Tip: You can also trigger `.clinerules/workflows/` directly in Cline using `/add-feature`, `/add-theme`, `/add-mode`, or `/fix-bug`.

---

## Template 1: Add Any New Feature / Power-Up / 3D Effect (Zero Core Edits)
```text
/add-feature
Build a "<NAME>" feature: <1–2 sentences describing exact behavior>.
Scaffold it with `npm run new:feature <kebab-slug>`, keep all code inside `src/features/<kebab-slug>/`, write Vitest tests covering its behavior, and finish with `npm run check`.
```

## Template 2: Add a New Visual Theme (1 File)
```text
/add-theme
Add a "<NAME>" theme in `src/game/themes.ts` with <colors/vibe>.
Run `npm run check`.
```

## Template 3: Add a New Game Mode (1 File)
```text
/add-mode
Add a "<NAME>" mode in `src/game/modes.ts` with <speed/tolerance/multiplier>.
Run `npm run check`.
```

## Template 4: Fix a Bug (Test-First)
```text
/fix-bug
Bug: <symptom>.
Reproduce with a failing Vitest test first, apply the smallest fix, and run `npm run check`.
```
