// src/projects/tactics-strategy/index.tsx

import { useEffect, useState } from 'react'
import { Overlays } from './components/Overlays.tsx'
import { tacticsEngine } from './game/engine.ts'
import { useTacticsLoop, useTacticsSnapshot } from './hooks/useTactics.ts'
import { DioramaBase } from './render/DioramaBase.tsx'
import { DioramaHud } from './render/DioramaHud.tsx'
import { DioramaLights } from './render/DioramaLights.tsx'
import { DioramaScene } from './render/DioramaScene.tsx'
import { EnvironmentalProps } from './render/EnvironmentalProps.tsx'
import { FloatingPopups } from './render/FloatingPopups.tsx'
import { SelectionGlow } from './render/SelectionGlow.tsx'
import { TerrainBoard } from './render/TerrainBoard.tsx'
import { TileOverlays } from './render/TileOverlays.tsx'
import { UnitHpOverlayLayer, UnitHpProjector } from './render/UnitHpOverlay.tsx'
import { UnitLayer3D } from './render/UnitLayer3D.tsx'
import './styles.css'
import './styles-mobile.css'
import './render/dioramaHud.css'
import './render/unitBars.css'

export default function TacticsStrategyApp() {
  const snap = useTacticsSnapshot()
  const { cooldownMs } = useTacticsLoop(snap.phase)
  const [glowEnabled, setGlowEnabled] = useState(true)

  useEffect(() => {
    return () => {
      tacticsEngine.pause()
    }
  }, [])

  return (
    <section className="proj-tactics-strategy" aria-label="Tactics Strategy game">
      <main className="ts-stage">
        <DioramaScene>
          <DioramaLights glowEnabled={glowEnabled} />
          <DioramaBase />
          <TerrainBoard />
          <EnvironmentalProps />
          <TileOverlays />
          <SelectionGlow glowEnabled={glowEnabled} />
          <UnitLayer3D />
          <UnitHpProjector />
          <FloatingPopups />
        </DioramaScene>
        <UnitHpOverlayLayer />
      </main>
      <DioramaHud />
      <Overlays
        snap={snap}
        cooldownMs={cooldownMs}
        glowEnabled={glowEnabled}
        onToggleGlow={() => setGlowEnabled((v) => !v)}
      />
    </section>
  )
}
