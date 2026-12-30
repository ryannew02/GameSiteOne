// src/projects/tower-defense/index.tsx

import { useCallback, useEffect, useMemo, useState } from 'react'
import { BuildBar } from './components/BuildBar.tsx'
import { Overlays } from './components/Overlays.tsx'
import { TopBar } from './components/TopBar.tsx'
import { ensureTdAudio } from './game/audio.ts'
import { tdEngine } from './game/engine.ts'
import { getPathTileSet } from './game/maps.ts'
import { useTdLoop, useTdSnapshot } from './hooks/useTowerDefense.ts'
import { TdDioramaScene } from './render/TdDioramaScene.tsx'
import { TdEntityLayer } from './render/TdEntityLayer.tsx'
import { TdFloatingPopups } from './render/TdFloatingPopups.tsx'
import { TdFxLayer } from './render/TdFxLayer.tsx'
import { TdHpOverlayLayer, TdHpProjector } from './render/TdHpOverlay.tsx'
import { TdLights } from './render/TdLights.tsx'
import { TdProps } from './render/TdProps.tsx'
import { TdTerrainBoard } from './render/TdTerrainBoard.tsx'
import './styles.css'
import './styles-mobile.css'
import './render/tdDiorama.css'

export default function TowerDefenseApp() {
  const snap = useTdSnapshot()
  const { cooldownMs } = useTdLoop(snap.phase)
  const [hoverTile, setHoverTile] = useState<{ col: number; row: number } | null>(null)
  const pathSet = useMemo(() => getPathTileSet(snap.map), [snap.map])

  useEffect(() => {
    return () => {
      tdEngine.pause()
    }
  }, [])

  const handleClickTile = useCallback((col: number, row: number) => {
    const cur = tdEngine.getSnapshot()
    if (cur.phase !== 'playing') return
    ensureTdAudio()
    const existing = cur.towers.find((t) => t.col === col && t.row === row)
    if (existing) {
      tdEngine.selectTower(cur.selectedTowerId === existing.id ? null : existing.id)
      return
    }
    if (cur.selectedBuildType !== null) {
      tdEngine.placeTower(col, row)
      return
    }
    tdEngine.selectTower(null)
  }, [])

  return (
    <section className="proj-tower-defense" aria-label="Tower Defense game">
      <main className="td-stage">
        <TdDioramaScene map={snap.map}>
          <TdLights />
          <TdTerrainBoard
            map={snap.map}
            hoverTile={hoverTile}
            onHoverTile={setHoverTile}
            onClickTile={handleClickTile}
          />
          <TdProps map={snap.map} />
          <TdEntityLayer snap={snap} />
          <TdFxLayer snap={snap} pathSet={pathSet} hoverTile={hoverTile} />
          <TdFloatingPopups texts={snap.floatingTexts} map={snap.map} />
          <TdHpProjector />
        </TdDioramaScene>
        <TdHpOverlayLayer snap={snap} />
      </main>
      <TopBar snap={snap} />
      <BuildBar snap={snap} />
      <Overlays snap={snap} cooldownMs={cooldownMs} />
    </section>
  )
}
