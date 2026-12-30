# TASKS.md — Games Roadmap

> Active Sprint: **Tactics Strategy — HD-2D Visual Polish Pass (v2) (`P01`–`P10`)**  
> Completed Archive: Tactics HD-2D Diorama Upgrade (`G01`–`G13`), Tower Defense (`T01`–`T22`), & Tactics Strategy Core (`T23`–`T46`) below.

---

# Tactics Strategy — HD-2D Visual Polish Pass (v2)

**Rule:** Do not modify simulation/logic files in `game/`. All visual changes stay inside `src/projects/tactics-strategy/render/`. Complete and verify one task per session, then stop.

## Phase 1: Lighting, Palette & Atmosphere (Biggest Immediate Impact)
- [x] **P01 — Cinematic HD-2D lighting rig:** Replace flat bright lighting with:
  - One warm key `directionalLight` (color `#ffdfa8`, intensity `2.2`, high-res shadow map `2048x2048`, `shadow-bias={-0.0004}`, `shadow-radius={3}`).
  - One cool `hemisphereLight` (sky `#6e85a8`, ground `#2c241d`, intensity `0.65`).
  - Subtle `fogExp2` or soft edge vignette (`#161b22`) so the outer edges of the diorama melt smoothly into the dark backdrop.
- [x] **P02 — Warm earthy terrain palette & per-tile variation:** Update procedural canvas textures in `render/` to shift away from neon green toward warm HD-2D tones (olive/ochre grass `#7a8248` / `#8f8d4e`, warm sandstone `#b8a98a`, rich brown cliff dirt `#6d5238`). Use `InstancedMesh.setColorAt()` to apply subtle per-tile brightness/hue jitter (`±8%`) so the board never looks like identical repeating stamps.
- [x] **P03 — Grounding contact shadows under units & props:** Render a soft translucent dark oval shadow mesh (`y + 0.015`, `opacity: 0.45`) directly beneath every unit billboard, tree, and ruin block so nothing appears to float.

## Phase 2: Diorama Geometry & Props
- [x] **P04 — Recessed water, banks & wooden bridges:** Lower water tiles slightly (`y - 0.18`), add a semi-transparent animated water surface (`#3f7f8c`, subtle scrolling highlight/foam strip near tile edges), and render low-poly **wooden plank bridges** (slatted beams + corner posts) on walkable path tiles that cross water.
- [x] **P05 — Multi-height ruins & clustered foliage:** Upgrade single-block ruins into asymmetric crumbling stone walls (`BoxGeometry` clusters of 2–3 heights with bevel/trim variation). Group 2–3 varied-scale pine trees + small round bushes on forest tiles instead of uniform tiny cones.
- [x] **P06 — Subtle grass tufts & edge pebbles:** Add tiny instanced grass-blade/pebble clusters along random plain and hill tile edges to break up straight 90° grid lines.

## Phase 3: Unit Readability & FX
- [x] **P07 — Muted HD-2D sprite palette & crisp outline:** Soften pure `#ffffff`, `#0000ff`, and `#ff0000` on unit sprites to richer medieval tones (slate steel, muted cobalt `#3b6ea5`, warm crimson `#b8433e`, parchment/leather). Keep `NearestFilter` and `alphaTest={0.5}` with a 1px dark outline (`#1c1816`) for figure-ground pop.
- [x] **P08 — Floating torch embers & dust motes:** Add a lightweight `<Points>` particle system spawning slow-drifting warm sparks above torch braziers and faint dust motes drifting across the board.
- [x] **P09 — Recessed glowing Move/Attack borders:** Replace flat solid tile highlights with crisp inset glowing border quads (`blue` `#4ea8ff` for movement, `red` `#ff5a52` for attack, white corner brackets for hovered/selected tile) slightly above the tile surface (`+0.02`).

## Phase 4: Minimalist HD-2D Chrome
- [x] **P10 — Compact turn-order bar & action tray:** Add a dark-slate translucent top turn-order strip (unit portrait chips, thin HP bars, gold highlight border on the active unit) and a minimal bottom-left ability/action tray.

---

# Completed Archive (G01–G13)

## Tactics Strategy — 2.5D HD-2D Diorama Upgrade

**Architecture Rule:** Keep all simulation, grid state, pathfinding, and AI pure TypeScript with zero Three.js imports. All 3D rendering lives in `src/projects/tactics-strategy/render/`. Reuse pre-installed `three`, `@react-three/fiber`, and `@react-three/drei` (do not edit `package.json`). Stay strictly `≤ 240` lines per file in `src/`.

## Phase 1: 3D Scene Foundation & Diorama Board
- [x] **G01 — Mount R3F Canvas shell:** Reuse pre-installed `@react-three/fiber`, `@react-three/drei`, and `three`. Mount a full-viewport `<Canvas>` with `dpr={[1, 2]}` and an **orthographic isometric camera** looking at the board center (touch-friendly pan/zoom via `OrbitControls`). Verify zero console/build errors.
- [x] **G02 — Decoupled snapshot bridge:** Create `render/useDioramaState.ts` reading board state (`map`, `tiles`, `units`, `selectedUnitId`, `cursor`, `reachableTiles`, `attackableIds`, `healableIds`, `movePath`, `forecast`, `notices`) from the headless engine without importing Three.js into `game/`.
- [x] **G03 — Instanced elevated terrain blocks:** Render the active map grid (8×8 Crossroads, 10×8 River Ford, 10×10 Twin Forts) using `InstancedMesh` stepped boxes (`plains`/`forest` = 1.0, `hill` = 1.6, `fortress` = 1.2, `hqPlayer`/`hqEnemy` = 1.25, `water` = 0.4). Apply procedural canvas textures (grass top, forest floor, dirt/cliff sides, cobblestone/fortress, HQ crest) with `NearestFilter` for crisp HD-2D surfaces.
- [x] **G04 — Water plane & diorama base:** Add a recessed translucent water plane across water tiles with a scrolling UV ripple offset, a dark sculpted floating diorama plinth, and dark atmospheric vignette fog around the outer edges.

## Phase 2: Environmental Props & Lighting
- [x] **G05 — Terrain props (trees, fortress ruins, bridges):** Place instanced stylized pine trees/bushes on `forest` tiles, crumbling stone wall blocks/crenellations on `fortress` tiles, HQ flagpoles on `hqPlayer`/`hqEnemy`, and wooden plank bridges where water tiles connect opposing passable banks.
- [x] **G06 — Lighting & warm-vs-cool contrast:** Add one cool soft ambient/hemisphere light, one shadow-casting directional light (`2048×2048` shadow map on desktop, `1024×1024` on mobile), and small warm `pointLight` braziers/torches at HQ flag tiles and key fortress corners.
- [x] **G07 — Toggleable glow / bloom polish:** Add subtle additive glow halos on torch flames and active selection highlights (zero extra postprocessing packages needed; keep glow FX toggleable in Pause & Settings for mobile performance).

