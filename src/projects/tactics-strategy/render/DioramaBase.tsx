// src/projects/tactics-strategy/render/DioramaBase.tsx
// Recessed UV-scrolling water plane across water tiles and sculpted dark floating plinth.

import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  PLINTH_HEIGHT,
  WATER_SURFACE_Y,
  getWaterBankEdges,
  tileToWorldXZ,
} from './dioramaMath.ts'
import { useDioramaState } from './useDioramaState.ts'

function createWaterRippleTexture(): THREE.CanvasTexture {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const palette = ['#3f7f8c', '#356d78', '#488d9a', '#2e5f6a']
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + 9 * 37.719) * 43758.5453)
      ctx.fillStyle = palette[Math.floor((h - Math.floor(h)) * palette.length)] ?? palette[0]!
      ctx.fillRect(x, y, 1, 1)
    }
  }

  ctx.fillStyle = 'rgba(220, 240, 242, 0.36)'
  for (let i = 0; i < 8; i++) {
    const y = (i * 4 + 1) % size
    const x = (i * 11 + 3) % size
    ctx.fillRect(x, y, 6, 1)
    ctx.fillRect((x + 17) % size, (y + 2) % size, 4, 1)
  }
  ctx.fillStyle = 'rgba(150, 205, 214, 0.24)'
  for (let i = 0; i < 6; i++) {
    const y = (i * 5 + 3) % size
    const x = (i * 7 + 5) % size
    ctx.fillRect(x, y, 5, 1)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

function createFoamStripTexture(): THREE.CanvasTexture {
  const w = 32
  const h = 8
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, 'rgba(225, 242, 244, 0.72)')
  grad.addColorStop(0.45, 'rgba(195, 228, 232, 0.34)')
  grad.addColorStop(1, 'rgba(195, 228, 232, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = 'rgba(242, 250, 250, 0.55)'
  for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 3, 2)
  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.needsUpdate = true
  return tex
}

export function DioramaBase() {
  const { map, tiles } = useDioramaState()
  const waterMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const foamMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const waterTiles = useMemo(() => tiles.filter((t) => t.terrain === 'water'), [tiles])
  const foamEdges = useMemo(() => getWaterBankEdges(waterTiles, map), [waterTiles, map])

  const resources = useMemo(() => {
    const waterGeo = new THREE.PlaneGeometry(0.99, 0.99)
    waterGeo.rotateX(-Math.PI / 2)
    const foamGeo = new THREE.PlaneGeometry(0.985, 0.14)
    foamGeo.rotateX(-Math.PI / 2)
    const waterTex = createWaterRippleTexture()
    const foamTex = createFoamStripTexture()
    const waterMat = new THREE.MeshStandardMaterial({
      map: waterTex,
      transparent: true,
      opacity: 0.74,
      roughness: 0.22,
      metalness: 0.16,
      depthWrite: false,
    })
    const foamMat = new THREE.MeshBasicMaterial({
      map: foamTex,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    })
    const collarGeo = new THREE.BoxGeometry(1, 1, 1)
    const collarMat = new THREE.MeshStandardMaterial({ color: '#1e242e', roughness: 0.85, metalness: 0.16 })
    const trimMat = new THREE.MeshStandardMaterial({ color: '#3b4658', roughness: 0.65, metalness: 0.26 })
    const slabMat = new THREE.MeshStandardMaterial({ color: '#10141c', roughness: 0.94, metalness: 0.08 })
    return { waterGeo, foamGeo, waterTex, foamTex, waterMat, foamMat, collarGeo, collarMat, trimMat, slabMat }
  }, [])

  const waterTexRef = useRef<THREE.CanvasTexture | null>(null)
  const foamTexRef = useRef<THREE.CanvasTexture | null>(null)

  useEffect(() => {
    waterTexRef.current = resources.waterTex
    foamTexRef.current = resources.foamTex
    return () => {
      waterTexRef.current = null
      foamTexRef.current = null
      resources.waterGeo.dispose()
      resources.foamGeo.dispose()
      resources.waterTex.dispose()
      resources.foamTex.dispose()
      resources.waterMat.dispose()
      resources.foamMat.dispose()
      resources.collarGeo.dispose()
      resources.collarMat.dispose()
      resources.trimMat.dispose()
      resources.slabMat.dispose()
    }
  }, [resources])

  useLayoutEffect(() => {
    const mesh = waterMeshRef.current
    if (!mesh || waterTiles.length === 0) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < waterTiles.length; i++) {
      const tile = waterTiles[i]
      if (!tile) continue
      const { x, z } = tileToWorldXZ(tile.col, tile.row, map)
      dummy.position.set(x, WATER_SURFACE_Y, z)
      dummy.rotation.set(0, 0, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [waterTiles, map])

  useLayoutEffect(() => {
    const mesh = foamMeshRef.current
    if (!mesh || foamEdges.length === 0) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < foamEdges.length; i++) {
      const edge = foamEdges[i]
      if (!edge) continue
      const { x, z } = tileToWorldXZ(edge.col, edge.row, map)
      const inset = 0.425
      const ox = edge.side === 'w' ? -inset : edge.side === 'e' ? inset : 0
      const oz = edge.side === 'n' ? -inset : edge.side === 's' ? inset : 0
      const ry = edge.side === 'n' ? 0 : edge.side === 's' ? Math.PI : edge.side === 'w' ? Math.PI / 2 : -Math.PI / 2
      dummy.position.set(x + ox, WATER_SURFACE_Y + 0.008, z + oz)
      dummy.rotation.set(0, ry, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [foamEdges, map])

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const wt = waterTexRef.current
    if (wt) {
      wt.offset.x = (wt.offset.x + dt * 0.075) % 1
      wt.offset.y = (wt.offset.y + dt * 0.042) % 1
    }
    const ft = foamTexRef.current
    if (ft) {
      ft.offset.x = (clock.elapsedTime * 0.06) % 1
    }
  })

  const upperH = 0.18
  const trimH = 0.04
  const lowerH = Math.max(0.15, PLINTH_HEIGHT - upperH - trimH)

  return (
    <group name="diorama-base">
      <mesh geometry={resources.collarGeo} material={resources.collarMat} position={[0, -upperH / 2, 0]} scale={[map.cols + 0.34, upperH, map.rows + 0.34]} receiveShadow />
      <mesh geometry={resources.collarGeo} material={resources.trimMat} position={[0, -upperH - trimH / 2, 0]} scale={[map.cols + 0.48, trimH, map.rows + 0.48]} />
      <mesh geometry={resources.collarGeo} material={resources.slabMat} position={[0, -upperH - trimH - lowerH / 2, 0]} scale={[map.cols + 0.66, lowerH, map.rows + 0.66]} />

      {waterTiles.length > 0 && (
        <instancedMesh
          key={`${map.id}-water-${waterTiles.length}`}
          ref={waterMeshRef}
          args={[resources.waterGeo, resources.waterMat, waterTiles.length]}
          name="diorama-water"
        />
      )}
      {foamEdges.length > 0 && (
        <instancedMesh
          key={`${map.id}-foam-${foamEdges.length}`}
          ref={foamMeshRef}
          args={[resources.foamGeo, resources.foamMat, foamEdges.length]}
          name="diorama-water-foam"
        />
      )}
    </group>
  )
}
