// src/projects/tactics-strategy/render/SelectionGlow.tsx
// Toggleable additive glow halo around the active selected tile (G07).

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getTileAt } from '../game/maps.ts'
import { getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { createRadialGlowTexture } from './glowTextures.ts'
import { useDioramaState } from './useDioramaState.ts'

export interface SelectionGlowProps {
  glowEnabled: boolean
}

export function SelectionGlow({ glowEnabled }: SelectionGlowProps) {
  const { map, selectedTile } = useDioramaState()
  const groundRef = useRef<THREE.Mesh | null>(null)
  const spriteRef = useRef<THREE.Sprite | null>(null)

  const res = useMemo(() => {
    const tex = createRadialGlowTexture(
      'rgba(255, 244, 179, 0.95)',
      'rgba(96, 165, 250, 0.55)',
      'rgba(56, 189, 248, 0.14)',
    )
    const planeGeo = new THREE.PlaneGeometry(1.45, 1.45)
    planeGeo.rotateX(-Math.PI / 2)
    const groundMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const spriteMat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    return { tex, planeGeo, groundMat, spriteMat }
  }, [])

  useEffect(() => {
    return () => {
      res.tex.dispose()
      res.planeGeo.dispose()
      res.groundMat.dispose()
      res.spriteMat.dispose()
    }
  }, [res])

  useFrame(({ clock }) => {
    const pulse = 1 + Math.sin(clock.elapsedTime * 3.8) * 0.08
    const ground = groundRef.current
    if (ground) ground.scale.set(pulse, 1, pulse)
    const sprite = spriteRef.current
    if (sprite) sprite.scale.set(1.15 * pulse, 1.15 * pulse, 1)
  })

  if (!glowEnabled || !selectedTile) return null

  const terrain = getTileAt(map, selectedTile.col, selectedTile.row) ?? 'plains'
  const { x, z } = tileToWorldXZ(selectedTile.col, selectedTile.row, map)
  const y = getSurfaceY(terrain)

  return (
    <group position={[x, y, z]} name="selection-glow">
      <mesh
        ref={groundRef}
        geometry={res.planeGeo}
        material={res.groundMat}
        position={[0, 0.025, 0]}
      />
      <sprite
        ref={spriteRef}
        material={res.spriteMat}
        position={[0, 0.42, 0]}
        scale={[1.15, 1.15, 1]}
      />
    </group>
  )
}