## Phase 3: 2.5D Billboard Units & Selection Overlays
- [x] **G08 — Pixel-art billboard unit renderer:** Replace flat 2D circular tokens with camera-facing 2.5D `<Billboard>` / `Sprite` units. Use crisp procedural `16×16` pixel-art canvas textures per unit class (`infantry`, `archer`, `cavalry`, `heavy`, `healer`) and faction (`player` blue / `enemy` red) with `NearestFilter` and `alphaTest={0.5}`.
- [x] **G09 — Grounded tile overlays (Move, Attack, Heal):** Render translucent glowing tile quads slightly above each tile's top surface (`+0.02` Y offset): **blue** for reachable movement tiles, **red** for attackable enemies, **emerald** for healable allies, amber path preview, and **white corner brackets** for the hovered/selected tile.
- [x] **G10 — Raycast tile & unit picking:** Wire `onPointerMove` and `onClick` on the exact stepped terrain top-surface colliders/instances to dispatch hover, select, move, heal, and attack actions directly back to the headless engine. Verify clicking elevated hill tiles picks the top surface accurately.

## Phase 4: Animations, Juice & Diorama HUD
- [x] **G11 — Unit movement, idle bob & hit feedback:** Interpolate unit world positions along the path inside `useFrame` (using refs, never `setState` per frame). Add subtle idle bob, directional facing flip, brief white hit flash, micro HP bars, and floating damage/heal popups.
- [x] **G12 — Floating HD-2D HUD:** Replace the plain outer layout with a dark translucent **top turn-order bar** (pixel portrait chips + tiny HP bars, gold highlight on active unit, Turn/Phase/Audio/Pause/Restart controls) and a compact **bottom-left action bar** (Move, Attack, Ability, Undo, End Turn / Skip AI — keeping `#floating-back-btn` `← Games` clear on desktop and mobile).
- [x] **G13 — Verification & mobile QA:** Add pure unit tests for `dioramaMath.ts`, run `npm run check` (`verify-repo`, `tsc`, `eslint`, `vitest`, `vite build`), confirm low draw calls (instanced terrain/props), and inspect rendered desktop/mobile diorama viewports.

---

# Completed Archive (T01–T46)

Autonomous build & improvement checklist originally engineered for **Cline (Act Mode + Auto-Approve + Compact Prompt)** running local **`qwen3.6-35b-a3b`** (~64K context).

- **Game 1**: Tower Defense (`src/projects/tower-defense/`) — Phases 1–6 (`T01`–`T22`) ✅
- **Game 2**: Turn-Based Strategy (`src/projects/tactics-strategy/`) — Phases 7–12 (`T23`–`T46`) ✅

---

## Autonomous Loop Protocol (Follow Strictly)

1. **One task at a time**: Pick the **first unchecked `- [ ]` task** in order (or within the game/phase requested by the user). Complete only that task.
2. **Stay strictly inside the active project folder**:
   - Phases 1–6 → `src/projects/tower-defense/` only.
   - Phases 7–12 → `src/projects/tactics-strategy/` only.
   - Never read or edit `src/projects/tower-builder/`, the other game folder, or `src/platform/` (except automatic registration via `npm run new:project`).
3. **Orient cheaply**: Run `npm run map tower-defense` or `npm run map tactics-strategy` (1 call) when you need a reminder of files/exports.
4. **Respect all automated guardrails (`npm run verify`)**:
   - Every file in `src/` MUST stay **≤ 240 lines** (aim for 50–170 lines).
   - Everything inside `game/` MUST stay **pure TypeScript** (zero `react`, `react-dom`, `three`, or DOM imports except `AudioContext` in `audio.ts` and `localStorage` in `storage.ts`).
   - All CSS MUST be scoped inside `.proj-<slug>` (`.proj-tower-defense` or `.proj-tactics-strategy`; never style `html`, `body`, `#root`, or `:root`).
   - Never use `: any`, `as any`, `@ts-ignore`, or `@ts-expect-error`.
   - Never use external CDN assets or remote image/audio URLs—draw everything with HTML5 2D Canvas and synthesize SFX with Web Audio.
5. **Verify before checking off**: Run the task's **Verify** command (`npm run check:fast` or `npm run check`). Only change `- [ ]` → `- [x]` in `TASKS.md` **after the command exits with code 0**.
6. **Keep going**: Immediately proceed to the next unchecked task until all tasks in the requested scope are `[x]`.

---

## Required Menus & Exit Paths Standard (Match Tower Builder)

**Both** games MUST match Tower Builder's menu, restart, settings, and platform exit behavior (`tower-builder` uses `HUD.tsx`, `PauseOverlay.tsx`, `GameOverlays.tsx`, `SettingsPickers.tsx`, `useGameControls.ts`, and `PlatformShell.tsx`):

1. **Title Screen (`phase === 'title'`, `z-index: 50`)**:
   - Game title, short subtitle, **live Settings Pickers** (persisted immediately via storage), best stats summary, and a prominent `▶ PLAY` / `▶ Start` button (calls `ensureAudio()` + `engine.start()`).
2. **In-Game HUD Controls**:
   - Always expose icon buttons while actively playing or paused: `⏸` / `▶` (Pause & Settings), `↻` (Quick Restart), and `🔊` / `🔇` (Mute).
   - All HUD buttons stop pointer/click propagation (`onPointerDown` + `onClick`) so clicks never leak onto the canvas, and include descriptive `aria-label` and `title` attributes.
3. **Pause & Settings Overlay (`phase === 'paused'`, `z-index: 40`)**:
   - Clicking the dimmed backdrop resumes play; clicking inside the card stops propagation.
   - Displays `⏸ Paused`, **live Settings Pickers** (same reusable picker component or pause-appropriate settings controls), and three clearly labeled actions:
     - `▶ Resume`
     - `↻ Restart Map` / `↻ Restart Battle`
     - `⌂ Title Screen` (calls `engine.returnToTitle()`)
   - Includes a subtle hint line (e.g., `Tap outside or press P to resume · R to restart`).
4. **Victory & Game Over / Defeat Overlays (`z-index: 45`)**:
   - Crisp stats grid (highlighting Best stat).
   - **400ms restart cooldown bar** (`RESTART_COOLDOWN_MS = 400`) disabling the replay button briefly (`Get Ready…`) so rapid clicks/taps at the end of a round never accidentally wipe the summary screen.
   - Actions: `Play Again` / `↻ Try Again` (plus `∞ Continue Endless` on Tower Defense Victory) and `⌂ Title Screen` (calls `engine.returnToTitle()`).
5. **Keyboard & Lifecycle Handling**:
   - `Escape`: first cancels any active unit/tower/build selection if one is open; otherwise toggles pause while playing or paused.
   - `P`: toggles pause while playing or paused.
   - `R` (ignoring `Ctrl`/`Cmd`/`Alt`): restarts the round immediately while playing or paused.
   - `Space` / `Enter`: primary action (starts game on Title, replays on Game Over/Victory after cooldown, performs primary in-game action while playing).
   - Auto-pause on `document.hidden` (`visibilitychange`) and on React unmount (`useEffect` cleanup), cancelling RAF loops cleanly.
6. **Platform Exit Path (`← Games` Pill)**:
   - Each `manifest.ts` sets `category: 'games'` and `fullscreen: true`, so `PlatformShell` renders `#floating-back-btn` (`← Games`) at `z-index: 80` in the bottom-left corner (`bottom: 16px`, `left: 16px`, ~`120×48px` plus safe-area inset).
   - Keep **all** game overlays strictly below `z-index: 80` (`40` / `45` / `50`) so `← Games` stays visible and clickable from Title, Playing, Paused, Victory, and Game Over/Defeat screens.
   - Keep the bottom-left corner clear of primary buttons on both desktop and mobile viewports.
