// src/projects/tactics-strategy/render/UnitBillboards.tsx
// Manages shared geometries/textures and renders animated 2.5D unit billboards (plus fallen corpses).

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { getTileAt } from '../game/maps.ts'
import type { UnitInstance } from '../game/types.ts'
import { AnimatedUnitSpriteItem } from './AnimatedUnitSpriteItem.tsx'
import { getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { createRadialGlowTexture } from './glowTextures.ts'
import { createUnitTextureSet, spriteKey } from './spriteArt.ts'
import { getUnitSpriteSheetDef } from './spriteSheetDefs.ts'
import { UnitSpriteItem } from './UnitSpriteItem.tsx'
import { useDioramaState } from './useDioramaState.ts'

export function UnitBillboards() {
  const { snap, map, units, selectedUnitId } = useDioramaState()
  const [fallenUnits, setFallenUnits] = useState<UnitInstance[]>([])
  const prevRef = useRef<{ mapId: string; maxId: number; alive: UnitInstance[] }>({
    mapId: map.id,
    maxId: 0,
    alive: [],
  })

  useEffect(() => {
    const alive = units.filter((u) => u.hp > 0)
    const maxId = alive.reduce((m, u) => Math.max(m, u.id), 0)
    const prev = prevRef.current
    const resetAll = snap.phase === 'title' || map.id !== prev.mapId || maxId > prev.maxId

    if (resetAll && prev.alive.length > 0) {
      prevRef.current = { mapId: map.id, maxId, alive }
      setFallenUnits((cur) => (cur.length === 0 ? cur : []))
      return
    }

    const aliveIds = new Set(alive.map((u) => u.id))
    const newlyFallen = prev.alive.filter(
      (u) => !aliveIds.has(u.id) && Boolean(getUnitSpriteSheetDef(map.id, u.typeId, u.faction)?.death),
    )
    prevRef.current = { mapId: map.id, maxId, alive }
    if (newlyFallen.length > 0 || alive.length > prev.alive.length) {
      setFallenUnits((cur) => {
        const kept = cur.filter((u) => !aliveIds.has(u.id) && !newlyFallen.some((n) => n.id === u.id))
        return [...kept, ...newlyFallen.map((u) => ({ ...u, hp: 0 }))]
      })
    }
  }, [map.id, snap.phase, units])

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

  const renderList: Array<{ unit: UnitInstance; dead: boolean }> = [
    ...fallenUnits.map((unit) => ({ unit, dead: true })),
    ...units.filter((u) => u.hp > 0).map((unit) => ({ unit, dead: false })),
  ]

  return (
    <group name="unit-billboards">
      {renderList.map(({ unit, dead }) => {
        const { x, z } = tileToWorldXZ(unit.col, unit.row, map)
        const terrain = getTileAt(map, unit.col, unit.row) ?? 'plains'
        const y = getSurfaceY(terrain)
        const ringColor = unit.faction === 'player' ? '#3b6ea5' : '#b8433e'
        const sheetDef = getUnitSpriteSheetDef(map.id, unit.typeId, unit.faction)
        if (sheetDef) {
          return (
            <AnimatedUnitSpriteItem
              key={`${map.id}-${unit.id}`}
              unit={unit}
              targetX={x}
              targetY={y}
              targetZ={z}
              sheetDef={sheetDef}
              selected={!dead && unit.id === selectedUnitId}
              dead={dead}
              shadowGeo={res.shadowGeo}
              shadowMat={res.shadowMat}
              ringGeo={res.ringGeo}
              hpBgGeo={res.hpBgGeo}
              hpBgMat={res.hpBgMat}
              ringColor={ringColor}
            />
          )
        }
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
            ringColor={ringColor}
          />
        )
      })}
    </group>
  )
}
