// src/projects/tactics-strategy/render/EnvironmentalProps.tsx
// Instanced pine trees, bushes, crumbling fortress walls, HQ flagpoles, and plank bridges.

import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { GridCoord, MapDef } from '../game/types.ts'
import { getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { createRadialGlowTexture } from './glowTextures.ts'
import { GroundDetails } from './GroundDetails.tsx'
import { buildPropTransforms, createWoodPlankTexture } from './propBuilders.ts'
import { useDioramaState } from './useDioramaState.ts'

interface InstancedPartProps {
  matrices: readonly THREE.Matrix4[]
  geometry: THREE.BufferGeometry
  material: THREE.Material
  name: string
  castShadow?: boolean
  receiveShadow?: boolean
}

function InstancedPart({
  matrices,
  geometry,
  material,
  name,
  castShadow = true,
  receiveShadow = true,
}: InstancedPartProps) {
  const ref = useRef<THREE.InstancedMesh | null>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh || matrices.length === 0) return
    for (let i = 0; i < matrices.length; i++) {
      const m = matrices[i]
      if (m) mesh.setMatrixAt(i, m)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [matrices])

  if (matrices.length === 0) return null
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, matrices.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      name={name}
    />
  )
}

interface HqFlagProps {
  coord: GridCoord
  map: MapDef
  color: string
  poleGeo: THREE.CylinderGeometry
  poleMat: THREE.MeshStandardMaterial
  phaseOffset: number
}

function HqFlag({ coord, map, color, poleGeo, poleMat, phaseOffset }: HqFlagProps) {
  const clothRef = useRef<THREE.Mesh | null>(null)
  const { x, z } = tileToWorldXZ(coord.col, coord.row, map)
  const baseY = getSurfaceY(color === '#2563eb' ? 'hqPlayer' : 'hqEnemy')
  const flagGeo = useMemo(() => new THREE.BoxGeometry(0.42, 0.24, 0.03), [])
  const flagMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.05 }),
    [color],
  )

  useEffect(() => {
    return () => {
      flagGeo.dispose()
      flagMat.dispose()
    }
  }, [flagGeo, flagMat])

  useFrame(({ clock }) => {
    const cloth = clothRef.current
    if (!cloth) return
    cloth.rotation.y = Math.sin(clock.elapsedTime * 3.1 + phaseOffset) * 0.22 + 0.15
  })

  return (
    <group position={[x - 0.34, baseY, z - 0.34]} name={`hq-flag-${color}`}>
      <mesh geometry={poleGeo} material={poleMat} position={[0, 0.48, 0]} castShadow />
      <mesh ref={clothRef} geometry={flagGeo} material={flagMat} position={[0.21, 0.82, 0]} castShadow />
    </group>
  )
}

export function EnvironmentalProps() {
  const { map, tiles } = useDioramaState()
  const transforms = useMemo(() => buildPropTransforms(tiles, map), [tiles, map])

  const res = useMemo(() => {
    const woodTex = createWoodPlankTexture()
    const shadowTex = createRadialGlowTexture(
      'rgba(10, 8, 6, 1)',
      'rgba(10, 8, 6, 0.72)',
      'rgba(10, 8, 6, 0.22)',
    )
    const shadowGeo = new THREE.PlaneGeometry(1, 1)
    shadowGeo.rotateX(-Math.PI / 2)
    return {
      woodTex,
      shadowTex,
      shadowGeo,
      trunkGeo: new THREE.CylinderGeometry(0.75, 1, 1, 6),
      coneGeo: new THREE.ConeGeometry(1, 1, 6),
      bushGeo: new THREE.DodecahedronGeometry(1, 0),
      boxGeo: new THREE.BoxGeometry(1, 1, 1),
      poleGeo: new THREE.CylinderGeometry(0.025, 0.03, 0.96, 6),
      shadowMat: new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
      trunkMat: new THREE.MeshStandardMaterial({ color: '#5c3e26', roughness: 0.95 }),
      lowerPineMat: new THREE.MeshStandardMaterial({ color: '#2e4429', roughness: 0.92 }),
      upperPineMat: new THREE.MeshStandardMaterial({ color: '#3d5932', roughness: 0.88 }),
      bushMat: new THREE.MeshStandardMaterial({ color: '#4f6632', roughness: 0.9 }),
      wallMat: new THREE.MeshStandardMaterial({ color: '#a39377', roughness: 0.92 }),
      capMat: new THREE.MeshStandardMaterial({ color: '#bfb194', roughness: 0.86 }),
      deckMat: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.86 }),
      railMat: new THREE.MeshStandardMaterial({ color: '#5d3a1f', roughness: 0.9 }),
      poleMat: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4, metalness: 0.5 }),
    }
  }, [])

  useEffect(() => {
    return () => {
      res.woodTex.dispose()
      res.shadowTex.dispose()
      res.shadowGeo.dispose()
      res.trunkGeo.dispose()
      res.coneGeo.dispose()
      res.bushGeo.dispose()
      res.boxGeo.dispose()
      res.poleGeo.dispose()
      res.shadowMat.dispose()
      res.trunkMat.dispose()
      res.lowerPineMat.dispose()
      res.upperPineMat.dispose()
      res.bushMat.dispose()
      res.wallMat.dispose()
      res.capMat.dispose()
      res.deckMat.dispose()
      res.railMat.dispose()
      res.poleMat.dispose()
    }
  }, [res])

  const keyBase = `${map.id}-${tiles.length}`

  return (
    <group name="environmental-props">
      <InstancedPart key={`${keyBase}-shadows`} name="props-contact-shadows" matrices={transforms.shadows} geometry={res.shadowGeo} material={res.shadowMat} castShadow={false} receiveShadow={false} />
      <InstancedPart key={`${keyBase}-trunks`} name="props-trunks" matrices={transforms.trunks} geometry={res.trunkGeo} material={res.trunkMat} />
      <InstancedPart key={`${keyBase}-lcones`} name="props-pines-low" matrices={transforms.lowerCones} geometry={res.coneGeo} material={res.lowerPineMat} />
      <InstancedPart key={`${keyBase}-ucones`} name="props-pines-high" matrices={transforms.upperCones} geometry={res.coneGeo} material={res.upperPineMat} />
      <InstancedPart key={`${keyBase}-bushes`} name="props-bushes" matrices={transforms.bushes} geometry={res.bushGeo} material={res.bushMat} />
      <InstancedPart key={`${keyBase}-walls`} name="props-fort-walls" matrices={transforms.walls} geometry={res.boxGeo} material={res.wallMat} />
      <InstancedPart key={`${keyBase}-caps`} name="props-fort-caps" matrices={transforms.caps} geometry={res.boxGeo} material={res.capMat} />
      <InstancedPart key={`${keyBase}-decks`} name="props-bridge-decks" matrices={transforms.decks} geometry={res.boxGeo} material={res.deckMat} castShadow={false} />
      <InstancedPart key={`${keyBase}-rails`} name="props-bridge-rails" matrices={transforms.rails} geometry={res.boxGeo} material={res.railMat} />

      <HqFlag coord={map.playerHq} map={map} color="#2563eb" poleGeo={res.poleGeo} poleMat={res.poleMat} phaseOffset={0} />
      <HqFlag coord={map.enemyHq} map={map} color="#dc2626" poleGeo={res.poleGeo} poleMat={res.poleMat} phaseOffset={1.9} />
      <GroundDetails />
    </group>
  )
}
