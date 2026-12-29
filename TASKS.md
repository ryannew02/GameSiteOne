# TASKS.md — Tower Defense (`src/projects/tower-defense/`)

Autonomous build & improvement checklist engineered for **Cline (Act Mode + Auto-Approve + Compact Prompt)** running local **`qwen3.6-35b-a3b`**.

---

## Autonomous Loop Protocol (Follow Strictly)

1. **One task at a time**: Pick the **first unchecked `- [ ]` task** in order. Complete only that task.
2. **Stay strictly inside `src/projects/tower-defense/`**: Never read or edit `src/projects/tower-builder/` or `src/platform/` (except automatic registration via `npm run new:project`).
3. **Orient cheaply**: If you need a reminder of files/exports, run `npm run map tower-defense` (1 call).
4. **Respect all automated guardrails (`npm run verify`)**:
   - Every file in `src/` MUST stay **≤ 240 lines** (aim for 50–170 lines).
   - Everything inside `src/projects/tower-defense/game/` MUST stay **pure TypeScript** (zero `react`, `react-dom`, `three`, or DOM imports except `AudioContext` in `audio.ts` and `localStorage` in `storage.ts`).
   - All CSS MUST be scoped inside `.proj-tower-defense` (never style `html`, `body`, `#root`, or `:root`).
   - Never use `: any`, `as any`, `@ts-ignore`, or `@ts-expect-error`.
   - Never use external CDN assets or remote image/audio URLs—draw everything cleanly with HTML5 2D Canvas and synthesize SFX with Web Audio.
5. **Verify before checking off**: Run the task's **Verify** command (`npm run check:fast` or `npm run check`). Only change `- [ ]` → `- [x]` in `TASKS.md` **after the command exits with code 0**.
6. **Keep going**: Immediately proceed to the next unchecked task until all tasks in the requested phase (or the entire file) are `[x]`.

---

## Target File Architecture

```text
src/projects/tower-defense/
├── manifest.ts                  # Lazy manifest (`category: 'games'`, `fullscreen: true`)
├── index.tsx                    # Thin root shell (~70L, `.proj-tower-defense` container)
├── styles.css                   # Scoped `.proj-tower-defense` styles (<220L)
├── game/                        # Pure TS domain (100% Vitest testable, no React/Three)
│   ├── types.ts                 # All interfaces, unions, snapshot & event contracts
│   ├── constants.ts             # Grid dimensions (12x8), starting gold/lives, timing
│   ├── maps.ts                  # 3 curated grid maps with validated paths
│   ├── towers.ts                # Data-driven tower catalog (Arrow, Cannon, Frost, Laser)
│   ├── waves.ts                 # Data-driven enemy catalog & 12-wave + endless generator
│   ├── storage.ts               # Safe localStorage persistence + createMemoryStorage()
│   ├── audio.ts                 # Web Audio SFX synth (build, shoot, hit, upgrade, wave, win/lose)
│   ├── combat.ts                # Pure math: path movement, targeting, splash, slow, damage
│   ├── engineTypes.ts           # Engine interface & initial snapshot factory
│   ├── engine.ts                # Headless tick(dt) engine (`useSyncExternalStore`-ready)
│   ├── combat.test.ts           # Unit tests for maps, towers, waves, and combat math
│   └── engine.test.ts           # Full headless multi-wave playthrough simulation tests
├── hooks/
│   └── useTowerDefense.ts       # Store subscription, RAF loop (clamped dt), keyboard shortcuts
└── components/
    ├── canvasDraw.ts            # Pure Canvas2D render helpers (grid, path, towers, enemies, FX)
    ├── GameCanvas.tsx           # HiDPI responsive 2D canvas + hover preview + click/tap handler
    ├── TopBar.tsx               # Compact HUD (Gold, Lives, Wave, Score, 1x/2x, Pause, Restart, Mute)
    ├── BuildBar.tsx             # Tower shop pills + selected tower Inspector (Upgrade/Sell/Target)
    └── Overlays.tsx             # Title (Map Picker + Play), Pause, Victory (Endless), Game Over
```

---

## Phase 1: Project Scaffold & Pure Data Layer

- [ ] **T01 — Scaffold isolated `tower-defense` project**
  - Run `npm run new:project tower-defense games`.
  - Update `src/projects/tower-defense/manifest.ts` with:
    - `title: 'Tower Defense'`
    - `tagline: 'Build, upgrade, and defend against escalating enemy waves across 3 tactical maps.'`
    - `icon: '🛡️'`
    - `fullscreen: true`
    - `tags: ['Strategy', '2D Canvas', 'Waves']`
  - **Verify**: `npm run check:fast`

