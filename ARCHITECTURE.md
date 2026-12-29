# ARCHITECTURE.md — Low-Context Reference for Cline

Read this **once** instead of scanning source files. Only open a file you are actively editing.

---

## 1. Platform Shell & Isolation (`src/platform/`)
- Hash router: `#/`, `#/games`, `#/apps`, `#/community`, `#/<cat>/<slug>/<subpath>`.
- `src/platform/registry.ts` imports **only** `manifest.ts` files (auto-updated by `npm run new:project <slug> <category>`).
- Every project root component (`src/projects/<slug>/index.tsx`) receives `PlatformProjectProps { subpath: string; navigate: (path: string) => void }`. Drop unused props to satisfy `noUnusedParameters`.
- Projects with `fullscreen: true` hide the top nav and render `#floating-back-btn` (`← Games`) at **bottom-left (`bottom: 16px; left: 16px; z-index: 80`, ~`120×48px` + safe-area inset)**.
  - Keep **all** game overlays strictly `< z-index: 80` (`paused: 40`, `victory`/`gameover`/`defeat: 45`, `title: 50`).
  - Keep primary bottom-left buttons clear of `#floating-back-btn` on desktop and mobile.
- Non-fullscreen apps reuse light Hub tokens (`--pf-bg`, `--pf-surface`, `--pf-border`, `--pf-ink`, `--pf-muted`, `--pf-accent`).

## 2. Hard Guardrails (Enforced by `npm run check`)
- **Max 240 lines/file** in `src/` (target `<= 180`; split helpers early).
- **No cross-project imports**; never read/edit `src/projects/tower-builder/`, `src/platform/`, `package.json`, or `package-lock.json`. Never run `npm install`.
- **Pure `game/` folders**: no `react`, `react-dom`, `three`, or DOM imports (except `AudioContext` in `audio.ts` and storage in `storage.ts`).
- **CSS isolation**: scope every rule under `.proj-<slug>`; never write `html`, `body`, `#root`, or `:root`.
- **Banned patterns**: `: any`, `as any`, `@ts-ignore`, `@ts-expect-error`, `* 0.016`, external CDN URLs, or the word **`localStorage`** anywhere outside `storage.ts` / `*.test.ts` (even in comments).
- **Strict TS/ESLint**: `noUncheckedIndexedAccess: true` (narrow array/grid lookups), `noUnusedParameters: true`, `prefer-const`, explicit `.ts`/`.tsx` relative imports, no synchronous `setState` inside `useEffect`, **no `ref.current` or `performance.now()` reads during render** (`react-hooks/refs`, `react-hooks/purity`), and **no ternary used as a statement** (use `if/else`, `@typescript-eslint/no-unused-expressions`).
- **Canvas2D rendering**: redraw inside a `requestAnimationFrame` loop (or engine subscription), never a `[size]`-only `useEffect`.

## 3. Shared Menu & Exit-Path Contract (Match Tower Builder)
1. **Title (`z-index: 50`)**: title, subtitle, live persisted settings pickers, best stats, `▶ Start`. Put in `Overlays.tsx` (do **not** duplicate a separate `TitleScreen.tsx`); clicking outside the card must **not** start the game.
2. **HUD**: icon buttons `⏸`/`▶`, `↻`, `🔊`/`🔇` with `stopPropagation()` on `onPointerDown` + `onClick`, `aria-label`, and `title`.
3. **Pause & Settings (`z-index: 40`)**: backdrop click resumes; card stops propagation; live settings/mute, `▶ Resume`, `↻ Restart Map/Battle`, `⌂ Title Screen` (**calls `engine.returnToTitle()`, never `navigate('/games')`**), hint text.
4. **Victory / Game Over / Defeat (`z-index: 45`)**: stats grid (Best highlighted), `400ms` restart cooldown bar (`RESTART_COOLDOWN_MS = 400` in React state driven by `useEffect` depending on `[phase]`, button disabled while cooling), replay (`+ ∞ Continue Endless` in TD), `⌂ Title Screen` (`engine.returnToTitle()`).
5. **Keys & Lifecycle**: `Escape` clears active selection first else toggles pause; `P` toggles pause; `R` (no `Ctrl`/`Cmd`/`Alt`) restarts; `Space`/`Enter` triggers primary action; gate `1`–`4`/`U`/`S` shortcuts to active play; auto-pause on `document.hidden` and on React unmount (cancel RAF).
6. **Engine rule**: `pause()` freezes `tick()`; `restart()` & `returnToTitle()` preserve best stats + settings; mid-game `selectMap()` resets to `'title'` (no stale entities on new roads). `#floating-back-btn` (`← Games`) handles leaving the game to `#/games`.

