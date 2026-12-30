# Unit Sprite Assets

All 50 original chibi tactical RPG unit sprites (`01_knight.png`–`50_musketeer.png`, `864×1152` RGBA) are kept untouched in this folder.

Tightly cropped, lightly defringed, bottom-aligned `192×192` runtime versions of the **21 active sprites** (~723 KB total) live in `roster/` and are wired into `src/projects/tactics-strategy/render/chibiRoster.ts` + `spriteArt.ts` via `THREE.TextureLoader` (`NearestFilter`, `generateMipmaps = false`, `alphaTest = 0.5`). `02_cavalry_enemy.png` is a crimson-cloth variant of `02_cavalry.png` so cavalry remains mounted and team-distinct on both sides.

## Active Campaign Rosters

### Crossroads — Kingdom Vanguard vs. Crimson Legion
- **Player:** `01_knight` (Infantry), `04_heavy_knight` (Heavy), `06_crossbowman` (Archer), `02_cavalry` (Cavalry), `03_alchemist` (Healer)
- **Enemy:** `05_dragon_knight` (Infantry), `21_dark_knight` (Heavy), `08_longbowman` (Archer), `02_cavalry_enemy` (Cavalry), `09_cleric` (Healer)

### River Ford — Crown River Watch vs. Frontier Raiders
- **Player:** `20_pikeman` (Infantry), `34_shieldbearer` (Heavy), `06_crossbowman` (Archer), `02_cavalry` (Cavalry), `17_druid` (Healer)
- **Enemy:** `11_barbarian` (Infantry), `31_executioner` (Heavy), `44_witch_hunter` (Archer), `02_cavalry_enemy` (Cavalry), `37_shaman` (Healer)

### Twin Forts — Citadel Order vs. Dark Crusade
- **Player:** `26_rune_knight` (Infantry), `15_paladin` (Heavy), `06_crossbowman` (Archer), `02_cavalry` (Cavalry), `32_bishop` (Healer)
- **Enemy:** `35_crusader` (Infantry), `21_dark_knight` (Heavy), `08_longbowman` (Archer), `02_cavalry_enemy` (Cavalry), `09_cleric` (Healer)

All sprites face right natively and are flipped horizontally (`scale.x = -1`) when facing left. Static units use feet-anchored breathing squash-and-stretch plus a subtle weight-shift sway (no vertical bobbing).

## Animated Sprite Sheet Prototype
- **Crossroads Player Knight (`01_knight`):** `01_KnightSpriteSheet.png` (`2560×1600`, raw upload kept untouched) is packed into `roster/01_knight_sheet.png` (`1824×1104`, 8×6 grid of `228×184` fixed-grid-centered, foot-anchored cells, 256-color RGBA ~291 KB).
  - Row 0: Idle (8 frames, `6 fps` smooth breathing)
  - Row 1: Walk (8 frames, `21 fps`)
  - Row 2: Attack slash (8 frames, `19 fps` + forward lunge)
  - Row 3: Death collapse (8 frames, `16 fps`, kept mounted after defeat)
  - Row 4: Dead idle (8 frames, `8 fps` wispy fallen loop for future revive mechanics)
  - Row 5: Footstep dust particles (4 frames, `18 fps`, emitted during walk, lunge, and collapse)
- `roster/01_knight.png` remains used for the square HUD turn-order portrait chip.