7. **Headless Engine Contract & Tests**:
   - Expose `start()`, `restart()`, `returnToTitle()`, `pause()`, `resume()`, `togglePause()`, and `toggleMute()`.
   - Vitest tests MUST verify: pause freezes simulation `tick(dt)`, `restart()` resets run state without losing best stats or saved settings, and `returnToTitle()` returns to `'title'` from `paused` / `victory` / `gameover` (`defeat`) while preserving best stats and saved settings.

---

# Game 1: Tower Defense (`src/projects/tower-defense/`)

## Target File Architecture

```text
src/projects/tower-defense/
├── manifest.ts                  # Lazy manifest (`category: 'games'`, `fullscreen: true`)
├── index.tsx                    # Thin root shell (~70L, `.proj-tower-defense` container)
├── styles.css                   # Scoped `.proj-tower-defense` styles (<220L)
├── game/                        # Pure TS domain (100% Vitest testable, no React/Three)
│   ├── types.ts                 # All interfaces, unions, snapshot & event contracts
│   ├── constants.ts             # Grid dimensions (12x8), gold/lives, timing, cooldown (400ms)
│   ├── maps.ts                  # 3 curated grid maps with validated paths
│   ├── towers.ts                # Data-driven tower catalog (Arrow, Cannon, Frost, Laser)
│   ├── waves.ts                 # Data-driven enemy catalog & 12-wave + endless generator
│   ├── storage.ts               # Safe localStorage persistence + createMemoryStorage()
│   ├── audio.ts                 # Web Audio SFX synth (build, shoot, hit, upgrade, wave, win/lose)
│   ├── combat.ts                # Pure math: path movement, targeting, splash, slow, damage
│   ├── engineTypes.ts           # Engine interface & initial/reset snapshot factories
│   ├── engine.ts                # Headless tick(dt) engine (`useSyncExternalStore`-ready)
│   ├── combat.test.ts           # Unit tests for maps, towers, waves, and combat math
│   └── engine.test.ts           # Full headless playthrough, menu & exit-path tests
├── hooks/
│   └── useTowerDefense.ts       # Store subscription, RAF loop, cooldown, keyboard & auto-pause
└── components/
    ├── canvasDraw.ts            # Pure Canvas2D render helpers (grid, path, towers, enemies, FX)
    ├── GameCanvas.tsx           # HiDPI responsive 2D canvas + hover preview + click/tap handler
    ├── TopBar.tsx               # Compact HUD (Gold, Lives, Wave, Score, 1x/2x, ⏸, ↻, 🔊)
    ├── BuildBar.tsx             # Tower shop pills + selected tower Inspector (Upgrade/Sell/Target)
    ├── PauseOverlay.tsx         # Pause & Settings card (speed, mute, map info, Resume/Restart/Title)
    └── Overlays.tsx             # Title (Map Picker + Play), Pause, Victory (Endless), Game Over
```

---

## Phase 1: TD Scaffold & Pure Data Layer

- [x] **T01 — Scaffold isolated `tower-defense` project**
  - Run `npm run new:project tower-defense games`.
  - Update `src/projects/tower-defense/manifest.ts` with:
    - `title: 'Tower Defense'`
    - `tagline: 'Build, upgrade, and defend against escalating enemy waves across 3 tactical maps.'`
    - `icon: '🛡️'`
    - `fullscreen: true`
    - `tags: ['Strategy', '2D Canvas', 'Waves']`
  - **Verify**: `npm run check:fast`

- [x] **T02 — Define domain types & constants**
  - Create `src/projects/tower-defense/game/types.ts` with strict interfaces for:
    - `TdPhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover'`
    - `TowerTypeId = 'arrow' | 'cannon' | 'frost' | 'laser'`
    - `EnemyTypeId = 'scout' | 'soldier' | 'tank' | 'boss'`
    - `TargetPriority = 'first' | 'closest' | 'strongest'`
    - `GridCoord`, `MapDefinition`, `TowerDefinition`, `TowerInstance`, `EnemyDefinition`, `EnemyInstance`, `Projectile`, `Particle`, `FloatingText`, `WaveGroup`, `WaveDefinition`, `TdSnapshot`, `TdEvent`, `TdStorage`
  - Create `src/projects/tower-defense/game/constants.ts`:
    - `GRID_COLS = 12`, `GRID_ROWS = 8`, `START_GOLD = 140`, `START_LIVES = 20`, `SELL_REFUND_RATIO = 0.7`, `MAX_TOWER_LEVEL = 3`, `EARLY_WAVE_BONUS_GOLD = 20`, `TOTAL_CAMPAIGN_WAVES = 12`, `RESTART_COOLDOWN_MS = 400`.
  - **Verify**: `npm run check:fast`

- [x] **T03 — Build 3 curated tactical maps (`maps.ts`)**
  - Create `src/projects/tower-defense/game/maps.ts` with `MAPS` (`as const satisfies Record<string, MapDefinition>`), `MAP_LIST`, and `getMap(id)`:
    1. `meadow-bend` ("Meadow Bend") — classic S-curve with generous central choke points.
    2. `switchback` ("Switchback Ridge") — tight double-hairpin ideal for Frost + Cannon combos.
    3. `citadel-loop` ("Citadel Loop") — spiral path encircling a central high-value island.
  - Each map defines `waypoints: readonly GridCoord[]` (all strictly orthogonal steps inside `12x8`) plus a pure helper `getPathTileSet(map)` returning `Set<string>` (`"col,row"`) for O(1) placement validation so towers can never be placed on path tiles.
  - **Verify**: `npm run check:fast`

- [x] **T04 — Build data-driven tower & wave registries + unit tests**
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

## Phase 2: TD Headless Combat & Simulation Engine

- [x] **T05 — Implement pure combat, movement & targeting math (`combat.ts`)**
  - Create `src/projects/tower-defense/game/combat.ts` with pure, deterministic helpers:
    - `advanceEnemyAlongPath(enemy, waypoints, dt)`: moves enemy smoothly at `speed * slowMultiplier`, updates `pathProgress` (total distance traveled), returns `{ enemy, reachedEnd }`.
    - `pickTarget(tower, enemies, priority)`: selects enemy in range using `'first'` (highest `pathProgress`), `'closest'` (min distance), or `'strongest'` (highest `hp`).
    - `applyProjectileHit(projectile, enemies)`: handles single-target damage, AoE splash radius damage, and frost slow timer refresh without mutating input arrays.
  - Add unit tests in `src/projects/tower-defense/game/combat.test.ts` covering all 3 target priorities, AoE splash hitting multiple enemies, frost slow decay, and enemy reaching exit.
  - **Verify**: `npm run check:fast`

- [x] **T06 — Add safe storage & Web Audio SFX (`storage.ts`, `audio.ts`)**
  - Create `src/projects/tower-defense/game/storage.ts` implementing `TdStorage` (`browserStorage` + `createMemoryStorage()`) for `bestScore`, `bestWave`, `selectedMapId`, and `muted` (all keys prefixed `td_`, wrapped in `try/catch`).
  - Create `src/projects/tower-defense/game/audio.ts` with Web Audio synthesized SFX (`handleTdAudioEvent(event, muted)` and `ensureTdAudio()`): distinct tones for `TOWER_BUILT`, `TOWER_UPGRADED`, `TOWER_SOLD`, `TOWER_SHOT`, `ENEMY_KILLED`, `LIFE_LOST`, `WAVE_STARTED`, `VICTORY`, `GAME_OVER`.
  - **Verify**: `npm run check:fast`

