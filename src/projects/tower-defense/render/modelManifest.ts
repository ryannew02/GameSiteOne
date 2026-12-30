// src/projects/tower-defense/render/modelManifest.ts
// Drop-in registration manifest for future .glb/.gltf towers and enemies (imported once by tdModelAdapter).
//
// Example:
//   import arrowGlb from '../assets/models/arrow_tower.glb?url'
//   import scoutGlb from '../assets/models/scout.glb?url'
//   import { registerTdEnemyGltf, registerTdTowerGltf } from './tdModelAdapter.ts'
//
//   registerTdTowerGltf('arrow', { url: arrowGlb, targetHeight: 0.92 })
//   registerTdTowerGltf('arrow:3', { url: arrowGlb, targetHeight: 1.15 })
//   registerTdEnemyGltf('scout', { url: scoutGlb, targetHeight: 0.62, yawOffsetDeg: 0 })

export {}
