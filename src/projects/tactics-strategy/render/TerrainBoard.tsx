// src/projects/tactics-strategy/render/TerrainBoard.tsx
// InstancedMesh stepped HD-2D terrain blocks keyed by TerrainId (<= 7 draw calls).

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { MapDef, TerrainId } from '../game/types.ts'
import {
  computeTileTintRGB,
  getSurfaceY,
  groupTilesByTerrain,
  tileToWorldXZ,
} from './dioramaMath.ts'
import { createTerrainTextures } from './dioramaTextures.ts'
import { handleBoardClick, handleBoardPointerMove } from './pickDispatch.ts'
import { useDioramaState, type FlatTile } from './useDioramaState.ts'

const BOTTOM_COLOR = '#26211c'

interface TerrainGroupMeshProps {
  terrain: TerrainId
  tiles: readonly FlatTile[]
  map: MapDef
  geometry: THREE.BoxGeometry
  materials: THREE.MeshStandardMaterial[]
}

function TerrainGroupMesh({
  terrain,
  tiles,
  map,
  geometry,
  materials,
}: TerrainGroupMeshProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null)
  const height = getSurfaceY(terrain)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i]
      if (!tile) continue
      const { x, z } = tileToWorldXZ(tile.col, tile.row, map)
      dummy.position.set(x, height / 2, z)
      dummy.scale.set(1, height, 1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      const [r, g, b] = computeTileTintRGB(tile.col, tile.row)
      color.setRGB(r, g, b, THREE.SRGBColorSpace)
      mesh.setColorAt(i, color)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [tiles, map, height])

  const pickMeta = useMemo(() => ({ pickKind: 'terrain' as const, tiles }), [tiles])

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, materials, tiles.length]}
      receiveShadow
      castShadow
      name={`terrain-${terrain}`}
      userData={pickMeta}
      onPointerMove={handleBoardPointerMove}
      onClick={handleBoardClick}
    />
  )
}

export function TerrainBoard() {
  const { map, tiles } = useDioramaState()
  const groups = useMemo(() => groupTilesByTerrain(tiles), [tiles])

  const resources = useMemo(() => {
    const geometry = new THREE.BoxGeometry(0.985, 1, 0.985)
    const textures = createTerrainTextures()
    const bottomMat = new THREE.MeshStandardMaterial({
      color: BOTTOM_COLOR,
      roughness: 1,
      metalness: 0,
    })
    const materialsByTerrain = new Map<TerrainId, THREE.MeshStandardMaterial[]>()
    const terrainIds: TerrainId[] = [
      'plains',
      'forest',
      'hill',
      'water',
      'fortress',
      'hqPlayer',
      'hqEnemy',
    ]
    for (const id of terrainIds) {
      const topMat = new THREE.MeshStandardMaterial({
        map: textures.tops[id],
        roughness: 0.9,
        metalness: 0.04,
      })
      const sideMat = new THREE.MeshStandardMaterial({
        map: textures.sides[id],
        roughness: 0.94,
        metalness: 0.04,
      })
      // BoxGeometry material order: +x, -x, +y (top), -y (bottom), +z, -z
      materialsByTerrain.set(id, [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat])
    }
    return {
      geometry,
      textures,
      bottomMat,
      materialsByTerrain,
    }
  }, [])

  useEffect(() => {
    return () => {
      resources.geometry.dispose()
      resources.bottomMat.dispose()
      const disposed = new Set<THREE.Material>([resources.bottomMat])
      for (const mats of resources.materialsByTerrain.values()) {
        for (const m of mats) {
          if (!disposed.has(m)) {
            m.dispose()
            disposed.add(m)
          }
        }
      }
      resources.textures.dispose()
    }
  }, [resources])

  return (
    <group name="terrain-board">
      {groups.map(({ terrain, tiles: groupTiles }) => {
        const mats = resources.materialsByTerrain.get(terrain)
        if (!mats) return null
        return (
          <TerrainGroupMesh
            key={`${map.id}-${terrain}-${groupTiles.length}`}
            terrain={terrain}
            tiles={groupTiles}
            map={map}
            geometry={resources.geometry}
            materials={mats}
          />
        )
      })}
    </group>
  )
}