- [x] **T07 — Build headless `TowerDefenseEngine` (`engineTypes.ts`, `engine.ts`)**
  - Create `src/projects/tower-defense/game/engineTypes.ts` (`TowerDefenseEngine` interface + `createInitialTdSnapshot()` + `createResetRunPatch()`).
  - Create `src/projects/tower-defense/game/engine.ts` (`createTowerDefenseEngine(storage?)` + singleton `tdEngine`):
    - Store API: `getSnapshot()`, `subscribe(listener)`, `onEvent(listener)`.
    - Menu/session actions: `selectMap(mapId)`, `start()`, `restart()`, `returnToTitle()`, `pause()`, `resume()`, `togglePause()`, `setSpeed(1 | 2)`, `toggleMute()`. `restart()` and `returnToTitle()` reset run state while preserving `bestScore`, `bestWave`, `selectedMapId`, and `muted`.
    - Gameplay actions: `selectBuildType(type | null)`, `selectTower(towerId | null)`, `placeTower(col, row)` (validates in-bounds, not on path, not occupied, sufficient gold), `upgradeSelectedTower()`, `sellSelectedTower()`, `cycleSelectedTargetPriority()`, `sendNextWave()` (early bonus gold if wave countdown active), `continueEndless()`.
    - Simulation: `tick(rawDt)` (clamps `dt <= 0.05`, skips when not `playing`, multiplies by `gameSpeed`, spawns wave enemies, updates movement/leaks, fires towers, moves projectiles, applies hits/bounties/kills, updates particles & floating texts, checks wave clear / victory on wave 12 / game over at `lives <= 0`).
  - Keep `engine.ts` ≤ 220 lines (delegate combat/wave spawning helpers to `combat.ts`).
  - **Verify**: `npm run check:fast`

- [x] **T08 — Write full headless playthrough & menu state tests (`engine.test.ts`)**
  - Create `src/projects/tower-defense/game/engine.test.ts` testing:
    - Invalid placements rejected (on path tile, out of bounds, occupied tile, insufficient gold).
    - Valid placement deducts gold, selects/upgrades tower up to level 3, cycles target priority, sells tower for 70% refund and frees the tile.
    - Simulated wave combat: Arrow + Frost towers kill Wave 1 enemies, award gold & score, clear wave, and advance to Wave 2.
    - Enemy leak decrements lives and triggers `gameover` at 0 lives while persisting `bestScore` & `bestWave`.
    - Pause freezes `tick(dt)`; `restart()` and `returnToTitle()` (from `playing`, `paused`, `victory`, `gameover`) reset run state cleanly without losing `bestScore`, `bestWave`, `selectedMapId`, or `muted`.
  - **Verify**: `npm run check`

---

## Phase 3: TD Canvas2D Renderer & Controls

- [x] **T09 — Create React store hook, RAF loop, cooldown & controls (`useTowerDefense.ts`)**
  - Create `src/projects/tower-defense/hooks/useTowerDefense.ts`:
    - `useTdSnapshot()` via `useSyncExternalStore(tdEngine.subscribe, tdEngine.getSnapshot)`.
    - `useTdLoop()`: runs `requestAnimationFrame` calling `tdEngine.tick(dt)` while `phase === 'playing'`, subscribes `handleTdAudioEvent`, runs `RESTART_COOLDOWN_MS` (400ms) timer on `victory` / `gameover`, auto-pauses on `document.hidden`, and binds keyboard shortcuts:
      - `1`–`4` select tower build type; `U` upgrade selected tower; `S` sell selected tower.
      - `Escape`: clears active build/tower selection if one is open; otherwise toggles pause while `playing` or `paused`.
      - `P`: toggles pause while `playing` or `paused`.
      - `R` (ignoring `Ctrl`/`Cmd`/`Alt`): restarts while `playing` or `paused`.
      - `Space`/`Enter`: starts game on `title`, replays on `victory`/`gameover` (when cooldown ≤ 0), sends next wave while `playing`.
  - **Verify**: `npm run check:fast`

- [x] **T10 — Build clean procedural Canvas2D drawing helpers (`canvasDraw.ts`)**
  - Create `src/projects/tower-defense/components/canvasDraw.ts` (≤ 200 lines) with crisp, light-tactical visuals:
    - Textured terrain tiles with subtle grid hairlines, distinct paved path road with directional chevrons, green spawn gate, and citadel exit marker.
    - Hover tile highlight (green translucent + dashed range preview circle when valid; red tint when invalid).
    - Selected tower translucent range ring + distinct vector art for each tower type (`arrow`, `cannon`, `frost`, `laser`) + level pips (`1–3`).
    - Distinct enemy silhouettes (`scout`, `soldier`, `tank`, `boss`), frost-blue chill ring when slowed, and HP bars above damaged enemies.
    - Projectiles (including brief laser beam flash), hit particles, and rising floating gold/damage texts.
  - **Verify**: `npm run check:fast`

- [x] **T11 — Build responsive HiDPI `GameCanvas.tsx`**
  - Create `src/projects/tower-defense/components/GameCanvas.tsx`:
    - Uses `ResizeObserver` + `window.devicePixelRatio` (capped at `2`) for sharp `12:8` scaling on desktop and mobile.
    - Converts pointer/touch coordinates cleanly into `(col, row)` grid coordinates.
    - Tracks hover tile on desktop pointer move; on click/tap: selects existing tower, else attempts `tdEngine.placeTower(col, row)` if a build type is selected, else clears selection.
  - **Verify**: `npm run check`

---

## Phase 4: TD Menus, HUD & Exit Paths (Match Tower Builder)

- [x] **T12 — Build compact `TopBar.tsx` HUD**
  - Create `src/projects/tower-defense/components/TopBar.tsx`:
    - Displays Gold (`💰`), Lives (`❤️`), Wave (`Wave X / 12` or `Endless W`), and Score.
    - Action controls matching Tower Builder: Speed (`1×`/`2×`), Pause & Settings (`⏸`/`▶`), Quick Restart (`↻`), and Mute (`🔊`/`🔇`).
    - All controls call `stopPropagation()` on `onPointerDown` and `onClick`, with clear `aria-label`s and `title` tooltips (e.g., `"Restart Map (R)"`).
  - **Verify**: `npm run check:fast`

- [x] **T13 — Build `BuildBar.tsx` tower shop & selected tower inspector**
  - Create `src/projects/tower-defense/components/BuildBar.tsx`:
    - Bottom dock showing all 4 tower buttons (name, cost, color swatch, hotkey `1–4`, disabled styling when `gold < cost`, active highlight when selected).
    - Right-hand "Next Wave" button (shows countdown or `▶ Send Wave (+20g)` when early-send is available).
    - When a placed tower is selected, shows a crisp Inspector strip with tower name + level, stats (`DMG`, `RNG`, `RATE`), **Upgrade** (cost or `MAX`), **Target** cycle (`First` / `Closest` / `Strongest`), and **Sell** (exact refund gold).
  - **Verify**: `npm run check:fast`

