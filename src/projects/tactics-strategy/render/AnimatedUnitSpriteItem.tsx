// src/projects/tactics-strategy/render/AnimatedUnitSpriteItem.tsx
// Frame-by-frame sprite-sheet billboard unit: idle, walk + dust, attack lunge, death, & dead idle.

import { Billboard } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { tacticsEngine } from '../game/engine.ts'
import type { UnitInstance } from '../game/types.ts'
import { advanceSpriteAnim, createAnimatedSpriteResources, findAttackTargetXZ, type SpriteAnimClocks } from './animatedSpriteResources.ts'
import { handleBoardClick, handleBoardPointerMove } from './pickDispatch.ts'
import { getSpriteFrameUV, sampleClipFrame, type SpriteSheetDef } from './spriteSheetDefs.ts'

export interface AnimatedUnitSpriteItemProps {
  unit: UnitInstance
  targetX: number
  targetY: number
  targetZ: number
  sheetDef: SpriteSheetDef
  selected: boolean
  dead?: boolean
  shadowGeo: THREE.PlaneGeometry
  shadowMat: THREE.MeshBasicMaterial
  ringGeo: THREE.RingGeometry
  hpBgGeo: THREE.PlaneGeometry
  hpBgMat: THREE.MeshBasicMaterial
  ringColor: string
}

const WHITE = new THREE.Color('#ffffff')
const ACTED_TINT = new THREE.Color('#9ca3af')
const DEAD_TINT = new THREE.Color('#cbd5e1')

