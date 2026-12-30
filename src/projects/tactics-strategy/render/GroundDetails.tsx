// src/projects/tactics-strategy/render/GroundDetails.tsx
// Instanced subtle grass-blade tufts & warm sandstone edge pebbles breaking up 90-degree tile seams.

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { MapDef } from '../game/types.ts'
import { deterministicHash, getBridgeAxis, getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { useDioramaState, type FlatTile } from './useDioramaState.ts'

interface DetailInstance {
  readonly matrix: THREE.Matrix4
  readonly color: THREE.Color
}

const GRASS_TINTS = ['#828749', '#999453', '#6b723b', '#8d8b4b'] as const
const PEBBLE_TINTS = ['#a6987e', '#8e826c', '#bfb196', '#786d5b'] as const

function edgePoint(
  col: number,
  row: number,
  edge: number,
  offset: number,
  salt: number,
): [number, number] {
  const along = (deterministicHash(col, row, salt) - 0.5) * 0.72
  if (edge === 0) return [along, -offset]
  if (edge === 1) return [along, offset]
  if (edge === 2) return [-offset, along]
  return [offset, along]
}

function buildGroundDetails(
  tiles: readonly FlatTile[],
  map: MapDef,
): { tufts: DetailInstance[]; pebbles: DetailInstance[] } {
  const tufts: DetailInstance[] = []
  const pebbles: DetailInstance[] = []
  const dummy = new THREE.Object3D()

  for (const tile of tiles) {
    if (tile.terrain !== 'plains' && tile.terrain !== 'hill') continue
    if (getBridgeAxis(map, tile.col, tile.row)) continue
    const { x, z } = tileToWorldXZ(tile.col, tile.row, map)
    const sy = getSurfaceY(tile.terrain)
    const isHill = tile.terrain === 'hill'

    // Grass-blade tuft clusters near random tile edges
    const tuftChance = isHill ? 0.55 : 0.65
    if (deterministicHash(tile.col, tile.row, 51) < tuftChance) {
      const clusterCount = deterministicHash(tile.col, tile.row, 52) > 0.55 ? 2 : 1
      for (let c = 0; c < clusterCount; c++) {
        const edge = Math.floor(deterministicHash(tile.col, tile.row, c * 11 + 53) * 4)
        const rim = 0.4 + deterministicHash(tile.col, tile.row, c * 11 + 54) * 0.08
        const [ex, ez] = edgePoint(tile.col, tile.row, edge, rim, c * 11 + 55)
        const tintHex = GRASS_TINTS[Math.floor(deterministicHash(tile.col, tile.row, c * 11 + 56) * GRASS_TINTS.length)]!
        const baseColor = new THREE.Color(tintHex)
        for (let b = 0; b < 3; b++) {
          const jx = (deterministicHash(tile.col, tile.row, c * 17 + b * 3 + 60) - 0.5) * 0.06
          const jz = (deterministicHash(tile.col, tile.row, c * 17 + b * 3 + 61) - 0.5) * 0.06
          const sc = (isHill ? 0.65 : 0.78) + deterministicHash(tile.col, tile.row, c * 17 + b * 3 + 62) * 0.46
          const ry = (b / 3) * Math.PI * 2 + deterministicHash(tile.col, tile.row, c * 17 + b * 3 + 63) * 0.7
          const tilt = 0.22 + deterministicHash(tile.col, tile.row, c * 17 + b * 3 + 64) * 0.2
          dummy.position.set(x + ex + jx, sy - 0.005, z + ez + jz)
          dummy.rotation.set(Math.sin(ry) * tilt, ry, Math.cos(ry) * tilt)
          dummy.scale.set(0.85 * sc, sc, 0.85 * sc)
          dummy.updateMatrix()
          tufts.push({ matrix: dummy.matrix.clone(), color: baseColor })
        }
      }
    }

    // Small sandstone/slate edge pebble clusters
    const pebbleChance = isHill ? 0.72 : 0.34
    if (deterministicHash(tile.col, tile.row, 71) < pebbleChance) {
      const edge = Math.floor(deterministicHash(tile.col, tile.row, 72) * 4)
      const rim = 0.37 + deterministicHash(tile.col, tile.row, 73) * 0.09
      const [ex, ez] = edgePoint(tile.col, tile.row, edge, rim, 74)
      const pCount = 2 + (deterministicHash(tile.col, tile.row, 75) > 0.48 ? 1 : 0)
      for (let p = 0; p < pCount; p++) {
        const jx = (deterministicHash(tile.col, tile.row, p * 7 + 80) - 0.5) * 0.09
        const jz = (deterministicHash(tile.col, tile.row, p * 7 + 81) - 0.5) * 0.09
        const sc = (p === 0 ? 0.92 : 0.56) + deterministicHash(tile.col, tile.row, p * 7 + 82) * 0.35
        const ry = deterministicHash(tile.col, tile.row, p * 7 + 83) * Math.PI * 2
        const tintHex = PEBBLE_TINTS[Math.floor(deterministicHash(tile.col, tile.row, p * 7 + 84) * PEBBLE_TINTS.length)]!
        dummy.position.set(x + ex + jx, sy + 0.012 * sc, z + ez + jz)
        dummy.rotation.set(0.15, ry, 0.1)
        dummy.scale.set(1.25 * sc, 0.56 * sc, 0.95 * sc)
        dummy.updateMatrix()
        pebbles.push({ matrix: dummy.matrix.clone(), color: new THREE.Color(tintHex) })
      }
    }
  }

  return { tufts, pebbles }
}

interface TintedInstancesProps {
  items: readonly DetailInstance[]
  geometry: THREE.BufferGeometry
  material: THREE.Material
  name: string
}

function TintedInstances({ items, geometry, material, name }: TintedInstancesProps) {
  const ref = useRef<THREE.InstancedMesh | null>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh || items.length === 0) return
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (!item) continue
      mesh.setMatrixAt(i, item.matrix)
      mesh.setColorAt(i, item.color)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items])

  if (items.length === 0) return null
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      receiveShadow
      name={name}
    />
  )
}

export function GroundDetails() {
  const { map, tiles } = useDioramaState()
  const details = useMemo(() => buildGroundDetails(tiles, map), [tiles, map])

  const res = useMemo(() => {
    const tuftGeo = new THREE.ConeGeometry(0.032, 0.135, 4)
    tuftGeo.translate(0, 0.067, 0)
    const pebbleGeo = new THREE.DodecahedronGeometry(0.044, 0)
    const tuftMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0 })
    const pebbleMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, metalness: 0.04 })
    return { tuftGeo, pebbleGeo, tuftMat, pebbleMat }
  }, [])

  useEffect(() => {
    return () => {
      res.tuftGeo.dispose()
      res.pebbleGeo.dispose()
      res.tuftMat.dispose()
      res.pebbleMat.dispose()
    }
  }, [res])

  const keyBase = `${map.id}-${tiles.length}`

  return (
    <group name="ground-details">
      <TintedInstances key={`${keyBase}-tufts`} name="props-grass-tufts" items={details.tufts} geometry={res.tuftGeo} material={res.tuftMat} />
      <TintedInstances key={`${keyBase}-pebbles`} name="props-edge-pebbles" items={details.pebbles} geometry={res.pebbleGeo} material={res.pebbleMat} />
    </group>
  )
}