- [x] **T14 — Build `PauseOverlay.tsx` and `Overlays.tsx` (follow Menus & Exit Paths Standard)**
  - Create `src/projects/tower-defense/components/PauseOverlay.tsx` (`z-index: 40`):
    - Backdrop click resumes (`tdEngine.resume()`); card stops propagation.
    - Displays `⏸ Paused`, active map badge, live **Settings** controls (`1×`/`2×` Speed toggle + Mute toggle), plus `▶ Resume`, `↻ Restart Map`, and `⌂ Title Screen` (`tdEngine.returnToTitle()`).
    - Hint line: `Tap outside or press P to resume · R to restart`.
  - Create `src/projects/tower-defense/components/Overlays.tsx`:
    - **Title Overlay (`z-index: 50`)**: Title, subtitle, live **Map Picker** pills (`Meadow Bend`, `Switchback Ridge`, `Citadel Loop`), Best Wave & Best Score summary, and `▶ Start Defense` CTA.
    - **Victory Overlay (`z-index: 45`)**: Stats grid (Score, Lives Left, Best Score) + 400ms cooldown bar + `∞ Continue Endless`, `↻ Play Again`, and `⌂ Title Screen`.
    - **Game Over Overlay (`z-index: 45`)**: Stats grid (Wave Reached, Final Score, Best Score, Best Wave) + 400ms cooldown bar + `↻ Try Again` and `⌂ Title Screen`.
    - Note: Keep every overlay below `z-index: 80` so the platform `← Games` pill remains clickable on all screens.
  - **Verify**: `npm run check:fast`

- [x] **T15 — Assemble `index.tsx` and scoped `styles.css`**
  - Update `src/projects/tower-defense/index.tsx` to mount `.proj-tower-defense` with `TopBar`, `GameCanvas`, `BuildBar`, and `Overlays`, wiring `useTdLoop()` and auto-pausing `tdEngine.pause()` on unmount.
  - Update `src/projects/tower-defense/styles.css` (≤ 220 lines, strictly scoped under `.proj-tower-defense`, clean modern slate/light-accented tactical palette cohesive with Project Hub, respecting safe-area insets and keeping bottom-left ~`120×48px` clear for `#floating-back-btn` `← Games`).
  - **Verify**: `npm run check`

---

## Phase 5: TD Gameplay Depth & Game Feel

- [x] **T16 — Add hit particles & floating gold/reward popups**
  - Enhance `engine.ts` + `canvasDraw.ts`: enemy kills spawn 6–10 radial particles and rising `+$N`; cannon splash spawns expanding shockwave ring; leaks flash `-1 ♥` at exit; cap active particles (`<= 120`).
  - **Verify**: `npm run check:fast`

- [x] **T17 — Add Next-Wave Preview & Early-Send Bonus polish**
  - Add compact next-wave preview badge in `BuildBar.tsx` (e.g. `Next: 8× Scout, 2× Tank`).
  - Award `EARLY_WAVE_BONUS_GOLD` + floating `+$20 Early!` notice on early send; add unit test in `engine.test.ts`.
  - **Verify**: `npm run check:fast`

- [x] **T18 — Polish Endless Mode scaling & Victory transition**
  - Verify Wave 12 → `victory`, persists `bestWave`/`bestScore`, `Continue Endless` enters Wave 13+ with scaled HP/bounty and `Endless · Wave 13` label.
  - Add headless test in `engine.test.ts` simulating Wave 12 → `victory` → `continueEndless()` → Wave 13 spawn.
  - **Verify**: `npm run check:fast`

- [x] **T19 — Refine Web Audio SFX ergonomics**
  - Add `45ms` cooldown throttling for `TOWER_SHOT` in `audio.ts` so `2×` speed never clips; unlock `AudioContext` cleanly on first interaction.
  - **Verify**: `npm run check`

---

## Phase 6: TD Responsive Polish, Edge Cases & Final QA

- [x] **T20 — Responsive mobile layout & `← Games` pill clearance**
  - Refine `src/projects/tower-defense/styles.css` (`max-width: 720px`) so `TopBar` wraps cleanly, `BuildBar` buttons keep `min-height: 44px`, and `#floating-back-btn` (`← Games`) never covers tower buttons or overlay CTAs.
  - **Verify**: `npm run check:fast`

- [x] **T21 — Edge-case & menu/exit-path regression tests**
  - Expand `src/projects/tower-defense/game/engine.test.ts`:
    - Double-selling the same tower is a safe no-op; upgrading past `MAX_TOWER_LEVEL` is rejected; placing with exact gold leaves `0`.
    - Switching maps on Title updates path and invalidates old path tiles.
    - `tick(10)` clamps giant deltas (`<= 0.05s`).
    - Menu transitions: `pause()` → `restart()` enters `playing` reset; `pause()` / `victory` / `gameover` → `returnToTitle()` enters `title` preserving `bestScore`, `bestWave`, `selectedMapId`, `muted`.
  - **Verify**: `npm run check:fast`

- [x] **T22 — Final TD QA audit & clean production build**
  - Run `npm run map tower-defense`; confirm every file is under 240 lines, remove any leftover starter code, and confirm all overlays stay `< z-index: 80` so `← Games` is always reachable.
  - **Verify**: `npm run check`

---

# Game 2: Turn-Based Strategy (`src/projects/tactics-strategy/`)

## Target File Architecture

```text
src/projects/tactics-strategy/
├── manifest.ts                  # Lazy manifest (`category: 'games'`, `fullscreen: true`)
├── index.tsx                    # Thin root shell (~70L, `.proj-tactics-strategy` container)
├── styles.css                   # Scoped `.proj-tactics-strategy` styles (<220L)
├── game/                        # Pure TS domain (100% Vitest testable, no React/Three)
│   ├── types.ts                 # Phases, terrain, units, actions, snapshot, events, storage
│   ├── constants.ts             # Cooldown (400ms), AI step pacing, turn limits, difficulty defs
│   ├── terrain.ts               # Terrain catalog (plains, forest, hill, water, fortress/HQ)
│   ├── units.ts                 # Unit catalog (Infantry, Archer, Cavalry, Heavy, Healer)
│   ├── maps.ts                  # 3 balanced tactical grid maps + starting squads + HQ coords
│   ├── pathfinding.ts           # BFS/Dijkstra reachable tiles, shortest path, attack/heal ranges
│   ├── combat.ts                # Damage formula, terrain defense, counterattack, heal, win checks
│   ├── ai.ts                    # Pure greedy AI planner (1 discrete action per call)
│   ├── storage.ts               # Safe localStorage (`ts_` prefix) + createMemoryStorage()
│   ├── audio.ts                 # Web Audio SFX synth (select, move, attack, heal, win/lose)
│   ├── engineTypes.ts           # TacticsEngine interface + initial/reset snapshot factories
│   ├── engine.ts                # Headless turn engine (`useSyncExternalStore`-ready)
│   ├── combat.test.ts           # Unit tests for terrain, maps, pathfinding, combat & healing
│   └── engine.test.ts           # Turn loop, undo, AI, win/defeat, menu & exit-path tests
├── hooks/
│   └── useTactics.ts            # Store hook, RAF enemy-turn loop, cooldown, keys & auto-pause
└── components/
    ├── boardDraw.ts             # Pure Canvas2D board, range highlights, units, cursor & popups
    ├── BoardCanvas.tsx          # HiDPI responsive grid canvas + hover + click/tap handler
    ├── TopBar.tsx               # Compact HUD (Turn #, Phase, Units, ⏸, ↻, 🔊)
    ├── UnitPanel.tsx            # Selected unit card + terrain info + Undo/Wait/End Turn/Skip AI
    ├── SettingsPickers.tsx      # Reusable Map + Difficulty pickers (Title & Pause menu)
    ├── PauseOverlay.tsx         # Pause & Settings card (pickers, Mute, Resume/Restart/Title)
    └── Overlays.tsx             # Title, Pause, Turn Banner, Victory & Defeat overlays
```