- [ ] **T02 — Define domain types & constants**
  - Create `src/projects/tower-defense/game/types.ts` with strict interfaces for:
    - `TdPhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover'`
    - `TowerTypeId = 'arrow' | 'cannon' | 'frost' | 'laser'`
    - `EnemyTypeId = 'scout' | 'soldier' | 'tank' | 'boss'`
    - `TargetPriority = 'first' | 'closest' | 'strongest'`
    - `GridCoord`, `MapDefinition`, `TowerDefinition`, `TowerInstance`, `EnemyDefinition`, `EnemyInstance`, `Projectile`, `Particle`, `FloatingText`, `WaveGroup`, `WaveDefinition`, `TdSnapshot`, `TdEvent`, `TdStorage`
  - Create `src/projects/tower-defense/game/constants.ts`:
    - `GRID_COLS = 12`, `GRID_ROWS = 8`, `START_GOLD = 140`, `START_LIVES = 20`, `SELL_REFUND_RATIO = 0.7`, `MAX_TOWER_LEVEL = 3`, `EARLY_WAVE_BONUS_GOLD = 20`, `TOTAL_CAMPAIGN_WAVES = 12`.
  - **Verify**: `npm run check:fast`

- [ ] **T03 — Build 3 curated tactical maps (`maps.ts`)**
  - Create `src/projects/tower-defense/game/maps.ts` with `MAPS` (`as const satisfies Record<string, MapDefinition>`), `MAP_LIST`, and `getMap(id)`:
    1. `meadow-bend` ("Meadow Bend") — classic S-curve with generous central choke points.
    2. `switchback` ("Switchback Ridge") — tight double-hairpin ideal for Frost + Cannon combos.
    3. `citadel-loop` ("Citadel Loop") — spiral path encircling a central high-value island.
  - Each map defines `waypoints: readonly GridCoord[]` (all strictly orthogonal steps inside `12x8`) plus a pure helper `getPathTileSet(map)` returning `Set<string>` (`"col,row"`) for O(1) placement validation so towers can never be placed on path tiles.
  - **Verify**: `npm run check:fast`

- [ ] **T04 — Build data-driven tower & wave registries + unit tests**
  - Create `src/projects/tower-defense/game/towers.ts`:
    - 4 distinct towers with `cost`, `range` (in grid tiles), `damage`, `fireRate` (shots/sec), `projectileSpeed`, `color`, optional `splashRadius`, optional `slowFactor`/`slowDuration`, and `getTowerStatsForLevel(def, level)` + `getUpgradeCost(def, level)` + `getSellValue(tower)`:
      - `arrow` (Cost 50, fast single-target, balanced range)
      - `cannon` (Cost 85, heavy AoE splash damage, slower fire rate)
      - `frost` (Cost 70, chills enemies to 50% speed for 2.2s, moderate damage)
      - `laser` (Cost 110, high precision long-range anti-armor beam/bolt)
  - Create `src/projects/tower-defense/game/waves.ts`:
    - `ENEMIES` catalog (`scout` fast/low-HP, `soldier` balanced, `tank` slow/high-HP, `boss` massive HP + high bounty).
    - `getWaveDefinition(waveNumber)` covering waves 1–12 with escalating mixes (bosses on waves 6 and 12) plus smooth scaling for wave 13+ (Endless Mode).
  - Create `src/projects/tower-defense/game/combat.test.ts` validating all 3 map paths stay in bounds with orthogonal segments, tower upgrade/sell math, and wave generation (waves 1, 6, 12, and endless wave 15).
  - **Verify**: `npm run check`

---

## Phase 2: Headless Combat & Simulation Engine

- [ ] **T05 — Implement pure combat, movement & targeting math (`combat.ts`)**
  - Create `src/projects/tower-defense/game/combat.ts` with pure, deterministic helpers:
    - `advanceEnemyAlongPath(enemy, waypoints, dt)`: moves enemy smoothly at `speed * slowMultiplier`, updates `pathProgress` (total distance traveled), returns `{ enemy, reachedEnd }`.
    - `pickTarget(tower, enemies, priority)`: selects enemy in range using `'first'` (highest `pathProgress`), `'closest'` (min distance), or `'strongest'` (highest `hp`).
    - `applyProjectileHit(projectile, enemies)`: handles single-target damage, AoE splash radius damage, and frost slow timer refresh without mutating input arrays.
  - Add thorough unit tests in `src/projects/tower-defense/game/combat.test.ts` covering all 3 target priorities, AoE splash hitting multiple enemies, frost slow decay, and enemy reaching exit.
  - **Verify**: `npm run check:fast`

