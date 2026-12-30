# Tower Defense — Dropping In `.glb` / `.gltf` Models

Place your exported `.glb` (recommended) or `.gltf` files directly in this folder (`src/projects/tower-defense/assets/models/`), then register them in [modelManifest.ts](../../render/modelManifest.ts) — **no edits to `game/` or renderer components are required**.

## Quick Start

```ts
// src/projects/tower-defense/render/modelManifest.ts
import arrowLv1Glb from '../assets/models/arrow_tower.glb?url'
import scoutGlb from '../assets/models/scout.glb?url'
import { registerTdEnemyGltf, registerTdTowerGltf } from './tdModelAdapter.ts'

registerTdTowerGltf('arrow', { url: arrowLv1Glb, targetHeight: 0.92 })
registerTdTowerGltf('arrow:3', { url: arrowLv1Glb, targetHeight: 1.15 }) // optional per-level override
registerTdEnemyGltf('scout', { url: scoutGlb, targetHeight: 0.62, yawOffsetDeg: 0 })
```

## Available Keys
- **Towers (`TowerTypeId` or `TowerTypeId:1|2|3`):** `'arrow'`, `'cannon'`, `'frost'`, `'laser'` (plus optional `:1`, `:2`, `:3` level overrides).
- **Enemies (`EnemyTypeId`):** `'scout'`, `'soldier'`, `'tank'`, `'boss'`.

## Auto-Normalization & Optional Overrides (`GltfModelSpec`)
- **`targetHeight`** *(default per class)*: Uniformly scales any model so its bounding box matches the diorama tile scale regardless of Blender/Mixamo/Sketchfab units.
- **`offsetY`** *(default `0`)*: Fine vertical nudge after auto-grounding `box.min.y` flush onto `y = 0`.
- **`yawOffsetDeg`** *(default `0`)*: Rotates the imported mesh inside its wrapper so its front faces `+Z` (e.g. `180` if exported facing `-Z`).
- **`clips`**: Optional explicit animation clip name map (`{ idle, move, attack, dead }`). If omitted, `gltfSpec.ts` auto-matches common clip names (`Idle`, `Walk`/`Run`/`Move`, `Attack`/`Fire`, `Death`/`Die`).

## Optional Named Child Nodes (When No Skeletal Clips Are Present)
- **Towers:** `turret` (aims toward closest target), `barrel` (recoils backward on shot).
- **Enemies:** `hips`, `torso`, `head`, `leftArm`, `rightArm`, `leftLeg`, `rightLeg` (driven by procedural walk/slow/death math if no `AnimationClip` exists).
- **Fallback:** Missing or failed `.glb` loads cleanly keep the built-in procedural 3D rigs. Frost-slow cyan tinting and dead desaturation apply automatically to cloned per-instance `MeshStandardMaterial`s.
