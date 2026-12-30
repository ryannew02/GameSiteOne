# Unit Sprite Assets

Transparent `256×256` RGBA PNG unit sprites wired into `src/projects/tactics-strategy/render/spriteArt.ts` via `THREE.TextureLoader` (`NearestFilter`, `generateMipmaps = false`, `alphaTest = 0.5`).

Converted from the uploaded magenta-keyed JPEGs with background removal, edge defringing, tight cropping, and bottom-center alignment so feet sit cleanly above the `y + 0.015` contact shadow oval. `cavalry-enemy.png` and `heavy-enemy.png` are crimson-cloth variants derived from `cavalry.png` and `heavy.png` so all 10 faction × class slots have distinct team colors.

## Current Unit Mapping
- `knight.png` → `player-infantry`
- `heavy.png` → `player-heavy`
- `crossbow.png` → `player-archer`
- `cavalry.png` → `player-cavalry`
- `alchemist.png` → `player-healer`
- `lancer.png` → `enemy-infantry`
- `heavy-enemy.png` → `enemy-heavy`
- `archer.png` → `enemy-archer`
- `cavalry-enemy.png` → `enemy-cavalry`
- `cleric.png` → `enemy-healer`
- `mage.png` → saved and keyed for future use

All active sprites natively face right and are flipped horizontally (`scale.x = -1`) when facing left.