- [ ] **T06 — Add safe storage & Web Audio SFX (`storage.ts`, `audio.ts`)**
  - Create `src/projects/tower-defense/game/storage.ts` implementing `TdStorage` (`browserStorage` + `createMemoryStorage()`) for `bestScore`, `bestWave`, `selectedMapId`, and `muted` (all keys prefixed `td_`, wrapped in `try/catch`).
  - Create `src/projects/tower-defense/game/audio.ts` with Web Audio synthesized SFX (`handleTdAudioEvent(event, muted)` and `ensureTdAudio()`): crisp distinct tones for `TOWER_BUILT`, `TOWER_UPGRADED`, `TOWER_SOLD`, `TOWER_SHOT`, `ENEMY_KILLED`, `LIFE_LOST`, `WAVE_STARTED`, `VICTORY`, `GAME_OVER`.
  - **Verify**: `npm run check:fast`

- [ ] **T07 — Build headless `TowerDefenseEngine` (`engineTypes.ts`, `engine.ts`)**
  - Create `src/projects/tower-defense/game/engineTypes.ts` (`TowerDefenseEngine` interface + `createInitialTdSnapshot()`).
  - Create `src/projects/tower-defense/game/engine.ts` (`createTowerDefenseEngine(storage?)` + singleton `tdEngine`):
    - Store API: `getSnapshot()`, `subscribe(listener)`, `onEvent(listener)`.
    - Actions: `selectMap(mapId)`, `start()`, `restart()`, `returnToTitle()`, `pause()`, `resume()`, `togglePause()`, `setSpeed(1 | 2)`, `toggleMute()`.
    - Gameplay actions: `selectBuildType(type | null)`, `selectTower(towerId | null)`, `placeTower(col, row)` (validates in-bounds, not on path, not occupied, sufficient gold), `upgradeSelectedTower()`, `sellSelectedTower()`, `cycleSelectedTargetPriority()`, `sendNextWave()` (grants early bonus gold if sent while wave countdown active), `continueEndless()`.
    - Simulation: `tick(rawDt)` (clamps `dt <= 0.05`, skips when not `playing`, multiplies by `gameSpeed`, spawns queued wave enemies, updates enemy movement/leaks, fires towers, moves projectiles, applies hits/bounties/kills, updates particles & floating texts, checks wave clear / victory on wave 12 / game over at `lives <= 0`).
  - Keep `engine.ts` ≤ 220 lines (delegate combat/wave spawning helpers cleanly to `combat.ts`).
  - **Verify**: `npm run check:fast`

- [ ] **T08 — Write full headless playthrough simulation tests (`engine.test.ts`)**
  - Create `src/projects/tower-defense/game/engine.test.ts` testing:
    - Invalid placements rejected (on path tile, out of bounds, occupied tile, insufficient gold).
    - Valid placement deducts gold, selects/upgrades tower up to level 3, cycles target priority, sells tower for 70% refund and frees the tile.
    - Simulated wave combat: placing Arrow + Frost towers kills Wave 1 enemies, awards gold & score, clears wave, and advances to Wave 2.
    - Enemy leak decrements lives and triggers `gameover` at 0 lives while persisting `bestScore` & `bestWave`.
    - Pause freezes `tick(dt)` completely; `restart()` and `returnToTitle()` reset state cleanly without losing `bestScore` or `selectedMapId`.
  - **Verify**: `npm run check`

---

## Phase 3: Crisp 2D Canvas Renderer & Controls

- [ ] **T09 — Create React store hook, RAF loop & keyboard controls (`useTowerDefense.ts`)**
  - Create `src/projects/tower-defense/hooks/useTowerDefense.ts`:
    - `useTdSnapshot()` via `useSyncExternalStore(tdEngine.subscribe, tdEngine.getSnapshot)`.
    - `useTdLoop()`: runs `requestAnimationFrame` calling `tdEngine.tick(dt)` while `phase === 'playing'`, subscribes `handleTdAudioEvent`, auto-pauses on `document.hidden`, and binds keyboard shortcuts:
      - `1`–`4` select tower build type, `Escape` clears selection or toggles pause, `P` toggles pause, `Space` sends next wave, `U` upgrades selected tower, `S` sells selected tower, `R` restarts (ignoring `Ctrl`/`Cmd`/`Alt`).
  - **Verify**: `npm run check:fast`

