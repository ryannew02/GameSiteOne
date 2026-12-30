// src/projects/tactics-strategy/render/pickDispatch.ts
// Unified R3F pointer event dispatcher resolving all ray intersections via tilePicker.

import type { ThreeEvent } from '@react-three/fiber'
import type * as THREE from 'three'
import { ensureTsAudio } from '../game/audio.ts'
import { tacticsEngine } from '../game/engine.ts'
import type { GridCoord } from '../game/types.ts'
import { isTerrainTopFace, resolveBestPick, type PickCandidate } from './tilePicker.ts'
import { isSpriteHitOpaque } from './unitAlphaMask.ts'
import type { FlatTile } from './useDioramaState.ts'

export interface TerrainPickMeta {
  readonly pickKind: 'terrain'
  readonly tiles: readonly FlatTile[]
}

export interface OverlayPickMeta {
  readonly pickKind: 'overlay'
  readonly overlayKind: 'move' | 'attack' | 'heal'
  readonly coords: readonly GridCoord[]
}

export interface UnitPickMeta {
  readonly pickKind: 'unit'
  readonly unitId: number
  readonly col: number
  readonly row: number
  readonly texture: THREE.Texture
}

const MAX_CLICK_DRAG_PX = 8

function collectCandidates(intersections: readonly THREE.Intersection[]): PickCandidate[] {
  const out: PickCandidate[] = []
  for (const hit of intersections) {
    const meta = hit.object.userData as Partial<TerrainPickMeta | OverlayPickMeta | UnitPickMeta> | undefined
    if (!meta || !meta.pickKind) continue

    if (meta.pickKind === 'unit') {
      const unitMeta = meta as UnitPickMeta
      out.push({
        kind: 'unit',
        col: unitMeta.col,
        row: unitMeta.row,
        unitId: unitMeta.unitId,
        distance: hit.distance,
        opaque: isSpriteHitOpaque(unitMeta.texture, hit.uv),
      })
      continue
    }

    if (meta.pickKind === 'overlay' && hit.instanceId !== undefined) {
      const ovMeta = meta as OverlayPickMeta
      const coord = ovMeta.coords[hit.instanceId]
      if (!coord) continue
      out.push({
        kind: 'overlay',
        overlayKind: ovMeta.overlayKind,
        col: coord.col,
        row: coord.row,
        distance: hit.distance,
      })
      continue
    }

    if (meta.pickKind === 'terrain' && hit.instanceId !== undefined) {
      const tMeta = meta as TerrainPickMeta
      const tile = tMeta.tiles[hit.instanceId]
      if (!tile) continue
      out.push({
        kind: isTerrainTopFace(hit.face?.normal.y) ? 'terrain-top' : 'terrain-side',
        col: tile.col,
        row: tile.row,
        distance: hit.distance,
      })
    }
  }
  return out
}

function isTileInteractive(col: number, row: number): boolean {
  const snap = tacticsEngine.getSnapshot()
  if (snap.phase !== 'playerTurn') return false
  const unit = snap.units.find((u) => u.hp > 0 && u.col === col && u.row === row)
  if (unit) {
    if (unit.faction === 'player' && !unit.acted) return true
    if (snap.selectedUnitId !== null) {
      if (unit.faction === 'enemy' && snap.attackableIds.includes(unit.id)) return true
      if (unit.faction === 'player' && snap.healableIds.includes(unit.id)) return true
    }
  }
  return (
    snap.selectedUnitId !== null &&
    snap.reachableTiles.some((t) => t.col === col && t.row === row)
  )
}

export function handleBoardPointerMove(e: ThreeEvent<PointerEvent>): void {
  e.stopPropagation()
  if (e.pointerType !== 'mouse') return
  const picked = resolveBestPick(collectCandidates(e.intersections))
  const target = e.nativeEvent.target
  if (target instanceof HTMLCanvasElement) {
    target.style.cursor = picked && isTileInteractive(picked.col, picked.row) ? 'pointer' : ''
  }
  if (!picked) return
  const curr = tacticsEngine.getSnapshot().cursor
  if (curr.col !== picked.col || curr.row !== picked.row) {
    tacticsEngine.setCursor(picked.col, picked.row)
  }
}

export function handleBoardClick(e: ThreeEvent<MouseEvent>): void {
  e.stopPropagation()
  if (e.delta > MAX_CLICK_DRAG_PX) return
  if (e.button !== undefined && e.button !== 0) return
  const picked = resolveBestPick(collectCandidates(e.intersections))
  if (!picked) return
  ensureTsAudio()
  tacticsEngine.selectTile(picked.col, picked.row)
}
