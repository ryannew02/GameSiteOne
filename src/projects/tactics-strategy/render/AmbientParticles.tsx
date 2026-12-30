// src/projects/tactics-strategy/render/AmbientParticles.tsx
// Lightweight <points> system for warm drifting torch embers and faint board dust motes.

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getTileAt } from '../game/maps.ts'
import type { GridCoord, MapDef } from '../game/types.ts'
import { deterministicHash, getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { createRadialGlowTexture } from './glowTextures.ts'

interface EmberSeed {
  baseX: number
  baseY: number
  baseZ: number
  phase: number
  period: number
  height: number
  driftX: number
  driftZ: number
  freq: number
  r: number
  g: number
  b: number
}

interface MoteSeed {
  x0: number
  y0: number
  z0: number
  vx: number
  vz: number
  bobAmp: number
  bobFreq: number
  phase: number
}

const EMBERS_PER_BRAZIER = 10
const MOTE_COUNT = 44

function createEmberSeeds(map: MapDef, braziers: readonly GridCoord[]): EmberSeed[] {
  const palette = [
    [1.0, 0.82, 0.45],
    [1.0, 0.61, 0.22],
    [0.98, 0.47, 0.14],
  ] as const
  const seeds: EmberSeed[] = []
  for (let bi = 0; bi < braziers.length; bi++) {
    const coord = braziers[bi]!
    const tile = getTileAt(map, coord.col, coord.row) ?? 'plains'
    const { x, z } = tileToWorldXZ(coord.col, coord.row, map)
    const ox = tile === 'hqPlayer' || tile === 'hqEnemy' ? 0.34 : -0.34
    const baseY = getSurfaceY(tile) + 0.35
    for (let i = 0; i < EMBERS_PER_BRAZIER; i++) {
      const s = bi * 31 + i * 7
      const c = palette[i % palette.length]!
      seeds.push({
        baseX: x + ox,
        baseY,
        baseZ: z + 0.34,
        phase: deterministicHash(bi, i, 1) * 10,
        period: 1.7 + deterministicHash(s, i, 2) * 1.2,
        height: 0.72 + deterministicHash(s, i, 3) * 0.68,
        driftX: (deterministicHash(s, i, 4) - 0.5) * 0.18,
        driftZ: (deterministicHash(s, i, 5) - 0.5) * 0.18,
        freq: 1.6 + deterministicHash(s, i, 6) * 2.1,
        r: c[0],
        g: c[1],
        b: c[2],
      })
    }
  }
  return seeds
}

function createMoteSeeds(map: MapDef): MoteSeed[] {
  const spanX = map.cols * 0.58
  const spanZ = map.rows * 0.58
  const seeds: MoteSeed[] = []
  for (let i = 0; i < MOTE_COUNT; i++) {
    seeds.push({
      x0: (deterministicHash(i, 1, 11) - 0.5) * spanX * 2,
      y0: 0.8 + deterministicHash(i, 2, 12) * 2.6,
      z0: (deterministicHash(i, 3, 13) - 0.5) * spanZ * 2,
      vx: 0.05 + deterministicHash(i, 4, 14) * 0.07,
      vz: (deterministicHash(i, 5, 15) - 0.5) * 0.06,
      bobAmp: 0.08 + deterministicHash(i, 6, 16) * 0.12,
      bobFreq: 0.5 + deterministicHash(i, 7, 17) * 0.7,
      phase: deterministicHash(i, 8, 18) * Math.PI * 2,
    })
  }
  return seeds
}

export interface AmbientParticlesProps {
  map: MapDef
  braziers: readonly GridCoord[]
  glowEnabled?: boolean
}

export function AmbientParticles({ map, braziers, glowEnabled = true }: AmbientParticlesProps) {
  const emberSeeds = useMemo(() => createEmberSeeds(map, braziers), [map, braziers])
  const moteSeeds = useMemo(() => createMoteSeeds(map), [map])

  const resources = useMemo(() => {
    const tex = createRadialGlowTexture(
      'rgba(255, 248, 224, 1)',
      'rgba(255, 210, 145, 0.65)',
      'rgba(255, 160, 90, 0.14)',
    )
    const emberGeo = new THREE.BufferGeometry()
    const emberPos = new Float32Array(emberSeeds.length * 3)
    const emberCol = new Float32Array(emberSeeds.length * 3)
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3))
    emberGeo.setAttribute('color', new THREE.BufferAttribute(emberCol, 3))

    const moteGeo = new THREE.BufferGeometry()
    const motePos = new Float32Array(moteSeeds.length * 3)
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3))

    const emberMat = new THREE.PointsMaterial({
      map: tex,
      size: 6,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const moteMat = new THREE.PointsMaterial({
      map: tex,
      color: '#f2e2bf',
      size: 3.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    return { tex, emberGeo, moteGeo, emberMat, moteMat }
  }, [emberSeeds.length, moteSeeds.length])

  const emberGeoRef = useRef<THREE.BufferGeometry | null>(null)
  const moteGeoRef = useRef<THREE.BufferGeometry | null>(null)

  useEffect(() => {
    emberGeoRef.current = resources.emberGeo
    moteGeoRef.current = resources.moteGeo
    return () => {
      emberGeoRef.current = null
      moteGeoRef.current = null
      resources.tex.dispose()
      resources.emberGeo.dispose()
      resources.moteGeo.dispose()
      resources.emberMat.dispose()
      resources.moteMat.dispose()
    }
  }, [resources])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const eGeo = emberGeoRef.current
    if (eGeo && glowEnabled) {
      const pos = eGeo.getAttribute('position') as THREE.BufferAttribute
      const col = eGeo.getAttribute('color') as THREE.BufferAttribute
      for (let i = 0; i < emberSeeds.length; i++) {
        const s = emberSeeds[i]!
        const u = ((t + s.phase) % s.period) / s.period
        const sway = Math.sin(t * s.freq + s.phase) * 0.08 * u
        pos.setXYZ(i, s.baseX + s.driftX * u + sway, s.baseY + s.height * u, s.baseZ + s.driftZ * u)
        const fade = Math.sin(u * Math.PI)
        col.setXYZ(i, s.r * fade, s.g * fade, s.b * fade)
      }
      pos.needsUpdate = true
      col.needsUpdate = true
    }

    const mGeo = moteGeoRef.current
    if (mGeo) {
      const spanX = map.cols * 0.58
      const spanZ = map.rows * 0.58
      const pos = mGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < moteSeeds.length; i++) {
        const s = moteSeeds[i]!
        const wx = ((((s.x0 + t * s.vx + spanX) % (spanX * 2)) + spanX * 2) % (spanX * 2)) - spanX
        const wz = ((((s.z0 + t * s.vz + spanZ) % (spanZ * 2)) + spanZ * 2) % (spanZ * 2)) - spanZ
        const wy = s.y0 + Math.sin(t * s.bobFreq + s.phase) * s.bobAmp
        pos.setXYZ(i, wx, wy, wz)
      }
      pos.needsUpdate = true
    }
  })

  return (
    <group name="ambient-particles">
      {glowEnabled && (
        <points
          name="torch-embers"
          geometry={resources.emberGeo}
          material={resources.emberMat}
          frustumCulled={false}
        />
      )}
      <points
        name="board-dust-motes"
        geometry={resources.moteGeo}
        material={resources.moteMat}
        frustumCulled={false}
      />
    </group>
  )
}