## 4. Game 1: Tower Defense (`src/projects/tower-defense/`) — `T01`–`T15` DONE & PLAYABLE
**Do NOT rewrite `game/` or UI files below — build `T16`–`T22` polish on top of these exact exports.**

| File | Lines | Key Exports |
|---|---:|---|
| `game/constants.ts` | 13 | `GRID_COLS=12`, `GRID_ROWS=8`, `START_GOLD=140`, `START_LIVES=20`, `SELL_REFUND_RATIO=0.7`, `MAX_TOWER_LEVEL=3`, `EARLY_WAVE_BONUS_GOLD=20`, `TOTAL_CAMPAIGN_WAVES=12`, `RESTART_COOLDOWN_MS=400` |
| `game/types.ts` | 187 | `TdPhase`, `TowerTypeId`, `EnemyTypeId`, `TargetPriority`, `GridCoord`, `MapDefinition`, `TowerDefinition`, `TowerInstance`, `EnemyDefinition`, `EnemyInstance`, `Projectile`, `Particle`, `FloatingText`, `WaveGroup`, `WaveDefinition`, `TdSnapshot`, `TdEvent`, `TdStorage` |
| `game/maps.ts` | 97 | `MAPS` (`'meadow-bend'`, `'switchback'`, `'citadel-loop'`), `MAP_LIST`, `DEFAULT_MAP_ID`, **`TdMapId` (NOT in `types.ts`!)**, `isValidMapId`, `getMap`, `getMapOrDefault`, `getPathTileSet`, `getTotalPathLength` |
| `game/towers.ts` | 69 | `TOWERS`, `getTowerStatsForLevel(def, level) -> {damage, range, fireRate}` (use for UI/range ring, `fireRate` is shots/sec), `getUpgradeCost(def, level) -> number (-1 max)`, `getSellValue(tower)` |
| `game/waves.ts` | 72 | `ENEMIES`, `getWaveDefinition(waveNumber)` |
| `game/combat.ts` | 163 | `advanceEnemyAlongPath(enemy, waypoints, dt)`, `pickTarget(tower, enemies, priority)`, `applyProjectileHit(projectile, enemies)` |
| `game/storage.ts` | 64 | `browserStorage`, `createMemoryStorage(initial?)` (`td_*` keys) |
| `game/audio.ts` | 130 | `ensureTdAudio()`, `handleTdAudioEvent(event, muted)` |
| `game/waveSpawner.ts` | 80 | `FIRST_WAVE_COUNTDOWN_SEC=5`, `NEXT_WAVE_COUNTDOWN_SEC=3`, `TickContext`, `buildWaveSpawnQueue`, `getSpawnInterval`, `startWave` |
| `game/engineTypes.ts` | 93 | `TowerDefenseEngine`, `createInitialTdSnapshot`, `createResetRunPatch` |
| `game/engineTick.ts` | **203** | `tickEngine(ctx, rawDt)` — **near 240L cap; put new FX helpers in `game/fx.ts` during `T16`** |
| `game/engine.ts` | **230** | `createTowerDefenseEngine(storage?)`, `tdEngine` — **near 240L cap; do NOT grow** |
| `game/combat.test.ts` | 194 | 10 passing unit tests (maps, towers, waves, combat) |
| `game/engine.test.ts` | 232 | 8 passing tests (placements, upgrades, balance, menus, lifecycle) |
| `hooks/useTowerDefense.ts` | 150 | `useTdSnapshot()`, `useTdLoop(phase) -> { cooldownMs }` |
| `components/canvasEntities.ts` | 179 | `cellCenter`, `drawTowers`, `drawEnemies`, `drawFx` |
| `components/canvasDraw.ts` | 138 | `drawMap`, `drawHover`, `drawBoard` |
| `components/GameCanvas.tsx` | 132 | `GameCanvas` (RAF render loop, DPR cap 2, click/hover) |
| `components/TopBar.tsx` | 95 | `TopBar` (`1×/2×`, `⏸/▶`, `↻`, `🔊/🔇`) |
| `components/BuildBar.tsx` | 162 | `BuildBar` (shop `1–4`, leveled inspector, `Send Wave`) |
| `components/PauseOverlay.tsx` | 84 | `PauseOverlay` (`z-index: 40`, backdrop resume, speed/mute, Resume/Restart/Title) |
| `components/Overlays.tsx` | 148 | `Overlays` (Title `50`, Pause `40`, Victory/GameOver `45`, 400ms cooldown) |
| `manifest.ts` / `index.tsx` / `styles.css` | 13 / 32 / 212 | `towerDefenseManifest`, `TowerDefenseApp`, scoped `.proj-tower-defense` CSS (**near 240L cap; split responsive rules into `styles-mobile.css` if needed in `T20`**) |

