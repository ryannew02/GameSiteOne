// src/projects/tactics-strategy/index.tsx

import { useEffect } from 'react'
import { BoardCanvas } from './components/BoardCanvas.tsx'
import { Overlays } from './components/Overlays.tsx'
import { TopBar } from './components/TopBar.tsx'
import { UnitPanel } from './components/UnitPanel.tsx'
import { tacticsEngine } from './game/engine.ts'
import { useTacticsLoop, useTacticsSnapshot } from './hooks/useTactics.ts'
import './styles.css'
import './styles-mobile.css'

export default function TacticsStrategyApp() {
  const snap = useTacticsSnapshot()
  const { cooldownMs } = useTacticsLoop(snap.phase)

  useEffect(() => {
    return () => {
      tacticsEngine.pause()
    }
  }, [])

  return (
    <section className="proj-tactics-strategy" aria-label="Tactics Strategy game">
      <TopBar snap={snap} />
      <main className="ts-stage">
        <BoardCanvas />
      </main>
      <UnitPanel snap={snap} />
      <Overlays snap={snap} cooldownMs={cooldownMs} />
    </section>
  )
}
