// src/projects/tactics-strategy/render/DioramaBase.tsx
// Recessed UV-scrolling water plane across water tiles and sculpted dark floating plinth.

import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PLINTH_HEIGHT, WATER_SURFACE_Y, tileToWorldXZ } from './dioramaMath.ts'
import { useDioramaState } from './useDioramaState.ts'

function createWaterRippleTexture(): THREE.CanvasTexture {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const palette = ['#257da8', '#2c8eb8', '#1f7099', '#38a1ca']
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + 9 * 37.719) * 43758.5453)
      ctx.fillStyle = palette[Math.floor((h - Math.floor(h)) * palette.length)] ?? palette[0]!
      ctx.fillRect(x, y, 1, 1)
    }
  }

  // Crisp pixel ripple crests
  ctx.fillStyle = 'rgba(215, 246, 255, 0.5)'
  for (let i = 0; i < 8; i++) {
    const y = (i * 4 + 1) % size
    const x = (i * 11 + 3) % size
    ctx.fillRect(x, y, 6, 1)
    ctx.fillRect((x + 17) % size, (y + 2) % size, 4, 1)
  }
  ctx.fillStyle = 'rgba(130, 215, 245, 0.3)'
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

export function DioramaBase() {
  const { map, tiles } = useDioramaState()
  const waterMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const waterTiles = useMemo(
    () => tiles.filter((t) => t.terrain === 'water'),
    [tiles],
  )

  const resources = useMemo(() => {
    const waterGeo = new THREE.PlaneGeometry(0.99, 0.99)
    waterGeo.rotateX(-Math.PI / 2)
    const waterTex = createWaterRippleTexture()
    const waterMat = new THREE.MeshStandardMaterial({
      map: waterTex,
      transparent: true,
      opacity: 0.78,
      roughness: 0.2,
      metalness: 0.14,
      depthWrite: false,
    })

    const collarGeo = new THREE.BoxGeometry(1, 1, 1)
    const collarMat = new THREE.MeshStandardMaterial({
      color: '#1e2636',
      roughness: 0.85,
      metalness: 0.16,
    })
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#3c4a66',
      roughness: 0.65,
      metalness: 0.28,
    })
    const slabMat = new THREE.MeshStandardMaterial({
      color: '#111622',
      roughness: 0.94,
      metalness: 0.08,
    })

    return { waterGeo, waterTex, waterMat, collarGeo, collarMat, trimMat, slabMat }
  }, [])

  const waterTexRef = useRef<THREE.CanvasTexture | null>(null)

  useEffect(() => {
    waterTexRef.current = resources.waterTex
    return () => {
      waterTexRef.current = null
      resources.waterGeo.dispose()
      resources.waterTex.dispose()
      resources.waterMat.dispose()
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
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [waterTiles, map])

  useFrame((_, rawDelta) => {
    const tex = waterTexRef.current
    if (!tex) return
    const dt = Math.min(rawDelta, 0.05)
    tex.offset.x = (tex.offset.x + dt * 0.075) % 1
    tex.offset.y = (tex.offset.y + dt * 0.042) % 1
  })

  const upperH = 0.18
  const trimH = 0.04
  const lowerH = Math.max(0.15, PLINTH_HEIGHT - upperH - trimH)

  return (
    <group name="diorama-base">
      {/* Stepped floating display plinth under y = 0 */}
      <mesh
        geometry={resources.collarGeo}
        material={resources.collarMat}
        position={[0, -upperH / 2, 0]}
        scale={[map.cols + 0.34, upperH, map.rows + 0.34]}
        receiveShadow
      />
      <mesh
        geometry={resources.collarGeo}
        material={resources.trimMat}
        position={[0, -upperH - trimH / 2, 0]}
        scale={[map.cols + 0.48, trimH, map.rows + 0.48]}
      />
      <mesh
        geometry={resources.collarGeo}
        material={resources.slabMat}
        position={[0, -upperH - trimH - lowerH / 2, 0]}
        scale={[map.cols + 0.66, lowerH, map.rows + 0.66]}
      />

      {/* Recessed translucent animated water plane over water basins */}
      {waterTiles.length > 0 && (
        <instancedMesh
          key={`${map.id}-water-${waterTiles.length}`}
          ref={waterMeshRef}
          args={[resources.waterGeo, resources.waterMat, waterTiles.length]}
          name="diorama-water"
        />
      )}
    </group>
  )
}