---

## Phase 7: Strategy Scaffold & Pure Data Layer

- [x] **T23 — Scaffold isolated `tactics-strategy` project**
  - Run `npm run new:project tactics-strategy games`.
  - Update `src/projects/tactics-strategy/manifest.ts` with:
    - `title: 'Tactics Strategy'`
    - `tagline: 'Command squads across terrain grids, outmaneuver AI, and capture the enemy HQ.'`
    - `icon: '♟️'`
    - `fullscreen: true`
    - `tags: ['Strategy', 'Turn-Based', '2D Canvas']`
  - **Verify**: `npm run check:fast`

- [x] **T24 — Define strategy types & constants (`types.ts`, `constants.ts`)**
  - Create `src/projects/tactics-strategy/game/types.ts`:
    - `TsPhase = 'title' | 'playerTurn' | 'enemyTurn' | 'paused' | 'victory' | 'defeat'`
    - `Faction = 'player' | 'enemy'`
    - `TerrainId = 'plains' | 'forest' | 'hill' | 'water' | 'fortress' | 'hqPlayer' | 'hqEnemy'`
    - `UnitTypeId = 'infantry' | 'archer' | 'cavalry' | 'heavy' | 'healer'`
    - `DifficultyId = 'easy' | 'normal' | 'hard'`
    - `GridCoord`, `TerrainDef`, `UnitDef`, `UnitInstance`, `MapDef`, `MoveUndo`, `FloatingNotice`, `TsSnapshot`, `TsEvent`, `TsStorage`
  - Create `src/projects/tactics-strategy/game/constants.ts`:
    - `RESTART_COOLDOWN_MS = 400`, `AI_STEP_INTERVAL_SEC = 0.45`, `TURN_BANNER_MS = 950`, `DIFFICULTIES` (`easy`/`normal`/`hard` with enemy stat & aggression multipliers).
  - **Verify**: `npm run check:fast`

- [x] **T25 — Build terrain & unit catalogs (`terrain.ts`, `units.ts`)**
  - Create `src/projects/tactics-strategy/game/terrain.ts` with `TERRAIN` (`moveCost`, `defenseBonus`, `passable`, `color`, `label`): `plains` (1, 0), `forest` (2, 2), `hill` (2, 3), `water` (99, 0, impassable), `fortress` (1, 3), `hqPlayer` (1, 3), `hqEnemy` (1, 3).
  - Create `src/projects/tactics-strategy/game/units.ts` with `UNITS`:
    - `infantry` (balanced melee, MOV 3, RNG 1)
    - `archer` (ranged, MOV 3, RNG 2–3, no melee counterattack)
    - `cavalry` (fast flanker, MOV 4, RNG 1, high ATK, lower DEF)
    - `heavy` (armored tank, MOV 2, RNG 1, high HP & DEF)
    - `healer` (support, MOV 3, `healRange: 1`, `healAmount: 10`, light self-defense)
  - **Verify**: `npm run check:fast`

- [x] **T26 — Create 3 balanced grid maps & data tests (`maps.ts`, `combat.test.ts`)**
  - Create `src/projects/tactics-strategy/game/maps.ts` with `MAPS`, `MAP_LIST`, `getMap(id)`, `getTileAt(map, col, row)`:
    1. `crossroads` ("Crossroads", 8×8) — symmetric valley with central fortress and balanced 5v5 squads.
    2. `river-ford` ("River Ford", 10×8) — river choke crossings forcing Archer/Heavy control.
    3. `twin-forts` ("Twin Forts", 10×10) — forested flanks and twin hills rewarding Cavalry maneuvers.
  - Create `src/projects/tactics-strategy/game/combat.test.ts` validating map row/col dimensions, passable HQ tiles, starting squads standing on valid unoccupied passable tiles, and unit/terrain definitions.
  - **Verify**: `npm run check`

---

## Phase 8: Pathfinding, Combat, AI & Headless Engine

- [x] **T27 — Implement BFS/Dijkstra pathfinding & range helpers (`pathfinding.ts`)**
  - Create `src/projects/tactics-strategy/game/pathfinding.ts` (pure, deterministic):
    - `manhattan(a, b)`
    - `getReachableTiles(unit, map, units)`: movement budget respecting terrain `moveCost`, impassable tiles, and enemy unit blocking (allies passable to move through, not to stop on).
    - `findMovePath(unit, dest, map, units)`: returns orthogonal tile path for clean preview arrows.
    - `getAttackableEnemyIds(unit, fromPos, units)` and `getHealableAllyIds(unit, fromPos, units)`.
  - Expand `combat.test.ts` to verify forest/water blocking, enemy blocking, and Archer min/max range (`2–3`).
  - **Verify**: `npm run check:fast`

