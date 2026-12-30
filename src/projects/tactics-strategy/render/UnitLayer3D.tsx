// src/projects/tactics-strategy/render/UnitLayer3D.tsx
// Decoupled bridge from headless tacticsEngine snapshots to world-space UnitView3D rigs.

import { useCallback, useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { tacticsEngine } from '../game/engine.ts'
import { getTileAt } from '../game/maps.ts'
import { getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { createRadialGlowTexture } from './glowTextures.ts'
import { setUnitHeadAnchor } from './headAnchorStore.ts'
import { createInitialUnitLayerState, stepUnitLayerState } from './unitLayerState.ts'
import type { FacingDeg, UnitAnimState } from './unitRigMath.ts'
import { UnitView3D } from './UnitView3D.tsx'
import { useDioramaState } from './useDioramaState.ts'

export function UnitLayer3D() {
  const { map, units, selectedUnitId } = useDioramaState()
  const [track, setTrack] = useState(() => createInitialUnitLayerState(tacticsEngine.getSnapshot()))

  useEffect(() => {
    return tacticsEngine.subscribe(() => {
      const nextSnap = tacticsEngine.getSnapshot()
      setTrack((prev) => stepUnitLayerState(prev, nextSnap))
    })
  }, [])

  const onAnimClipDone = useCallback((unitId: number, clip: 'attack' | 'hit') => {
    setTrack((prev) => {
      if (prev.animById[unitId] !== clip) return prev
      return {
        ...prev,
        animById: { ...prev.animById, [unitId]: 'idle' },
      }
    })
  }, [])

  const shared = useMemo(() => {
    const shadowTex = createRadialGlowTexture(
      'rgba(10, 8, 6, 1)',
      'rgba(10, 8, 6, 0.72)',
      'rgba(10, 8, 6, 0.2)',
    )
    const shadowGeo = new THREE.PlaneGeometry(0.72, 0.72)
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    })
    const ringGeo = new THREE.RingGeometry(0.32, 0.41, 28)
    return { shadowTex, shadowGeo, shadowMat, ringGeo }
  }, [])

  useEffect(() => {
    return () => {
      shared.shadowTex.dispose()
      shared.shadowGeo.dispose()
      shared.shadowMat.dispose()
      shared.ringGeo.dispose()
    }
  }, [shared])

  const aliveUnits = units.filter((u) => u.hp > 0)
  const renderList = [
    ...track.fallenUnits.map((unit) => ({ unit, dead: true })),
    ...aliveUnits.map((unit) => ({ unit, dead: false })),
  ]

  return (
    <group name="unit-layer-3d">
      {renderList.map(({ unit, dead }) => {
        const { x, z } = tileToWorldXZ(unit.col, unit.row, map)
        const terrain = getTileAt(map, unit.col, unit.row) ?? 'plains'
        const elevation = getSurfaceY(terrain)
        const defaultFacing: FacingDeg = unit.faction === 'player' ? 90 : 270
        const facing = track.facingById[unit.id] ?? defaultFacing
        const animState: UnitAnimState = dead ? 'dead' : (track.animById[unit.id] ?? 'idle')
        const team = unit.faction === 'player' ? 'blue' : 'red'

        return (
          <UnitView3D
            key={`${map.id}-${unit.id}`}
            unitId={unit.id}
            unitType={unit.typeId}
            team={team}
            gridPos={{ x: unit.col, y: unit.row, elevation }}
            worldX={x}
            worldZ={z}
            facing={facing}
            animState={animState}
            selected={!dead && unit.id === selectedUnitId}
            acted={unit.acted}
            shadowGeo={shared.shadowGeo}
            shadowMat={shared.shadowMat}
            ringGeo={shared.ringGeo}
            onRegisterHeadAnchor={setUnitHeadAnchor}
            onAnimClipDone={onAnimClipDone}
          />
        )
      })}
    </group>
  )
}
