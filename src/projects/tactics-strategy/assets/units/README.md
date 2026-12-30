# Unit Portrait & Reference Assets

Battlefield units now render as **true world-space 3D articulated rigs** (`src/projects/tactics-strategy/render/UnitView3D.tsx`, `proceduralRigBuilder.ts`, and `unitModelAdapter.ts`) rather than 2D sprite billboards or sprite sheets.

The `roster/` folder holds tightly cropped `192×192` **active portrait PNGs** wired into `render/chibiRoster.ts` + `render/spriteArt.ts` for the top turn-order HUD bar (`render/DioramaHud.tsx`). The packed sprite sheet `roster/01_knight_sheet.png` was removed during the 3D rig migration.

Original uploaded reference art (`01_KnightSpriteSheet.png` and `02_cavalry.png`–`50_musketeer.png`) remains untouched in this folder for artist reference.

## Active HUD Portrait Rosters

### Crossroads — Kingdom Vanguard vs. Crimson Legion
- **Player:** `01_knight` (Infantry), `04_heavy_knight` (Heavy), `06_crossbowman` (Archer), `02_cavalry` (Cavalry), `03_alchemist` (Healer)
- **Enemy:** `05_dragon_knight` (Infantry), `21_dark_knight` (Heavy), `08_longbowman` (Archer), `02_cavalry_enemy` (Cavalry), `09_cleric` (Healer)

### River Ford — Crown River Watch vs. Frontier Raiders
- **Player:** `20_pikeman` (Infantry), `34_shieldbearer` (Heavy), `06_crossbowman` (Archer), `02_cavalry` (Cavalry), `17_druid` (Healer)
- **Enemy:** `11_barbarian` (Infantry), `31_executioner` (Heavy), `44_witch_hunter` (Archer), `02_cavalry_enemy` (Cavalry), `37_shaman` (Healer)

### Twin Forts — Citadel Order vs. Dark Crusade
- **Player:** `26_rune_knight` (Infantry), `15_paladin` (Heavy), `06_crossbowman` (Archer), `02_cavalry` (Cavalry), `32_bishop` (Healer)
- **Enemy:** `35_crusader` (Infantry), `21_dark_knight` (Heavy), `08_longbowman` (Archer), `02_cavalry_enemy` (Cavalry), `09_cleric` (Healer)