- [x] **T28 — Implement combat, counterattack, healing & victory rules (`combat.ts`)**
  - Create `src/projects/tactics-strategy/game/combat.ts` (pure, no mutations):
    - `previewAttack(attacker, defender, map, diff)`: computes expected damage (`max(2, atk - def - terrainBonus)` scaled by difficulty for enemy units) and whether defender will counterattack (survives + distance within defender's min/max range).
    - `resolveAttack(attacker, defender, map, diff)`: applies damage + counterattack, returns updated units & combat event summary.
    - `resolveHeal(healer, ally)`: restores up to `maxHp`.
    - `checkOutcome(units, map)`: `'victory'` if all enemies defeated or player unit ends turn on `hqEnemy`; `'defeat'` if all player units defeated or enemy unit ends turn on `hqPlayer`; else `null`.
  - Add unit tests in `combat.test.ts` covering terrain defense, counterattack skipping out-of-range Archers, healing capping at `maxHp`, rout win, and HQ capture win.
  - **Verify**: `npm run check:fast`

- [x] **T29 — Build pure greedy enemy AI planner (`ai.ts`)**
  - Create `src/projects/tactics-strategy/game/ai.ts` with `planNextEnemyAction(units, map, difficulty)`:
    - Picks the first un-acted enemy unit and chooses the best deterministic action from its reachable tiles:
      1. Capture `hqPlayer` immediately if reachable and unobstructed.
      2. Heal most wounded ally (for `healer`) if hurt ally is in range.
      3. Attack killable player unit (else lowest remaining HP / highest value target) preferring defensive terrain (`hill`/`forest`/`fortress`).
      4. Otherwise advance closer (Manhattan distance) to nearest player unit or `hqPlayer`.
  - Returns a typed discrete action (`move` / `attack` / `heal` / `wait` / `done`) so `engine.ts` animates step-by-step smoothly.
  - **Verify**: `npm run check:fast`

- [x] **T30 — Add safe storage & Web Audio SFX (`storage.ts`, `audio.ts`)**
  - Create `src/projects/tactics-strategy/game/storage.ts` (`ts_` prefix, `browserStorage` + `createMemoryStorage()`): `selectedMapId`, `difficulty`, `muted`, `wins`, `gamesPlayed`, `bestTurnsByMap`.
  - Create `src/projects/tactics-strategy/game/audio.ts` (`ensureTsAudio()`, `handleTsAudioEvent(event, muted)`): clean synthesized tones for select, move, attack, heal, unit defeat, turn start, victory, defeat.
  - **Verify**: `npm run check:fast`

- [x] **T31 — Build headless `TacticsEngine` (`engineTypes.ts`, `engine.ts`)**
  - Create `src/projects/tactics-strategy/game/engineTypes.ts` (`TacticsEngine` interface, `createInitialTacticsSnapshot()`, `createResetBattlePatch()`).
  - Create `src/projects/tactics-strategy/game/engine.ts` (`createTacticsEngine(storage?)` + singleton `tacticsEngine`):
    - Menu/session actions: `selectMap(id)`, `selectDifficulty(id)`, `start()`, `restart()`, `returnToTitle()`, `pause()`, `resume()`, `togglePause()`, `toggleMute()`. `pause()` stores `pausedFromPhase` (`'playerTurn' | 'enemyTurn'`) so `resume()` restores the exact turn phase!
    - Gameplay actions: `setCursor(col, row)`, `selectTile(col, row)`, `clearSelection()`, `moveSelectedUnit(col, row)` (records `moveUndo` snapshot until attack/heal/wait/endTurn), `undoLastMove()`, `attackTarget(enemyId)`, `healTarget(allyId)`, `waitSelectedUnit()`, `endPlayerTurn()`, `skipEnemyTurn()`.
    - Simulation: `tick(rawDt)` advances AI action timer during `enemyTurn` only (clamps `dt <= 0.05`, skipped when `paused`), updates floating combat popups, and persists wins/best turns on victory.
  - Keep `engine.ts` ≤ 230 lines (delegate AI/combat cleanly to `ai.ts` & `combat.ts`).
  - **Verify**: `npm run check:fast`

- [x] **T32 — Write headless turn loop, AI & menu tests (`engine.test.ts`)**
  - Create `src/projects/tactics-strategy/game/engine.test.ts` testing:
    - Selecting, moving (valid vs blocked), and `undoLastMove()` restoring unit position & clearing after attack/wait.
    - Attacking, counterattacking, healing, and ending turn into `enemyTurn`.
    - AI completes enemy turn automatically across `tick(dt)` calls and returns to `playerTurn` (turn counter increments), plus `skipEnemyTurn()` finishes instantly.
    - Pausing mid-`playerTurn` and mid-`enemyTurn` freezes `tick(dt)` and resumes back to the exact previous phase.
    - `restart()` and `returnToTitle()` (from `playerTurn`, `paused`, `victory`, `defeat`) reset battle state cleanly while preserving `selectedMapId`, `difficulty`, `muted`, `wins`, and `bestTurnsByMap`.
  - **Verify**: `npm run check`

---

## Phase 9: Strategy Canvas2D Board & Controls

- [x] **T33 — Build `useTactics.ts` hook (RAF, cooldown, keys & auto-pause)**
  - Create `src/projects/tactics-strategy/hooks/useTactics.ts`:
    - `useTacticsSnapshot()` via `useSyncExternalStore`.
    - `useTacticsLoop()`: RAF loop calling `tacticsEngine.tick(dt)` (active during `enemyTurn` / popup animations), audio subscription, `400ms` end-screen cooldown timer on `victory` / `defeat`, auto-pause on `document.hidden`.
    - Keyboard bindings:
      - Arrows/`WASD` move tactical cursor; `Enter`/`Space` acts on cursor (or starts on `title`, replays on `victory`/`defeat` after cooldown).
      - `Z` undoes last move; `E` ends player turn.
      - `Escape`: clears unit selection if one is selected; otherwise toggles pause while in active/paused battle.
      - `P`: toggles pause; `R` (no `Ctrl`/`Cmd`/`Alt`) restarts battle.
  - **Verify**: `npm run check:fast`

- [x] **T34 — Build procedural tactical Canvas2D drawer (`boardDraw.ts`)**
  - Create `src/projects/tactics-strategy/components/boardDraw.ts` (≤ 200 lines):
    - Crisp light-tactical terrain palette: meadow plains, conifer-dotted forest, shaded hill contour, rippled water, stone fortress, blue player HQ & crimson enemy HQ flags.
    - Translucent blue reachable-move overlay, amber path preview arrow, red attack-target ring, green heal-target ring, subtle keyboard cursor box.
    - Distinct vector unit emblems (shield/sword Infantry, bow Archer, chevron Cavalry, armor Heavy, cross Healer), faction badge, muted opacity for acted units, crisp HP bar below each unit, and floating damage/heal popups.
  - **Verify**: `npm run check:fast`

- [x] **T35 — Build responsive HiDPI `BoardCanvas.tsx`**
  - Create `src/projects/tactics-strategy/components/BoardCanvas.tsx`:
    - `ResizeObserver` + DPR cap (`<= 2`) sizing cleanly inside viewport aspect ratio.
    - Converts pointer/touch coordinates into `(col, row)` grid coordinates; updates hover cursor on desktop pointer move; dispatches `tacticsEngine.selectTile(col, row)` on click/tap.
  - **Verify**: `npm run check`

---

## Phase 10: Strategy Menus, HUD & Exit Paths (Match Tower Builder)

- [x] **T36 — Build compact `TopBar.tsx` HUD**
  - Create `src/projects/tactics-strategy/components/TopBar.tsx`:
    - Displays `Turn N`, Phase badge (`Your Turn` / `Enemy Turn` / `Paused`), and unit counts (`You X · AI Y`).
    - Icon controls matching Tower Builder: Pause & Settings (`⏸`/`▶`), Quick Restart (`↻`), and Mute (`🔊`/`🔇`).
    - All controls call `stopPropagation()` on `onPointerDown` + `onClick` with clear `aria-label` and `title` (`"Restart Battle (R)"`).
  - **Verify**: `npm run check:fast`

- [x] **T37 — Build `UnitPanel.tsx` inspector & turn actions**
  - Create `src/projects/tactics-strategy/components/UnitPanel.tsx`:
    - Shows selected unit (name, faction, `HP`, `ATK`, `DEF`, `MOV`, `RNG`) plus current tile terrain name & defense bonus (`+2 DEF`).
    - Contextual buttons: `↩ Undo` (enabled when `moveUndo` exists), `Wait`, `End Turn →` (during `playerTurn`), and `Skip AI ⏭` (during `enemyTurn`).
    - Shows compact combat forecast preview (`DMG 9 · Counter 4`) when hovering/targeting an enemy.
  - **Verify**: `npm run check:fast`

- [x] **T38 — Build `SettingsPickers.tsx` & `PauseOverlay.tsx`**
  - Create `src/projects/tactics-strategy/components/SettingsPickers.tsx` (reused on both Title Screen and Pause Menu):
    - **Map Picker** pills (`Crossroads`, `River Ford`, `Twin Forts`).
    - **Difficulty Picker** pills (`Easy`, `Normal`, `Hard`) with concise description line.
  - Create `src/projects/tactics-strategy/components/PauseOverlay.tsx` (`z-index: 40`):
    - Backdrop click resumes (`tacticsEngine.resume()`); card stops propagation.
    - Displays `⏸ Paused`, `<SettingsPickers />`, Mute toggle, and three buttons: `▶ Resume`, `↻ Restart Battle`, `⌂ Title Screen` (`tacticsEngine.returnToTitle()`).
    - Note under pickers when mid-battle: map/difficulty changes take effect on next restart (or wire immediate `restart()` confirmation clearly via helper text).
    - Hint line: `Tap outside or press P to resume · R to restart`.
  - **Verify**: `npm run check:fast`

- [x] **T39 — Build `Overlays.tsx` (Title, Turn Banner, Victory & Defeat)**
  - Create `src/projects/tactics-strategy/components/Overlays.tsx`:
    - **Title Overlay (`z-index: 50`)**: Game title, short subtitle, `<SettingsPickers />`, Best Record / Wins summary, and `▶ Start Battle` CTA.
    - **Pause Overlay**: Renders `<PauseOverlay />` when `phase === 'paused'`.
    - **Turn Banner** (non-blocking toast when switching `Your Turn` / `Enemy Turn`).
    - **Victory Overlay (`z-index: 45`)**: Stats grid (Turns Taken, Best Turns, Units Lost, Total Wins) + 400ms cooldown bar + `↻ Play Again` and `⌂ Title Screen`.
    - **Defeat Overlay (`z-index: 45`)**: Stats grid (Turns Survived, Enemies Remaining, Total Wins, Best Map) + 400ms cooldown bar + `↻ Try Again` and `⌂ Title Screen`.
    - Keep every overlay below `z-index: 80` so `#floating-back-btn` (`← Games`) is always reachable.
  - **Verify**: `npm run check:fast`

- [x] **T40 — Assemble `index.tsx` and scoped `styles.css`**
  - Update `src/projects/tactics-strategy/index.tsx` to mount `.proj-tactics-strategy` with `TopBar`, `BoardCanvas`, `UnitPanel`, and `Overlays`, wiring `useTacticsLoop()` and auto-pausing `tacticsEngine.pause()` on unmount.
  - Update `src/projects/tactics-strategy/styles.css` (≤ 220 lines, strictly scoped under `.proj-tactics-strategy`, clean modern light-tactical palette cohesive with Project Hub, respecting safe-area insets and keeping bottom-left ~`120×48px` clear for `← Games`).
  - **Verify**: `npm run check`

---

## Phase 11: Strategy Combat Feedback & Polish

- [x] **T41 — Add floating damage/heal popups & attack preview highlights**
  - Enhance `boardDraw.ts` and `engine.ts` so attacks spawn crisp floating `-N` (and counter `-M`), heals spawn `+N`, captures flash `HQ Captured!`, and hovering an attackable enemy renders an inline projected damage badge.
  - **Verify**: `npm run check:fast`

- [x] **T42 — Polish enemy turn pacing, `Skip AI` & turn banners**
  - Ensure AI steps smoothly (`AI_STEP_INTERVAL_SEC`) so players can read every move/attack, clicking `Skip AI` resolves remaining AI actions instantaneously without skipping victory/defeat checks, and Turn Banner displays briefly (`TURN_BANNER_MS`).
  - **Verify**: `npm run check:fast`

- [x] **T43 — Refine Web Audio SFX ergonomics**
  - Throttle rapid AI move SFX in `audio.ts` (`>= 80ms`) during `Skip AI` bursts so audio never clips, and unlock `AudioContext` on first tap/key press.
  - **Verify**: `npm run check`

---

## Phase 12: Strategy Responsive Polish, Edge Cases & Final QA

- [x] **T44 — Responsive mobile layout & `← Games` pill clearance**
  - Refine `src/projects/tactics-strategy/styles.css` (`max-width: 720px`) so `TopBar` wraps cleanly, `UnitPanel` buttons stay `min-height: 44px`, and `#floating-back-btn` (`← Games`) never covers unit actions or overlay buttons.
  - **Verify**: `npm run check:fast`

- [x] **T45 — Edge-case & menu/exit-path regression tests**
  - Expand `src/projects/tactics-strategy/game/engine.test.ts`:
    - Cannot move/act with an already-acted unit or enemy unit during `playerTurn`.
    - Undo is disabled after attacking, healing, waiting, or ending turn.
    - `tick(10)` clamps safely and advances at most one AI step per frame (never hangs/teleports).
    - Victory & defeat persist `wins`/`gamesPlayed`/`bestTurnsByMap` properly without overwriting a lower `bestTurns` record with a higher turn count.
    - Menu transitions: pausing during `enemyTurn` resumes `enemyTurn`; `returnToTitle()` from `paused` / `victory` / `defeat` enters `title` preserving settings and records.
  - **Verify**: `npm run check:fast`

- [x] **T46 — Final Strategy QA audit & clean production build**
  - Run `npm run map tactics-strategy`; confirm every file is under 240 lines, remove unused starter code, confirm all overlays stay `< z-index: 80` for unobstructed `← Games` exit on every screen, and run full verification.
  - **Verify**: `npm run check`

---

## Kickoff Prompts for Cline (Act Mode + Auto-Approve + Compact Prompt)

**Run both games sequentially (Tower Defense first, then Turn-Based Strategy):**

```text
Work through `TASKS.md` autonomously from top to bottom, completing ONE unchecked `- [ ]` task at a time.
Follow the Autonomous Loop Protocol and the Required Menus & Exit Paths Standard in `TASKS.md` strictly:
- Edit only the active game's folder (`src/projects/tower-defense/` for Phases 1–6, `src/projects/tactics-strategy/` for Phases 7–12). Never edit `tower-builder` or `platform` manually.
- Run each task's Verify command (`npm run check:fast` or `npm run check`) and fix any error before checking it off `- [x]` in `TASKS.md`.
- Once a task passes and is checked off, immediately move on to the next unchecked task without waiting for me.
Start now with the first unchecked task.
```

**Run Game 1 only (Tower Defense — Phases 1–6):**

```text
Complete ONLY Game 1 (Tower Defense, Tasks T01–T22, Phases 1–6) in `TASKS.md`, one unchecked `- [ ]` task at a time.
Follow the Autonomous Loop Protocol and Required Menus & Exit Paths Standard strictly, stay inside `src/projects/tower-defense/`, run each task's Verify command before checking it off, and stop after T22 passes `npm run check`.
```

**Run Game 2 only (Turn-Based Strategy — Phases 7–12):**

```text
Complete ONLY Game 2 (Turn-Based Strategy, Tasks T23–T46, Phases 7–12) in `TASKS.md`, one unchecked `- [ ]` task at a time.
Follow the Autonomous Loop Protocol and Required Menus & Exit Paths Standard strictly, stay inside `src/projects/tactics-strategy/`, run each task's Verify command before checking it off, and stop after T46 passes `npm run check`.
```
