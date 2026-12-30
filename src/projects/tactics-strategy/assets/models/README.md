# Tactics Strategy — Dropping In `.glb` / `.gltf` Models

Place exported `.glb` (recommended) or `.gltf` character models in this folder (`src/projects/tactics-strategy/assets/models/`), then register them in [modelManifest.ts](../../render/modelManifest.ts) — **no edits to `game/` or renderer components are required**.

## Quick Start

```ts
// src/projects/tactics-strategy/render/modelManifest.ts
import knightGlb from '../assets/models/knight.glb?url'
import cavalryRedGlb from '../assets/models/cavalry_red.glb?url'
import { registerGltfUnitModel } from './unitModelAdapter.ts'

registerGltfUnitModel('blue:infantry', { url: knightGlb, targetHeight: 1.08, yawOffsetDeg: 0 })
registerGltfUnitModel('red:cavalry', { url: cavalryRedGlb, targetHeight: 1.38 })
```

## Available Keys
- **By unit class:** `'infantry'`, `'archer'`, `'cavalry'`, `'heavy'`, `'healer'`
- **By team + class:** `'blue:infantry'`, `'red:infantry'`, `'blue:archer'`, `'red:archer'`, `'blue:cavalry'`, `'red:cavalry'`, `'blue:heavy'`, `'red:heavy'`, `'blue:healer'`, `'red:healer'`

## Auto-Normalization & Optional Overrides (`GltfModelSpec`)
- **`targetHeight`** *(default: `1.08` footman / `1.36` cavalry)*: Uniformly scales any model so its bounding box matches the diorama tile regardless of export units.
- **`offsetY`** *(default `0`)*: Fine vertical adjustment after auto-grounding `box.min.y` flush onto `y = 0`.
- **`yawOffsetDeg`** *(default `0`)*: Rotates the imported mesh inside its wrapper so its front faces `+Z` (e.g. `180` if exported facing `-Z`).
- **`clips`**: Optional explicit animation clip map (`{ idle, move, attack, hit, dead }`). If omitted, `gltfSpec.ts` auto-matches common clip names (`Idle`, `Walk`/`Run`, `Attack`/`Slash`/`Shoot`, `Hit`/`Hurt`, `Death`/`Die`).

## Optional Named Child Nodes (When No Skeletal Clips Are Present)
- `hips`, `torso`, `head`, `leftArm`, `rightArm`, `leftLeg`, `rightLeg` (driven by procedural `computeRigPose` math if the `.glb` contains no `AnimationClip`s).
- **Visual States & Fallback:** Missing or failed `.glb` loads cleanly keep the built-in procedural 3D chibi rigs. Acted dimming, white hit flash, and dead desaturation apply automatically to per-instance cloned `MeshStandardMaterial`s.
