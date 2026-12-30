// src/projects/tactics-strategy/render/TileOverlays.tsx
// Grounded translucent tile quads (blue move, red attack, emerald heal), amber path, & corner brackets.

import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getTileAt } from '../game/maps.ts'
import type { GridCoord, MapDef } from '../game/types.ts'
import { getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { handleBoardClick, handleBoardPointerMove } from './pickDispatch.ts'
import { useDioramaState } from './useDioramaState.ts'

const OVERLAY_Y = 0.02

function makeBorderQuadTex(coreColor: string, glowRgba: string, tintRgba: string): THREE.CanvasTexture {
  const size = 64
  const pad = 5
  const span = size - pad * 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(32, 32, 5, 32, 32, 36)
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)')
  grad.addColorStop(0.72, tintRgba)
  grad.addColorStop(1, glowRgba)
  ctx.fillStyle = grad
  ctx.fillRect(pad + 2, pad + 2, span - 4, span - 4)
  ctx.save()
  ctx.strokeStyle = glowRgba
  ctx.lineWidth = 4
  ctx.shadowColor = coreColor
  ctx.shadowBlur = 7
  ctx.strokeRect(pad + 0.5, pad + 0.5, span - 1, span - 1)
  ctx.restore()
  ctx.strokeStyle = coreColor
  ctx.lineWidth = 3
  ctx.strokeRect(pad + 1.5, pad + 1.5, span - 3, span - 3)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(pad + 3.5, pad + 3.5, span - 7, span - 7)
  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function makeBracketTex(color: string): THREE.CanvasTexture {
  const size = 32
  const arm = 9
  const t = 3
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(1, 1, arm, t); ctx.fillRect(1, 1, t, arm)
  ctx.fillRect(size - arm - 1, 1, arm, t); ctx.fillRect(size - t - 1, 1, t, arm)
  ctx.fillRect(1, size - t - 1, arm, t); ctx.fillRect(1, size - arm - 1, t, arm)
  ctx.fillRect(size - arm - 1, size - t - 1, arm, t); ctx.fillRect(size - t - 1, size - arm - 1, t, arm)
  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

interface OverlayInstancedProps {
  coords: readonly GridCoord[]
  map: MapDef
  geometry: THREE.PlaneGeometry
  material: THREE.MeshBasicMaterial
  yExtra?: number
  name: string
  pulseRef?: { current: THREE.MeshBasicMaterial | null }
  overlayKind?: 'move' | 'attack' | 'heal'
}

function OverlayInstanced({
  coords,
  map,
  geometry,
  material,
  yExtra = 0,
  name,
  pulseRef,
  overlayKind,
}: OverlayInstancedProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null)
  const pickMeta = useMemo(
    () => (overlayKind ? { pickKind: 'overlay' as const, overlayKind, coords } : undefined),
    [overlayKind, coords],
  )

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || coords.length === 0) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < coords.length; i++) {
      const c = coords[i]
      if (!c) continue
      const tile = getTileAt(map, c.col, c.row) ?? 'plains'
      const { x, z } = tileToWorldXZ(c.col, c.row, map)
      dummy.position.set(x, getSurfaceY(tile) + OVERLAY_Y + yExtra, z)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [coords, map, yExtra])

  useEffect(() => {
    if (!pulseRef) return
    pulseRef.current = material
    return () => { pulseRef.current = null }
  }, [pulseRef, material])

  if (coords.length === 0) return null
  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, coords.length]}
      name={name}
      userData={pickMeta}
      raycast={overlayKind ? undefined : () => null}
      onPointerMove={overlayKind ? handleBoardPointerMove : undefined}
      onClick={overlayKind ? handleBoardClick : undefined}
    />
  )
}

function parseCoords(keys: ReadonlySet<string>): GridCoord[] {
  const out: GridCoord[] = []
  for (const k of keys) {
    const [col = 0, row = 0] = k.split(',').map(Number)
    out.push({ col, row })
  }
  return out
}

