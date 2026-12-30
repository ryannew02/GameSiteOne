// src/projects/tactics-strategy/render/UnitBillboards.tsx
// Manages shared geometries/textures and renders animated 2.5D unit billboards.

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { getTileAt } from '../game/maps.ts'
import { getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { createRadialGlowTexture } from './glowTextures.ts'
import { createUnitTextureSet, spriteKey } from './spriteArt.ts'
import { UnitSpriteItem } from './UnitSpriteItem.tsx'
import { useDioramaState } from './useDioramaState.ts'

export function UnitBillboards() {
  const { map, units, selectedUnitId } = useDioramaState()

  const res = useMemo(() => {
    const texSet = createUnitTextureSet(map.id)
    const spriteGeo = new THREE.PlaneGeometry(1.18, 1.18)
    const shadowTex = createRadialGlowTexture(
      'rgba(10, 8, 6, 1)',
      'rgba(10, 8, 6, 0.72)',
      'rgba(10, 8, 6, 0.22)',
    )
    const shadowGeo = new THREE.PlaneGeometry(0.74, 0.6)
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
    const ringGeo = new THREE.RingGeometry(0.28, 0.37, 24)
    const hpBgGeo = new THREE.PlaneGeometry(0.62, 0.1)
    const hpBgMat = new THREE.MeshBasicMaterial({ color: '#0f172a', depthWrite: false })
    return { texSet, spriteGeo, shadowTex, shadowGeo, shadowMat, ringGeo, hpBgGeo, hpBgMat }
  }, [map.id])

  useEffect(() => {
    return () => {
      res.texSet.dispose()
      res.spriteGeo.dispose()
      res.shadowTex.dispose()
      res.shadowGeo.dispose()
      res.shadowMat.dispose()
      res.ringGeo.dispose()
      res.hpBgGeo.dispose()
      res.hpBgMat.dispose()
    }
  }, [res])

  return (
    <group name="unit-billboards">
      {units
        .filter((u) => u.hp > 0)
        .map((unit) => {
          const { x, z } = tileToWorldXZ(unit.col, unit.row, map)
          const terrain = getTileAt(map, unit.col, unit.row) ?? 'plains'
          const y = getSurfaceY(terrain)
          const tex = res.texSet.textures[spriteKey(unit.typeId, unit.faction)]
          if (!tex) return null
          return (
            <UnitSpriteItem
              key={`${map.id}-${unit.id}`}
              unit={unit}
              targetX={x}
              targetY={y}
              targetZ={z}
              texture={tex}
              selected={unit.id === selectedUnitId}
              spriteGeo={res.spriteGeo}
              shadowGeo={res.shadowGeo}
              shadowMat={res.shadowMat}
              ringGeo={res.ringGeo}
              hpBgGeo={res.hpBgGeo}
              hpBgMat={res.hpBgMat}
              ringColor={unit.faction === 'player' ? '#3b6ea5' : '#b8433e'}
            />
          )
        })}
    </group>
  )
}
