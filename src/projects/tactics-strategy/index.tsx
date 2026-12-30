// src/projects/tactics-strategy/index.tsx

import { useEffect, useState } from 'react'
import { Overlays } from './components/Overlays.tsx'
import { TopBar } from './components/TopBar.tsx'
import { UnitPanel } from './components/UnitPanel.tsx'
import { tacticsEngine } from './game/engine.ts'
import { useTacticsLoop, useTacticsSnapshot } from './hooks/useTactics.ts'
import { DioramaBase } from './render/DioramaBase.tsx'
import { DioramaLights } from './render/DioramaLights.tsx'
import { DioramaScene } from './render/DioramaScene.tsx'
import { EnvironmentalProps } from './render/EnvironmentalProps.tsx'
import { SelectionGlow } from './render/SelectionGlow.tsx'
import { TerrainBoard } from './render/TerrainBoard.tsx'
import './styles.css'
import './styles-mobile.css'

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
      <TopBar snap={snap} />
      <main className="ts-stage">
        <DioramaScene>
          <DioramaLights glowEnabled={glowEnabled} />
          <DioramaBase />
          <TerrainBoard />
          <EnvironmentalProps />
          <SelectionGlow glowEnabled={glowEnabled} />
        </DioramaScene>
      </main>
      <UnitPanel snap={snap} />
      <Overlays
        snap={snap}
        cooldownMs={cooldownMs}
        glowEnabled={glowEnabled}
        onToggleGlow={() => setGlowEnabled((v) => !v)}
      />
    </section>
  )
}
