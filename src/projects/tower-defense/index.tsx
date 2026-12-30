// src/projects/tower-defense/index.tsx

import { useEffect } from 'react'
import { BuildBar } from './components/BuildBar.tsx'
import { GameCanvas } from './components/GameCanvas.tsx'
import { Overlays } from './components/Overlays.tsx'
import { TopBar } from './components/TopBar.tsx'
import { tdEngine } from './game/engine.ts'
import { useTdLoop, useTdSnapshot } from './hooks/useTowerDefense.ts'
import './styles.css'
import './styles-mobile.css'

export default function TowerDefenseApp() {
  const snap = useTdSnapshot()
  const { cooldownMs } = useTdLoop(snap.phase)

  useEffect(() => {
    return () => {
      tdEngine.pause()
    }
  }, [])

  return (
    <section className="proj-tower-defense" aria-label="Tower Defense game">
      <TopBar snap={snap} />
      <main className="td-stage">
        <GameCanvas />
      </main>
      <BuildBar snap={snap} />
      <Overlays snap={snap} cooldownMs={cooldownMs} />
    </section>
  )
}
