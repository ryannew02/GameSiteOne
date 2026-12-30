// src/projects/tactics-strategy/render/UnitView3D.tsx
// True 3D world-space character rig (no billboarding) with smooth facing turns & procedural animations.

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { UnitTypeId } from '../game/types.ts'
import { handleBoardClick, handleBoardPointerMove } from './pickDispatch.ts'
import { applyRigPose, type UnitRigHandles } from './proceduralRigBuilder.ts'
import { useUnitModelAdapter } from './unitModelAdapter.ts'
import {
  computeRigPose,
  facingToRadians,
  lerpAngle,
  type FacingDeg,
  type GridPos3D,
  type TeamColor,
  type UnitAnimState,
} from './unitRigMath.ts'

export interface UnitView3DProps {
  unitId: number
  unitType: UnitTypeId
  team: TeamColor
  gridPos: GridPos3D
  worldX: number
  worldZ: number
  facing: FacingDeg
  animState: UnitAnimState
  selected: boolean
  acted: boolean
  shadowGeo: THREE.PlaneGeometry
  shadowMat: THREE.MeshBasicMaterial
  ringGeo: THREE.RingGeometry
  onRegisterHeadAnchor?: (unitId: number, anchor: THREE.Object3D | null) => void
  onAnimClipDone?: (unitId: number, clip: 'attack' | 'hit') => void
}

const NO_RAYCAST = () => null

function syncRigPicking(
  handles: UnitRigHandles,
  isDead: boolean,
  unitId: number,
  col: number,
  row: number,
  origMap: WeakMap<THREE.Mesh, THREE.Object3D['raycast']>,
): void {
  const pickMeta = isDead ? undefined : { pickKind: 'unit' as const, unitId, col, row }
  for (const mesh of handles.pickMeshes) {
    if (!origMap.has(mesh)) {
      origMap.set(mesh, mesh.raycast.bind(mesh))
    }
    if (isDead) {
      mesh.userData = {}
      mesh.raycast = NO_RAYCAST
    } else {
      mesh.userData = pickMeta ?? {}
      const orig = origMap.get(mesh)
      if (orig) mesh.raycast = orig
    }
  }
}

