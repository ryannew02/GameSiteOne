// src/projects/tower-defense/render/TdProps.tsx
// Modern stylized border trees/boulders (keeping all 12x8 buildable tiles uncluttered) plus Start Gate & Citadel Base.

import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { MapDefinition } from '../game/types.ts'
import {
  PATH_Y,
  classifyBoardTiles,
  deterministicNoise,
  gridToWorldXZ,
} from './tdDioramaMath.ts'

export function TdProps({ map }: { map: MapDefinition }) {
  const board = useMemo(() => classifyBoardTiles(map), [map])
  const trunkRef = useRef<THREE.InstancedMesh | null>(null)
  const canopyRef = useRef<THREE.InstancedMesh | null>(null)
  const rockRef = useRef<THREE.InstancedMesh | null>(null)
  const crystalRef = useRef<THREE.Mesh | null>(null)

  const props = useMemo(() => {
    const startWp = map.waypoints[0]
    const endWp = map.waypoints[map.waypoints.length - 1]
    const trees: Array<{ x: number; y: number; z: number; s: number }> = []
    const rocks: Array<{ x: number; y: number; z: number; s: number; rot: number }> = []
    for (const s of board.skirt) {
      // Keep start/end spawn entry corridors unobstructed
      if (startWp && Math.abs(s.col - startWp[0]) <= 1 && Math.abs(s.row - startWp[1]) <= 1) continue
      if (endWp && Math.abs(s.col - endWp[0]) <= 1 && Math.abs(s.row - endWp[1]) <= 1) continue
      const h = deterministicNoise(s.col + 21, s.row + 13, 5)
      const { x, z } = gridToWorldXZ(s.col, s.row, map)
      if (h > 0.6) {
        trees.push({ x: x + (h - 0.8) * 0.4, y: s.elev, z: z + (deterministicNoise(s.col, s.row, 9) - 0.5) * 0.25, s: 0.78 + h * 0.45 })
      } else if (h < 0.2) {
        rocks.push({ x, y: s.elev, z, s: 0.16 + h * 0.5, rot: h * Math.PI * 2 })
      }
    }
    return { trees, rocks }
  }, [board.skirt, map])

  const res = useMemo(() => {
    return {
      trunkGeo: new THREE.CylinderGeometry(0.055, 0.08, 0.34, 7),
      canopyGeo: new THREE.DodecahedronGeometry(0.28, 1),
      rockGeo: new THREE.DodecahedronGeometry(0.5, 0),
      trunkMat: new THREE.MeshStandardMaterial({ color: '#e6dccf', roughness: 0.9 }),
      canopyMat: new THREE.MeshStandardMaterial({ color: '#7ab374', roughness: 0.84 }),
      rockMat: new THREE.MeshStandardMaterial({ color: '#d7dce2', roughness: 0.88 }),
      gateMat: new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.45, metalness: 0.12 }),
      stoneMat: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65, metalness: 0.05 }),
      portalMat: new THREE.MeshStandardMaterial({ color: '#f43f5e', emissive: '#fb7185', emissiveIntensity: 0.55, transparent: true, opacity: 0.5 }),
      citadelMat: new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.38, metalness: 0.22 }),
      crystalMat: new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.85, roughness: 0.2, metalness: 0.1 }),
    }
  }, [])

  useEffect(() => {
    return () => {
      res.trunkGeo.dispose(); res.canopyGeo.dispose(); res.rockGeo.dispose()
      res.trunkMat.dispose(); res.canopyMat.dispose(); res.rockMat.dispose()
      res.gateMat.dispose(); res.stoneMat.dispose(); res.portalMat.dispose()
      res.citadelMat.dispose(); res.crystalMat.dispose()
    }
  }, [res])

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const tMesh = trunkRef.current
    const cMesh = canopyRef.current
    if (tMesh && cMesh) {
      for (let i = 0; i < props.trees.length; i++) {
        const t = props.trees[i]!
        dummy.position.set(t.x, t.y + 0.17 * t.s, t.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(t.s, t.s, t.s)
        dummy.updateMatrix()
        tMesh.setMatrixAt(i, dummy.matrix)

        dummy.position.set(t.x, t.y + 0.52 * t.s, t.z)
        dummy.scale.set(t.s * 0.96, t.s * 1.15, t.s * 0.96)
        dummy.updateMatrix()
        cMesh.setMatrixAt(i, dummy.matrix)
      }
      tMesh.instanceMatrix.needsUpdate = true
      cMesh.instanceMatrix.needsUpdate = true
    }

    const rMesh = rockRef.current
    if (rMesh) {
      for (let i = 0; i < props.rocks.length; i++) {
        const r = props.rocks[i]!
        dummy.position.set(r.x, r.y + r.s * 0.22, r.z)
        dummy.rotation.set(0, r.rot, 0)
        dummy.scale.set(r.s * 1.2, r.s * 0.65, r.s)
        dummy.updateMatrix()
        rMesh.setMatrixAt(i, dummy.matrix)
      }
      rMesh.instanceMatrix.needsUpdate = true
    }
  }, [props])

  useFrame(({ clock }) => {
    const cry = crystalRef.current
    if (!cry) return
    cry.rotation.y = clock.elapsedTime * 1.2
    cry.position.y = 0.88 + Math.sin(clock.elapsedTime * 2.4) * 0.06
  })

  const start = map.waypoints[0] ?? [0, 0]
  const next = map.waypoints[1] ?? [1, 0]
  const startXZ = gridToWorldXZ(start[0], start[1], map)
  const startYaw = Math.atan2(next[0] - start[0], next[1] - start[1])

  const end = map.waypoints[map.waypoints.length - 1] ?? [map.cols - 1, map.rows - 1]
  const endXZ = gridToWorldXZ(end[0], end[1], map)

  return (
    <group name="td-props">
      {props.trees.length > 0 && (
        <>
          <instancedMesh ref={trunkRef} key={`${map.id}-tr-${props.trees.length}`} args={[res.trunkGeo, res.trunkMat, props.trees.length]} castShadow receiveShadow />
          <instancedMesh ref={canopyRef} key={`${map.id}-ca-${props.trees.length}`} args={[res.canopyGeo, res.canopyMat, props.trees.length]} castShadow receiveShadow />
        </>
      )}
      {props.rocks.length > 0 && (
        <instancedMesh ref={rockRef} key={`${map.id}-rk-${props.rocks.length}`} args={[res.rockGeo, res.rockMat, props.rocks.length]} castShadow receiveShadow />
      )}

      {/* Modern coral enemy spawn arch */}
      <group position={[startXZ.x, PATH_Y, startXZ.z]} rotation={[0, startYaw, 0]} name="td-start-gate">
        <mesh position={[-0.36, 0.36, 0]} castShadow receiveShadow material={res.stoneMat}>
          <boxGeometry args={[0.16, 0.72, 0.2]} />
        </mesh>
        <mesh position={[0.36, 0.36, 0]} castShadow receiveShadow material={res.stoneMat}>
          <boxGeometry args={[0.16, 0.72, 0.2]} />
        </mesh>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow material={res.gateMat}>
          <boxGeometry args={[0.96, 0.16, 0.24]} />
        </mesh>
        <mesh position={[0, 0.36, 0]} material={res.portalMat}>
          <planeGeometry args={[0.56, 0.64]} />
        </mesh>
      </group>

      {/* Modern alabaster & sky-crystal defense citadel */}
      <group position={[endXZ.x, PATH_Y, endXZ.z]} name="td-defense-citadel">
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow material={res.stoneMat}>
          <cylinderGeometry args={[0.42, 0.48, 0.24, 8]} />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow material={res.citadelMat}>
          <cylinderGeometry args={[0.26, 0.34, 0.24, 8]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow material={res.stoneMat}>
          <cylinderGeometry args={[0.3, 0.22, 0.1, 8]} />
        </mesh>
        <mesh ref={crystalRef} position={[0, 0.88, 0]} castShadow material={res.crystalMat}>
          <octahedronGeometry args={[0.2, 0]} />
        </mesh>
      </group>
    </group>
  )
}
