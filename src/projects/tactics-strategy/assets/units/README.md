# Unit Sprite Assets

Transparent `256×256` RGBA PNG unit sprites wired into `src/projects/tactics-strategy/render/spriteArt.ts` via `THREE.TextureLoader` (`NearestFilter`, `generateMipmaps = false`, `alphaTest = 0.5`).

Converted from the uploaded magenta-keyed JPEGs with background removal, edge defringing, tight cropping, and bottom-center alignment so feet sit cleanly above the `y + 0.015` contact shadow oval.

## Current Unit Mapping
- `knight.png` → `player-infantry`, `player-heavy`
- `crossbow.png` → `player-archer`
- `alchemist.png` → `player-healer`
- `lancer.png` → `player-cavalry`, `enemy-infantry`, `enemy-heavy`, `enemy-cavalry`
- `archer.png` → `enemy-archer`
- `cleric.png` → `enemy-healer`
- `mage.png` → saved and keyed for future use

All active sprites natively face right and are flipped horizontally (`scale.x = -1`) when facing left.