export function TileOverlays() {
  const { snap, map, selectedTile, reachableTiles, attackableTileKeys, healableTileKeys, cursor, movePath } =
    useDioramaState()
  const moveMatRef = useRef<THREE.MeshBasicMaterial | null>(null)
  const attackMatRef = useRef<THREE.MeshBasicMaterial | null>(null)

  const res = useMemo(() => {
    const quadGeo = new THREE.PlaneGeometry(0.9, 0.9)
    quadGeo.rotateX(-Math.PI / 2)
    const bracketGeo = new THREE.PlaneGeometry(0.96, 0.96)
    bracketGeo.rotateX(-Math.PI / 2)
    const pathDotGeo = new THREE.PlaneGeometry(0.26, 0.26)
    pathDotGeo.rotateX(-Math.PI / 2)

    const moveTex = makeBorderQuadTex('#4ea8ff', 'rgba(78, 168, 255, 0.45)', 'rgba(78, 168, 255, 0.1)')
    const attackTex = makeBorderQuadTex('#ff5a52', 'rgba(255, 90, 82, 0.48)', 'rgba(255, 90, 82, 0.14)')
    const healTex = makeBorderQuadTex('#34d399', 'rgba(52, 211, 153, 0.45)', 'rgba(52, 211, 153, 0.12)')
    const whiteBracketTex = makeBracketTex('#f8fafc')
    const goldBracketTex = makeBracketTex('#facc15')

    const makeMat = (t: THREE.CanvasTexture, opacity = 0.9) =>
      new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, depthWrite: false })

    return {
      quadGeo,
      bracketGeo,
      pathDotGeo,
      textures: [moveTex, attackTex, healTex, whiteBracketTex, goldBracketTex],
      moveMat: makeMat(moveTex, 0.9),
      attackMat: makeMat(attackTex, 0.94),
      healMat: makeMat(healTex, 0.92),
      cursorMat: makeMat(whiteBracketTex, 0.98),
      selectedMat: makeMat(goldBracketTex, 0.98),
      pathMat: new THREE.MeshBasicMaterial({
        color: '#f59e0b',
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    }
  }, [])

  useEffect(() => {
    return () => {
      res.quadGeo.dispose()
      res.bracketGeo.dispose()
      res.pathDotGeo.dispose()
      res.textures.forEach((t) => t.dispose())
      res.moveMat.dispose()
      res.attackMat.dispose()
      res.healMat.dispose()
      res.cursorMat.dispose()
      res.selectedMat.dispose()
      res.pathMat.dispose()
    }
  }, [res])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (moveMatRef.current) moveMatRef.current.opacity = 0.72 + Math.sin(t * 3.2) * 0.14
    if (attackMatRef.current) attackMatRef.current.opacity = 0.78 + Math.sin(t * 5.0) * 0.16
  })

  const moveCoords = useMemo(
    () =>
      reachableTiles.filter(
        (t) => !(selectedTile && t.col === selectedTile.col && t.row === selectedTile.row),
      ),
    [reachableTiles, selectedTile],
  )
  const attackCoords = useMemo(() => parseCoords(attackableTileKeys), [attackableTileKeys])
  const healCoords = useMemo(() => parseCoords(healableTileKeys), [healableTileKeys])
  const showCursor = snap.phase === 'playerTurn' || snap.phase === 'enemyTurn'

  return (
    <group name="tile-overlays">
      <OverlayInstanced coords={moveCoords} map={map} geometry={res.quadGeo} material={res.moveMat} name="overlay-move" pulseRef={moveMatRef} overlayKind="move" />
      <OverlayInstanced coords={attackCoords} map={map} geometry={res.quadGeo} material={res.attackMat} yExtra={0.005} name="overlay-attack" pulseRef={attackMatRef} overlayKind="attack" />
      <OverlayInstanced coords={healCoords} map={map} geometry={res.quadGeo} material={res.healMat} yExtra={0.005} name="overlay-heal" overlayKind="heal" />
      {movePath.length >= 2 && (
        <OverlayInstanced coords={movePath} map={map} geometry={res.pathDotGeo} material={res.pathMat} yExtra={0.012} name="overlay-path" />
      )}
      {selectedTile && (
        <OverlayInstanced coords={[selectedTile]} map={map} geometry={res.bracketGeo} material={res.selectedMat} yExtra={0.018} name="overlay-selected-bracket" />
      )}
      {showCursor && (
        <OverlayInstanced coords={[cursor]} map={map} geometry={res.bracketGeo} material={res.cursorMat} yExtra={0.022} name="overlay-cursor-bracket" />
      )}
    </group>
  )
}