- [ ] **T10 — Build clean procedural Canvas2D drawing helpers (`canvasDraw.ts`)**
  - Create `src/projects/tower-defense/components/canvasDraw.ts` (≤ 200 lines) with crisp, readable light-tactical visuals:
    - Textured terrain tiles with subtle grid hairlines, distinct paved path road with directional chevrons, green spawn gate, and red/blue base citadel marker.
    - Hover tile highlight (green translucent + dashed range preview circle when valid; red tint when invalid).
    - Selected tower translucent range ring + distinct procedural vector art for each tower type (`arrow` turret, `cannon` barrel, `frost` crystal, `laser` prism) + level pips (`1–3` gold stars/dots).
    - Distinct enemy silhouettes per type (`scout`, `soldier`, `tank`, `boss`), frost-blue chill ring when slowed, and crisp HP bars above damaged enemies.
    - Projectiles (including brief laser beam flash), hit particles, and rising floating gold/damage texts.
  - **Verify**: `npm run check:fast`

- [ ] **T11 — Build responsive HiDPI `GameCanvas.tsx`**
  - Create `src/projects/tower-defense/components/GameCanvas.tsx`:
    - Uses `ResizeObserver` + `window.devicePixelRatio` (capped at `2`) to maintain razor-sharp `12:8` aspect-ratio scaling on desktop and mobile screens.
    - Converts pointer/touch coordinates cleanly into `(col, row)` grid coordinates.
    - Tracks hover tile on desktop pointer move; on click/tap:
      - If clicking an existing tower: selects it (opens Inspector).
      - Else if a build tower type is selected: attempts `tdEngine.placeTower(col, row)` (and clears selection on invalid tap or keeps build mode active for rapid placement).
      - Else clears selection.
  - **Verify**: `npm run check`

---

## Phase 4: Clean Modern UI, Shop & Overlays

- [ ] **T12 — Build compact `TopBar.tsx` HUD**
  - Create `src/projects/tower-defense/components/TopBar.tsx`:
    - Displays Gold (`💰`), Lives (`❤️`), Wave (`Wave X / 12` or `Endless W`), and Score.
    - Action controls: Speed toggle (`1×` / `2×`), Pause (`⏸`), Quick Restart (`↻`), and Mute (`🔊`/`🔇`).
    - All controls prevent click-through to the canvas and have clear `aria-label`s.
  - **Verify**: `npm run check:fast`

- [ ] **T13 — Build `BuildBar.tsx` tower shop & selected tower inspector**
  - Create `src/projects/tower-defense/components/BuildBar.tsx`:
    - Bottom dock showing all 4 tower buttons (name, cost, color swatch, hotkey `1–4`, disabled styling when gold < cost, active highlight when selected).
    - Right-hand "Next Wave" button (shows countdown or `▶ Send Wave (+20g)` when early-send is available).
    - When a placed tower is selected, shows a crisp Inspector strip with: tower name + level, stats (`DMG`, `RNG`, `RATE`), **Upgrade** button (with cost or `MAX`), **Target** cycle button (`First` / `Closest` / `Strongest`), and **Sell** button (with exact refund gold).
  - **Verify**: `npm run check:fast`

- [ ] **T14 — Build `Overlays.tsx` (Title, Pause, Victory & Game Over)**
  - Create `src/projects/tower-defense/components/Overlays.tsx`:
    - **Title Overlay**: Game title, short subtitle, **Map Picker** pills (`Meadow Bend`, `Switchback Ridge`, `Citadel Loop`), Best Wave & Best Score summary, and `▶ Start Defense` CTA.
    - **Pause Overlay**: `⏸ Paused` card with `▶ Resume`, `↻ Restart Map`, and `⌂ Change Map` (calls `returnToTitle()`).
    - **Victory Overlay** (after Wave 12): Stats grid (Score, Lives Left, Best Score) + `∞ Continue Endless` and `↻ Play Again` + `⌂ Change Map`.
    - **Game Over Overlay**: Stats grid (Wave Reached, Final Score, Best Score, Best Wave) + `↻ Try Again` and `⌂ Change Map`.
  - **Verify**: `npm run check:fast`