export function AnimatedUnitSpriteItem({
  unit, targetX, targetY, targetZ, sheetDef, selected, dead = false,
  shadowGeo, shadowMat, ringGeo, hpBgGeo, hpBgMat, ringColor,
}: AnimatedUnitSpriteItemProps) {
  const rootRef = useRef<THREE.Group | null>(null)
  const spriteMeshRef = useRef<THREE.Mesh | null>(null)
  const corpseGroupRef = useRef<THREE.Group | null>(null)
  const corpseMeshRef = useRef<THREE.Mesh | null>(null)
  const flashMeshRef = useRef<THREE.Mesh | null>(null)
  const dustMeshRef = useRef<THREE.Mesh | null>(null)
  const rightVecRef = useRef(new THREE.Vector3())
  const backVecRef = useRef(new THREE.Vector3())

  const posRef = useRef({ x: targetX, y: targetY, z: targetZ })
  const facingRef = useRef<1 | -1>(unit.faction === 'player' ? 1 : -1)
  const prevHpRef = useRef(unit.hp)
  const flashRef = useRef(0)
  const counterAtRef = useRef(0)
  const pendingTargetRef = useRef<{ x: number; z: number } | null>(null)
  const clocksRef = useRef<SpriteAnimClocks>({ idle: unit.id * 0.37, walk: 0, attack: null, death: 0, deathDone: false, deadIdle: 0 })

  const planeH = sheetDef.planeHeight
  const planeW = planeH * sheetDef.cellAspect
  const planeCenterY = planeH * (0.5 - sheetDef.bottomMarginFrac)

  const res = useMemo(() => createAnimatedSpriteResources(sheetDef, planeW, planeH), [sheetDef, planeW, planeH])
  const spriteTexRef = useRef<THREE.Texture | null>(null)
  const dustTexRef = useRef<THREE.Texture | null>(null)
  const spriteMatRef = useRef<THREE.MeshBasicMaterial | null>(null)
  const flashMatRef = useRef<THREE.MeshBasicMaterial | null>(null)
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: selected ? '#facc15' : ringColor, transparent: true, opacity: selected ? 0.95 : 0.65, depthWrite: false }),
    [selected, ringColor],
  )
  const hpRatio = Math.max(0, Math.min(1, unit.hp / unit.maxHp))
  const hpFillColor = hpRatio > 0.55 ? '#22c55e' : hpRatio > 0.28 ? '#f59e0b' : '#ef4444'
  const hpFillMat = useMemo(() => new THREE.MeshBasicMaterial({ color: hpFillColor }), [hpFillColor])

  useEffect(() => {
    spriteTexRef.current = res.spriteTex
    dustTexRef.current = res.dustTex
    spriteMatRef.current = res.spriteMat
    flashMatRef.current = res.flashMat
    return () => {
      spriteTexRef.current = dustTexRef.current = null
      spriteMatRef.current = flashMatRef.current = null
      res.dispose()
    }
  }, [res])

  useEffect(() => () => { ringMat.dispose(); hpFillMat.dispose() }, [ringMat, hpFillMat])

  useEffect(() => {
    if (dead) return undefined
    clocksRef.current.death = 0
    clocksRef.current.deathDone = false
    clocksRef.current.deadIdle = 0
    return tacticsEngine.onEvent((evt) => {
      if (evt.type !== 'ATTACK') return
      const snap = tacticsEngine.getSnapshot()
      if (snap.phase === 'playerTurn' && snap.selectedUnitId === unit.id) {
        clocksRef.current.attack = 0
        pendingTargetRef.current = findAttackTargetXZ(snap, unit.id)
      } else if (snap.phase === 'enemyTurn' && evt.counter > 0) {
        counterAtRef.current = performance.now()
      }
    })
  }, [unit.id, dead])

  useEffect(() => {
    if (unit.hp < prevHpRef.current) {
      flashRef.current = 0.26
      if (!dead && performance.now() - counterAtRef.current < 300) clocksRef.current.attack = 0
    }
    prevHpRef.current = unit.hp
  }, [unit.hp, dead])

  useFrame(({ camera, clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const p = posRef.current
    const dx = targetX - p.x
    const dz = targetZ - p.z
    const movingDist = Math.hypot(dx, dz)

    if (!dead) {
      const right = rightVecRef.current.setFromMatrixColumn(camera.matrixWorld, 0)
      if (pendingTargetRef.current) {
        const sdx = (pendingTargetRef.current.x - p.x) * right.x + (pendingTargetRef.current.z - p.z) * right.z
        if (Math.abs(sdx) > 0.02) facingRef.current = sdx > 0 ? 1 : -1
        pendingTargetRef.current = null
      } else if (movingDist > 0.03) {
        const sdx = dx * right.x + dz * right.z
        if (Math.abs(sdx) > 0.02) facingRef.current = sdx > 0 ? 1 : -1
      }
      if (movingDist > 0.01) {
        const step = Math.min(movingDist, Math.max(1.8, Math.min(5.2, movingDist * 4.5)) * dt)
        p.x += (dx / movingDist) * step
        p.z += (dz / movingDist) * step
      } else { p.x = targetX; p.z = targetZ }
      p.y += (targetY - p.y) * (1 - Math.exp(-12 * dt))
    }

    let shakeX = 0
    if (flashRef.current > 0) {
      flashRef.current = Math.max(0, flashRef.current - dt)
      shakeX = Math.sin(clock.elapsedTime * 75) * 0.06 * (flashRef.current / 0.26)
    }

    const decision = advanceSpriteAnim(clocksRef.current, sheetDef, dt, dead, movingDist, selected, unit.acted, facingRef.current)
    const { frame, isAttacking, lungeX, showDust, dustClock } = decision
    const showFlatCorpse = dead && clocksRef.current.deathDone

    if (spriteTexRef.current) {
      const uv = getSpriteFrameUV(frame.col, frame.row, sheetDef.cols, sheetDef.rows)
      spriteTexRef.current.offset.set(uv.offsetX, uv.offsetY)
    }
    if (spriteMatRef.current) {
      spriteMatRef.current.color.copy(dead ? DEAD_TINT : isAttacking || !unit.acted ? WHITE : ACTED_TINT)
    }
    if (rootRef.current) rootRef.current.position.set(p.x + shakeX, p.y, p.z)
    if (spriteMeshRef.current) {
      spriteMeshRef.current.visible = !showFlatCorpse
      spriteMeshRef.current.scale.x = facingRef.current
      spriteMeshRef.current.position.x = lungeX
    }
    if (corpseGroupRef.current && corpseMeshRef.current) {
      corpseGroupRef.current.visible = showFlatCorpse
      if (showFlatCorpse) {
        const back = backVecRef.current.setFromMatrixColumn(camera.matrixWorld, 2)
        corpseGroupRef.current.rotation.y = Math.atan2(back.x, back.z)
        corpseMeshRef.current.scale.set(facingRef.current * 0.92, 1.18, 1)
      }
    }
    if (flashMeshRef.current && flashMatRef.current) {
      flashMeshRef.current.scale.x = facingRef.current
      flashMeshRef.current.position.x = lungeX
      flashMeshRef.current.visible = !showFlatCorpse && flashRef.current > 0
      flashMatRef.current.opacity = Math.min(0.95, (flashRef.current / 0.26) * 0.95)
    }
    if (dustMeshRef.current && dustTexRef.current && sheetDef.dust) {
      dustMeshRef.current.visible = showDust
      if (showDust) {
        const dFrame = sampleClipFrame(sheetDef.dust, dustClock)
        const dUv = getSpriteFrameUV(dFrame.col, dFrame.row, sheetDef.cols, sheetDef.rows)
        dustTexRef.current.offset.set(dUv.offsetX, dUv.offsetY)
        dustMeshRef.current.scale.set(facingRef.current * 0.78, 0.78, 1)
        dustMeshRef.current.position.x = lungeX - facingRef.current * (dead ? 0.08 : 0.34)
      }
    }
  })

  const pickMeta = useMemo(
    () => (dead ? undefined : { pickKind: 'unit' as const, unitId: unit.id, col: unit.col, row: unit.row, texture: res.spriteTex }),
    [dead, unit.id, unit.col, unit.row, res.spriteTex],
  )
  const barW = 0.62
  const fillW = Math.max(0.02, (barW - 0.06) * hpRatio)

  return (
    <group ref={rootRef} position={[targetX, targetY, targetZ]} name={`unit-${unit.id}${dead ? '-dead' : ''}`}>
      <mesh geometry={shadowGeo} material={shadowMat} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={dead ? [1.22, 0.72, 1] : [1, 1, 1]} />
      {!dead && <mesh geometry={ringGeo} material={ringMat} position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} />}
      <group ref={corpseGroupRef} visible={false}>
        <mesh ref={corpseMeshRef} geometry={res.planeGeo} material={res.spriteMat} position={[0, 0.048, -0.4]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1} raycast={() => null} />
      </group>
      <Billboard>
        <mesh ref={dustMeshRef} geometry={res.planeGeo} material={res.dustMat} position={[-0.34, planeCenterY * 0.78, -0.02]} visible={false} raycast={() => null} />
        <mesh ref={spriteMeshRef} geometry={res.planeGeo} material={res.spriteMat} position={[0, planeCenterY, 0]} renderOrder={dead ? -1 : 0} userData={pickMeta} raycast={dead ? () => null : undefined} onPointerMove={dead ? undefined : handleBoardPointerMove} onClick={dead ? undefined : handleBoardClick} />
        <mesh ref={flashMeshRef} geometry={res.planeGeo} material={res.flashMat} position={[0, planeCenterY, 0.01]} visible={false} raycast={() => null} />
        {!dead && (
          <group position={[0, 1.24, 0.02]}>
            <mesh geometry={hpBgGeo} material={hpBgMat} />
            <mesh geometry={hpBgGeo} material={hpFillMat} position={[-(barW - 0.06 - fillW) / 2, 0, 0.005]} scale={[fillW / barW, 0.52, 1]} />
          </group>
        )}
      </Billboard>
    </group>
  )
}
