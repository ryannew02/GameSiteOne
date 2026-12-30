// src/projects/tactics-strategy/render/UnitSpriteItem.tsx
// Animated 2.5D unit sprite: smooth lerp interpolation, idle bob, facing flip, hit flash, & HP bar.

import { Billboard } from '@react-three/drei'
import { type ThreeEvent, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ensureTsAudio } from '../game/audio.ts'
import { tacticsEngine } from '../game/engine.ts'
import type { UnitInstance } from '../game/types.ts'

export interface UnitSpriteItemProps {
  unit: UnitInstance
  targetX: number
  targetY: number
  targetZ: number
  texture: THREE.CanvasTexture
  selected: boolean
  spriteGeo: THREE.PlaneGeometry
  shadowGeo: THREE.CircleGeometry
  shadowMat: THREE.MeshBasicMaterial
  ringGeo: THREE.RingGeometry
  hpBgGeo: THREE.PlaneGeometry
  hpBgMat: THREE.MeshBasicMaterial
  ringColor: string
}

export function UnitSpriteItem({
  unit,
  targetX,
  targetY,
  targetZ,
  texture,
  selected,
  spriteGeo,
  shadowGeo,
  shadowMat,
  ringGeo,
  hpBgGeo,
  hpBgMat,
  ringColor,
}: UnitSpriteItemProps) {
  const rootRef = useRef<THREE.Group | null>(null)
  const bobRef = useRef<THREE.Group | null>(null)
  const spriteMeshRef = useRef<THREE.Mesh | null>(null)
  const flashMeshRef = useRef<THREE.Mesh | null>(null)

  const posRef = useRef({ x: targetX, y: targetY, z: targetZ })
  const facingRef = useRef<1 | -1>(unit.faction === 'player' ? 1 : -1)
  const prevHpRef = useRef(unit.hp)
  const flashRef = useRef(0)

  const spriteMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: texture,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        color: unit.acted ? '#9ca3af' : '#ffffff',
      }),
    [texture, unit.acted],
  )
  const flashMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: texture,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        color: '#ffffff',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [texture],
  )
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: selected ? '#facc15' : ringColor,
        transparent: true,
        opacity: selected ? 0.95 : 0.65,
        depthWrite: false,
      }),
    [selected, ringColor],
  )
  const hpRatio = Math.max(0, Math.min(1, unit.hp / unit.maxHp))
  const hpFillColor = hpRatio > 0.55 ? '#22c55e' : hpRatio > 0.28 ? '#f59e0b' : '#ef4444'
  const hpFillMat = useMemo(() => new THREE.MeshBasicMaterial({ color: hpFillColor }), [hpFillColor])

  useEffect(() => {
    if (unit.hp < prevHpRef.current) flashRef.current = 0.26
    prevHpRef.current = unit.hp
  }, [unit.hp])

  useEffect(() => {
    return () => {
      spriteMat.dispose()
      flashMat.dispose()
      ringMat.dispose()
      hpFillMat.dispose()
    }
  }, [spriteMat, flashMat, ringMat, hpFillMat])

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const p = posRef.current
    const dx = targetX - p.x
    const dz = targetZ - p.z
    if (Math.abs(dx) > 0.05) facingRef.current = dx > 0 ? 1 : -1

    const alpha = 1 - Math.exp(-11 * dt)
    p.x += dx * alpha
    p.y += (targetY - p.y) * alpha
    p.z += dz * alpha

    const movingDist = Math.hypot(dx, dz)
    const hop = movingDist > 0.04 ? Math.min(0.24, movingDist * 0.22) : 0

    let shakeX = 0
    if (flashRef.current > 0) {
      flashRef.current = Math.max(0, flashRef.current - dt)
      shakeX = Math.sin(clock.elapsedTime * 75) * 0.06 * (flashRef.current / 0.26)
    }

    const root = rootRef.current
    if (root) root.position.set(p.x + shakeX, p.y, p.z)

    const bob = bobRef.current
    if (bob) {
      const amp = unit.acted ? 0.015 : 0.032
      bob.position.y = 0.52 + hop + Math.sin(clock.elapsedTime * 3.4 + unit.id * 1.1) * amp
    }

    const spriteMesh = spriteMeshRef.current
    if (spriteMesh) spriteMesh.scale.x = facingRef.current

    const flashMesh = flashMeshRef.current
    if (flashMesh) {
      flashMesh.scale.x = facingRef.current
      flashMesh.visible = flashRef.current > 0
      const mat = flashMesh.material as THREE.MeshBasicMaterial
      mat.opacity = Math.min(0.95, (flashRef.current / 0.26) * 0.95)
    }
  })

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.pointerType !== 'mouse') return
    const curr = tacticsEngine.getSnapshot().cursor
    if (curr.col !== unit.col || curr.row !== unit.row) tacticsEngine.setCursor(unit.col, unit.row)
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > 6) return
    ensureTsAudio()
    tacticsEngine.selectTile(unit.col, unit.row)
  }

  const barW = 0.62
  const fillW = Math.max(0.02, (barW - 0.06) * hpRatio)

  return (
    <group ref={rootRef} position={[targetX, targetY, targetZ]} name={`unit-${unit.id}`}>
      <mesh geometry={shadowGeo} material={shadowMat} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={ringGeo} material={ringMat} position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <Billboard>
        <group ref={bobRef} position={[0, 0.52, 0]}>
          <mesh
            ref={spriteMeshRef}
            geometry={spriteGeo}
            material={spriteMat}
            onPointerMove={handlePointerMove}
            onClick={handleClick}
          />
          <mesh
            ref={flashMeshRef}
            geometry={spriteGeo}
            material={flashMat}
            position={[0, 0, 0.01]}
            visible={false}
          />
          {/* Micro HP bar floating cleanly above unit sprite */}
          <group position={[0, 0.56, 0.02]}>
            <mesh geometry={hpBgGeo} material={hpBgMat} />
            <mesh
              geometry={hpBgGeo}
              material={hpFillMat}
              position={[-(barW - 0.06 - fillW) / 2, 0, 0.005]}
              scale={[fillW / barW, 0.52, 1]}
            />
          </group>
        </group>
      </Billboard>
    </group>
  )
}