- [ ] **T15 — Assemble `index.tsx` and modern scoped `styles.css`**
  - Update `src/projects/tower-defense/index.tsx` to mount `.proj-tower-defense` with `TopBar`, `GameCanvas`, `BuildBar`, and `Overlays`, wiring `useTdLoop()`, and auto-pausing on unmount.
  - Update `src/projects/tower-defense/styles.css` (≤ 220 lines, strictly scoped under `.proj-tower-defense`, clean modern slate/light-accented tactical palette that feels cohesive with Project Hub, respects safe-area insets, and leaves room at bottom-left for the platform's floating `← Games` pill).
  - **Verify**: `npm run check`

---

## Phase 5: Gameplay Depth & Game Feel Improvements

- [ ] **T16 — Add hit particles & floating gold/reward popups**
  - Enhance `engine.ts` + `canvasDraw.ts` so:
    - Enemy kills spawn 6–10 radial colored particles and a rising `+$N` floating gold label.
    - Cannon splash hits spawn an expanding shockwave ring particle.
    - Life leaks flash a brief red `-1 ♥` popup at the exit gate.
    - Cap active particles (`<= 120`) so 2× speed stays locked at 60 FPS on mobile.
  - **Verify**: `npm run check:fast`

- [ ] **T17 — Add Next-Wave Preview & Early-Send Bonus polish**
  - Add a compact next-wave composition preview badge in `BuildBar.tsx` (e.g. `Next: 8× Scout, 2× Tank`) using `getWaveDefinition(wave + 1)`.
  - Ensure clicking `Send Wave` early awards `EARLY_WAVE_BONUS_GOLD`, triggers a floating `+$20 Early!` notice, and starts spawning immediately.
  - Add a unit test in `engine.test.ts` verifying early-wave bonus gold.
  - **Verify**: `npm run check:fast`

- [ ] **T18 — Polish Endless Mode scaling & Victory transition**
  - Verify clearing Wave 12 transitions to `phase = 'victory'` cleanly, persists `bestWave`/`bestScore`, and clicking `Continue Endless` resumes into Wave 13+ with smoothly scaled HP/bounty and endless HUD label (`Endless · Wave 13`).
  - Add a headless test in `engine.test.ts` simulating Wave 12 completion → `victory` → `continueEndless()` → Wave 13 spawn.
  - **Verify**: `npm run check:fast`

- [ ] **T19 — Refine Web Audio SFX ergonomics**
  - Add light throttling in `audio.ts` (e.g. minimum `45ms` cooldown between `TOWER_SHOT` sounds) so rapid-fire Arrow towers at `2×` speed never clip or distort audio.
  - Ensure `ensureTdAudio()` unlocks smoothly on first tap/click/key press on iOS/Android mobile browsers.
  - **Verify**: `npm run check`

---

## Phase 6: Mobile Responsiveness, Edge-Case Hardening & Final Polish

- [ ] **T20 — Responsive mobile & narrow-viewport layout pass**
  - Refine `src/projects/tower-defense/styles.css` with media queries (`max-width: 720px`) so `TopBar` wraps cleanly without overlapping the canvas, `BuildBar` tower pills stay easily tappable (`min-height: 44px`), and the bottom-left platform `← Games` pill never covers tower buttons (offset `BuildBar` padding or dock layout cleanly).
  - **Verify**: `npm run check:fast`

- [ ] **T21 — Edge-case & regression test suite**
  - Expand `src/projects/tower-defense/game/engine.test.ts` to cover:
    - Selling the same tower twice is a safe no-op.
    - Upgrading past `MAX_TOWER_LEVEL` is rejected cleanly.
    - Placing a tower with exact gold (`gold === cost`) succeeds and leaves `gold === 0`.
    - Switching maps on Title Screen updates active map path and invalidates old path tiles properly.
    - `tick(10)` clamps giant tab-switch deltas safely (`<= 0.05s`) so enemies never teleport past towers.
  - **Verify**: `npm run check:fast`

- [ ] **T22 — Final QA audit & clean production build**
  - Run `npm run map tower-defense` and verify every file is well under the 240-line cap and cleanly structured.
  - Remove any unused starter code left over from `new:project`.
  - Run `npm run check` (all 5 gates: `verify`, `tsc --noEmit`, `eslint`, `vitest`, `vite build`) and verify zero warnings/errors and that `dist/index.html` still loads zero Tower Defense or Three.js bytes on the Hub homepage.
  - **Verify**: `npm run check`

---

## Kickoff Prompt for Cline (Act Mode + Auto-Approve + Compact Prompt)

Copy and paste this single prompt into Cline once your LM Studio model (`qwen3.6-35b-a3b`) is loaded:

```text
Work through `TASKS.md` autonomously from top to bottom, completing ONE unchecked `- [ ]` task at a time.
Follow the Autonomous Loop Protocol at the top of `TASKS.md` strictly:
- Stay inside `src/projects/tower-defense/` (never edit `tower-builder` or `platform` manually).
- Run each task's Verify command (`npm run check:fast` or `npm run check`) and fix any error before checking the task off `- [x]` in `TASKS.md`.
- Once a task passes and is checked off, immediately move on to the next unchecked task without waiting for me.
Start now with the first unchecked task.
```
