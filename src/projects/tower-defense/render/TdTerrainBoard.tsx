// src/projects/tower-defense/render/TdTerrainBoard.tsx
// Instanced modern tabletop blocks: buildable meadow, recessed limestone road, skirt rim, & plinth.

import type { ThreeEvent } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { MapDefinition } from '../game/types.ts'
import {
  BUILDABLE_Y,
  PATH_Y,
  PLINTH_HEIGHT,
  classifyBoardTiles,
  computeMeadowTint,
  gridToWorldXZ,
} from './tdDioramaMath.ts'
import { createTdTextures } from './tdTextures.ts'

export interface TdTerrainBoardProps {
  map: MapDefinition
  hoverTile: { col: number; row: number } | null
  onHoverTile: (tile: { col: number; row: number } | null) => void
  onClickTile: (col: number, row: number) => void
}

export function TdTerrainBoard({
  map,
  hoverTile,
  onHoverTile,
  onClickTile,
}: TdTerrainBoardProps) {
  const board = useMemo(() => classifyBoardTiles(map), [map])
  const buildRef = useRef<THREE.InstancedMesh | null>(null)
  const pathRef = useRef<THREE.InstancedMesh | null>(null)
  const skirtRef = useRef<THREE.InstancedMesh | null>(null)

  const res = useMemo(() => {
    const tex = createTdTextures()
    const blockGeo = new THREE.BoxGeometry(0.985, 1, 0.985)
    const bottomMat = new THREE.MeshStandardMaterial({ color: '#c4b8a6', roughness: 0.95 })
    const meadowTop = new THREE.MeshStandardMaterial({ map: tex.meadowTop, roughness: 0.88, metalness: 0.02 })
    const meadowSide = new THREE.MeshStandardMaterial({ map: tex.meadowSide, roughness: 0.9, metalness: 0.02 })
    const pathTop = new THREE.MeshStandardMaterial({ map: tex.pathTop, roughness: 0.82, metalness: 0.04 })
    const pathSide = new THREE.MeshStandardMaterial({ map: tex.pathSide, roughness: 0.88, metalness: 0.02 })
    const skirtTop = new THREE.MeshStandardMaterial({ map: tex.skirtTop, roughness: 0.9, metalness: 0.02 })
    const plinthMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.72, metalness: 0.06 })
    const rimMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.68, metalness: 0.05 })
    const markerGeo = new THREE.PlaneGeometry(0.18, 0.18)
    markerGeo.rotateX(-Math.PI / 2)
    const markerMat = new THREE.MeshBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.75, depthWrite: false })
    return {
      tex,
      blockGeo,
      meadowMats: [meadowSide, meadowSide, meadowTop, bottomMat, meadowSide, meadowSide],
      pathMats: [pathSide, pathSide, pathTop, bottomMat, pathSide, pathSide],
      skirtMats: [meadowSide, meadowSide, skirtTop, bottomMat, meadowSide, meadowSide],
      plinthMat,
      rimMat,
      markerGeo,
      markerMat,
      allMats: [bottomMat, meadowTop, meadowSide, pathTop, pathSide, skirtTop, plinthMat, rimMat, markerMat],
    }
  }, [])

  useEffect(() => {
    return () => {
      res.blockGeo.dispose()
      res.markerGeo.dispose()
      res.tex.dispose()
      for (const m of res.allMats) m.dispose()
    }
  }, [res])

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    const bMesh = buildRef.current
    if (bMesh) {
      for (let i = 0; i < board.buildable.length; i++) {
        const t = board.buildable[i]!
        const { x, z } = gridToWorldXZ(t.col, t.row, map)
        dummy.position.set(x, BUILDABLE_Y / 2, z)
        dummy.scale.set(1, BUILDABLE_Y, 1)
        dummy.updateMatrix()
        bMesh.setMatrixAt(i, dummy.matrix)
        const [r, g, b] = computeMeadowTint(t.col, t.row)
        color.setRGB(r, g, b, THREE.SRGBColorSpace)
        bMesh.setColorAt(i, color)
      }
      bMesh.instanceMatrix.needsUpdate = true
      if (bMesh.instanceColor) bMesh.instanceColor.needsUpdate = true
      bMesh.computeBoundingSphere()
    }

    const pMesh = pathRef.current
    if (pMesh) {
      for (let i = 0; i < board.path.length; i++) {
        const t = board.path[i]!
        const { x, z } = gridToWorldXZ(t.col, t.row, map)
        dummy.position.set(x, PATH_Y / 2, z)
        dummy.scale.set(1, PATH_Y, 1)
        dummy.updateMatrix()
        pMesh.setMatrixAt(i, dummy.matrix)
      }
      pMesh.instanceMatrix.needsUpdate = true
      pMesh.computeBoundingSphere()
    }

    const sMesh = skirtRef.current
    if (sMesh) {
      for (let i = 0; i < board.skirt.length; i++) {
        const t = board.skirt[i]!
        const { x, z } = gridToWorldXZ(t.col, t.row, map)
        dummy.position.set(x, t.elev / 2, z)
        dummy.scale.set(1, t.elev, 1)
        dummy.updateMatrix()
        sMesh.setMatrixAt(i, dummy.matrix)
        const [r, g, b] = computeMeadowTint(t.col + 3, t.row + 5)
        color.setRGB(r, g, b, THREE.SRGBColorSpace)
        sMesh.setColorAt(i, color)
      }
      sMesh.instanceMatrix.needsUpdate = true
      if (sMesh.instanceColor) sMesh.instanceColor.needsUpdate = true
      sMesh.computeBoundingSphere()
    }
  }, [board, map])

  const handleMove = (e: ThreeEvent<PointerEvent>, tiles: readonly { col: number; row: number }[]) => {
    if (e.pointerType !== 'mouse') return
    if (e.face && e.face.normal.y < 0.5) return
    e.stopPropagation()
    const tile = e.instanceId !== undefined ? tiles[e.instanceId] : undefined
    if (!tile) return
    if (!hoverTile || hoverTile.col !== tile.col || hoverTile.row !== tile.row) {
      onHoverTile({ col: tile.col, row: tile.row })
    }
  }

  const handleClick = (e: ThreeEvent<MouseEvent>, tiles: readonly { col: number; row: number }[]) => {
    if (e.delta > 8 || (e.button !== undefined && e.button !== 0)) return
    if (e.face && e.face.normal.y < 0.5) return
    e.stopPropagation()
    const tile = e.instanceId !== undefined ? tiles[e.instanceId] : undefined
    if (tile) onClickTile(tile.col, tile.row)
  }

  const totalW = map.cols + 2
  const totalD = map.rows + 2

  return (
    <group name="td-terrain-board">
      {/* Crisp light architectural tabletop plinth */}
      <mesh position={[0, -PLINTH_HEIGHT / 2, 0]} receiveShadow castShadow material={res.plinthMat}>
        <boxGeometry args={[totalW + 0.55, PLINTH_HEIGHT, totalD + 0.55]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} receiveShadow material={res.rimMat}>
        <boxGeometry args={[totalW + 0.16, 0.06, totalD + 0.16]} />
      </mesh>

      <instancedMesh
        ref={buildRef}
        key={`${map.id}-build-${board.buildable.length}`}
        args={[res.blockGeo, res.meadowMats, board.buildable.length]}
        castShadow
        receiveShadow
        name="td-buildable-tiles"
        onPointerMove={(e) => handleMove(e, board.buildable)}
        onPointerOut={() => onHoverTile(null)}
        onClick={(e) => handleClick(e, board.buildable)}
      />

      <instancedMesh
        ref={pathRef}
        key={`${map.id}-path-${board.path.length}`}
        args={[res.blockGeo, res.pathMats, board.path.length]}
        castShadow
        receiveShadow
        name="td-path-tiles"
        onPointerMove={(e) => handleMove(e, board.path)}
        onClick={(e) => handleClick(e, board.path)}
      />

      <instancedMesh
        ref={skirtRef}
        key={`${map.id}-skirt-${board.skirt.length}`}
        args={[res.blockGeo, res.skirtMats, board.skirt.length]}
        castShadow
        receiveShadow
        name="td-skirt-tiles"
      />
    </group>
  )
}