export function UnitView3D({
  unitId,
  unitType,
  team,
  gridPos,
  worldX,
  worldZ,
  facing,
  animState,
  selected,
  acted,
  shadowGeo,
  shadowMat,
  ringGeo,
  onRegisterHeadAnchor,
  onAnimClipDone,
}: UnitView3DProps) {
  const rig = useUnitModelAdapter(unitType, team)
  const rigRef = useRef<UnitRigHandles | null>(null)
  const rootRef = useRef<THREE.Group | null>(null)
  const headAnchorRef = useRef<THREE.Group | null>(null)

  const posRef = useRef({ x: worldX, y: gridPos.elevation, z: worldZ })
  const moveStartRef = useRef<{ x: number; y: number; z: number } | null>(null)
  const moveProgressRef = useRef(1)
  const lastTargetRef = useRef({ x: worldX, y: gridPos.elevation, z: worldZ })

  const yawRef = useRef(facingToRadians(facing))
  const clipTimeRef = useRef(0)
  const lastStateRef = useRef<UnitAnimState>(animState)
  const origRaycastsRef = useRef(new WeakMap<THREE.Mesh, THREE.Object3D['raycast']>())

  const ringColor = selected ? '#facc15' : team === 'blue' ? '#3b82f6' : '#ef4444'
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: ringColor,
        transparent: true,
        opacity: selected ? 0.96 : 0.62,
        depthWrite: false,
      }),
    [ringColor, selected],
  )
  useEffect(() => () => ringMat.dispose(), [ringMat])

  // Sync head anchor registry for projected HTML health bars
  useEffect(() => {
    if (!onRegisterHeadAnchor) return undefined
    onRegisterHeadAnchor(unitId, animState === 'dead' ? null : headAnchorRef.current)
    return () => onRegisterHeadAnchor(unitId, null)
  }, [unitId, animState, onRegisterHeadAnchor])

  // Mirror active rig handle into rigRef and keep raycast pick metadata synced
  useEffect(() => {
    rigRef.current = rig
    syncRigPicking(rig, animState === 'dead', unitId, gridPos.x, gridPos.y, origRaycastsRef.current)
    return () => {
      rigRef.current = null
    }
  }, [rig, animState, unitId, gridPos.x, gridPos.y])

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const root = rootRef.current
    const activeRig = rigRef.current
    if (!root || !activeRig) return

    const lastT = lastTargetRef.current
    if (Math.abs(worldX - lastT.x) > 0.01 || Math.abs(worldZ - lastT.z) > 0.01 || Math.abs(gridPos.elevation - lastT.y) > 0.01) {
      moveStartRef.current = { ...posRef.current }
      moveProgressRef.current = 0
      lastTargetRef.current = { x: worldX, y: gridPos.elevation, z: worldZ }
    }

    if (lastStateRef.current !== animState) {
      lastStateRef.current = animState
      clipTimeRef.current = 0
    } else {
      clipTimeRef.current += dt
    }

    const pos = posRef.current
    let hopY = 0
    let isMoving = false
    if (moveStartRef.current && moveProgressRef.current < 1) {
      const start = moveStartRef.current
      const dist = Math.hypot(worldX - start.x, worldZ - start.z)
      const dur = Math.max(0.22, Math.min(0.46, 0.16 + dist * 0.1))
      moveProgressRef.current = Math.min(1, moveProgressRef.current + dt / dur)
      const u = moveProgressRef.current
      const ease = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2
      pos.x = start.x + (worldX - start.x) * ease
      pos.z = start.z + (worldZ - start.z) * ease
      pos.y = start.y + (gridPos.elevation - start.y) * ease
      hopY = Math.sin(u * Math.PI) * Math.min(0.42, 0.18 + dist * 0.08)
      isMoving = true
    } else {
      pos.x = worldX
      pos.z = worldZ
      pos.y = gridPos.elevation
      moveStartRef.current = null
    }

    // Smooth world-space Y rotation toward target facing (never billboards to camera!)
    const targetYaw = facingToRadians(facing)
    yawRef.current = lerpAngle(yawRef.current, targetYaw, 1 - Math.exp(-12 * dt))

    let activeState: UnitAnimState = animState
    if (animState !== 'dead' && isMoving) activeState = 'move'

    let lungeOffset = 0
    if (activeState === 'attack') {
      const t = clipTimeRef.current
      if (t >= 0.16 && t < 0.36) {
        const k = t < 0.28 ? (t - 0.16) / 0.12 : 1
        lungeOffset = k * 0.24
      } else if (t >= 0.36 && t < 0.58) {
        lungeOffset = (1 - (t - 0.36) / 0.22) * 0.24
      } else if (t >= 0.58 && onAnimClipDone) {
        onAnimClipDone(unitId, 'attack')
      }
    } else if (activeState === 'hit' && clipTimeRef.current >= 0.28 && onAnimClipDone) {
      onAnimClipDone(unitId, 'hit')
    }

    const fwdX = Math.sin(yawRef.current)
    const fwdZ = Math.cos(yawRef.current)
    root.position.set(pos.x + fwdX * lungeOffset, pos.y + hopY, pos.z + fwdZ * lungeOffset)
    activeRig.root.rotation.y = yawRef.current

    const drivenByGltf = activeRig.updateClip ? activeRig.updateClip(dt, activeState) : false
    if (!drivenByGltf) applyRigPose(activeRig, computeRigPose(activeState, clipTimeRef.current, unitId, unitType, acted))
    const hitFlash = activeState === 'hit' ? Math.max(0, 1 - clipTimeRef.current / 0.24) : 0
    activeRig.applyVisualState(acted && activeState !== 'attack', hitFlash, activeState === 'dead')
  })

  const dead = animState === 'dead'

  return (
    <group
      ref={rootRef}
      position={[worldX, gridPos.elevation, worldZ]}
      name={`unit3d-${unitId}${dead ? '-dead' : ''}`}
      onPointerMove={dead ? undefined : handleBoardPointerMove}
      onClick={dead ? undefined : handleBoardClick}
    >
      <mesh
        geometry={shadowGeo}
        material={shadowMat}
        position={[0, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={dead ? [1.28, 0.9, 1] : unitType === 'cavalry' ? [1.15, 1.28, 1] : [1, 1, 1]}
        raycast={NO_RAYCAST}
      />
      {!dead && (
        <mesh
          geometry={ringGeo}
          material={ringMat}
          position={[0, 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={unitType === 'cavalry' ? [1.14, 1.14, 1] : [1, 1, 1]}
          raycast={NO_RAYCAST}
        />
      )}
      <primitive object={rig.root} />
      <group ref={headAnchorRef} position={[0, rig.headBarY, 0]} />
    </group>
  )
}