### `tdEngine` Exact API (No need to open `engine.ts`!)
- Store: `getSnapshot(): TdSnapshot`, `subscribe(fn): () => void`, `onEvent(fn): () => void`
- Session: `selectMap(id)`, `start()`, `restart()`, `returnToTitle()`, `pause()`, `resume()`, `togglePause()`, `setSpeed(1 | 2)`, `toggleMute()`
- Gameplay: `selectBuildType(TowerTypeId | null)`, `selectTower(number | null)`, `placeTower(col, row)`, `upgradeSelectedTower()`, `sellSelectedTower()`, `cycleSelectedTargetPriority()`, `sendNextWave()`, `continueEndless()`, `tick(rawDt)`
- `TdSnapshot`: `phase`, `mapId`, `map`, `gold`, `lives`, `score`, `wave`, `isEndless`, `gameSpeed`, `muted`, `selectedBuildType`, `selectedTowerId`, `selectedPriority`, `towers`, `enemies`, `projectiles`, `particles`, `floatingTexts`, `spawnQueue`, `spawnTimer`, `waveActive`, `waveCountdown`, `bestScore`, `bestWave`, `restartCooldown`
- `TowerInstance`: `{ id, typeId, col, row, level, targetPriority, cooldown, totalInvested }` (default `targetPriority: 'first'`)
- `TdEvent` types: `TOWER_BUILT`, `TOWER_UPGRADED`, `TOWER_SOLD`, `TOWER_SHOT`, `ENEMY_KILLED`, `LIFE_LOST`, `WAVE_STARTED`, `WAVE_CLEARED`, `VICTORY`, `GAME_OVER`, `EARLY_BONUS`, `TOWER_PLACED`
- **Balanced Stats (DO NOT weaken)**: `START_GOLD=140`; Arrow `50g/7dmg/1.9rps/2.9rng`, Cannon `85g/16dmg/0.65rps/2.4rng/1.2splash`, Frost `70g/5dmg/1.1rps/2.5rng/50% slow 2.2s` (no DoT), Laser `110g/24dmg/0.9rps/3.8rng`; Scout `28hp/3spd/6g`, Soldier `60hp/1.9spd/10g`, Tank `200hp/1spd/22g`, Boss `750hp/0.65spd/75g`; Endless HP `1.22^n`, Bounty `+8%/wave`.

### Remaining TD Tasks (`T16`–`T22`)
`T16` FX (`game/fx.ts`!) · `T17` next-wave preview · `T18` endless test · `T19` audio unlock/throttle polish · `T20` mobile CSS pass · `T21` edge-case/menu tests · `T22` QA. Keep `TASKS.md` checkboxes as `- [x]` (never `-- [x]`).

## 5. Game 2: Turn-Based Strategy (`src/projects/tactics-strategy/`) — `T23`–`T46`
Not scaffolded yet (`npm run new:project tactics-strategy games` in `T23`). Scope CSS under `.proj-tactics-strategy`, `ts_*` storage keys, `fullscreen: true`.
- `game/`: `types.ts`, `constants.ts`, `terrain.ts` (plains/forest/hill/water/fortress/hqPlayer/hqEnemy), `units.ts` (infantry/archer/cavalry/heavy/healer), `maps.ts` (crossroads 8×8, river-ford 10×8, twin-forts 10×10), `pathfinding.ts`, `combat.ts`, `ai.ts`, `storage.ts`, `audio.ts`, `engineTypes.ts`, `engine.ts` (track `pausedFromPhase` for `resume()`), `combat.test.ts`, `engine.test.ts`.
- `hooks/useTactics.ts` · `components/{boardDraw.ts, BoardCanvas.tsx, TopBar.tsx, UnitPanel.tsx, SettingsPickers.tsx, PauseOverlay.tsx, Overlays.tsx}`.

## 6. Fast Commands
```bash
npm run map <slug>                    # File + export map for ONE project
npx vitest run src/projects/<slug>    # Single-project unit tests (~0.5s)
npm run check:fast                    # verify + tsc + eslint + vitest
npm run check                         # check:fast + vite build (phase end)
```
