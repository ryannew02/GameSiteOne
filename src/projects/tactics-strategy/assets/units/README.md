# Unit Sprite Assets

Placeholder folder for custom Tactics Strategy unit sprites (currently rendered procedurally in `src/projects/tactics-strategy/render/spriteArt.ts`).

## Recommended Naming
Match the existing `spriteKey(typeId, faction)` convention (`${faction}-${typeId}.png`):

- **Factions:** `player`, `enemy`
- **Unit classes:** `infantry`, `archer`, `cavalry`, `heavy`, `healer`
- **Examples:** `player-infantry.png`, `enemy-cavalry.png`, `player-healer.png`

## Rendering Notes
- Use PNGs with a transparent background (`alphaTest={0.5}`).
- Sprites are displayed with `NearestFilter` (no blur) for crisp HD-2D pixel edges.
