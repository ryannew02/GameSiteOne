import { useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ENABLED_FEATURES } from './features/registry.ts'
import { ensureAudio } from './game/audio.ts'
import { C } from './game/constants.ts'
import { gameEngine } from './game/engine.ts'
import { useGameControls } from './hooks/useGameControls.ts'
import { useGameSnapshot } from './hooks/useGameStore.ts'
import ErrorBoundary from './components/ErrorBoundary.tsx'
import GameOverlays from './components/GameOverlays.tsx'
import HUD from './components/HUD.tsx'
import TowerScene from './components/TowerScene.tsx'
import './styles/base.css'
import './styles/hud.css'
import './styles/overlays.css'

gameEngine.registerFeatures(ENABLED_FEATURES)

export default function TowerBuilderApp() {
  const { phase, gameKey } = useGameSnapshot()
  const { showPerfect, shake, cooldownMs } = useGameControls(phase)
  const canvasCleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      canvasCleanupRef.current?.()
      gameEngine.pause()
    }
  }, [])

  const handleCanvasTap = () => {
    ensureAudio()
    if (phase === 'playing') gameEngine.drop()
  }

  return (
    <ErrorBoundary>
      <div className="tb-root">
        <div className="game-container">
          <GameOverlays cooldownMs={cooldownMs} />
          <HUD showPerfect={showPerfect} />

          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ position: C.CAMERA_POS, fov: C.CAMERA_FOV }}
            gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
            className="game-canvas"
            onPointerDown={handleCanvasTap}
            onCreated={({ gl }) => {
              canvasCleanupRef.current?.()
              const el = gl.domElement
              const onLost = (e: Event) => {
                e.preventDefault()
                gameEngine.setWebglLost(true)
              }
              const onRestored = () => window.location.reload()
              el.addEventListener('webglcontextlost', onLost)
              el.addEventListener('webglcontextrestored', onRestored)
              canvasCleanupRef.current = () => {
                el.removeEventListener('webglcontextlost', onLost)
                el.removeEventListener('webglcontextrestored', onRestored)
              }
            }}
          >
            <TowerScene key={gameKey} shake={shake} />
          </Canvas>
        </div>
      </div>
    </ErrorBoundary>
  )
}
