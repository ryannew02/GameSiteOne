// src/projects/tower-defense/components/Overlays.tsx
// Title screen, Pause overlay, Victory/Gameover screens.

import { type FC } from 'react'
import { tdEngine } from '../game/engine.ts'
import { MAP_LIST } from '../game/maps.ts'
import type { TdSnapshot, TdMapId } from '../game/types.ts'

interface OverlaysProps {
  snap: TdSnapshot
  onSubpathChange: (path: string) => void
}

export const Overlays: FC<OverlaysProps> = ({ snap, onSubpathChange }) => {
  const { phase, waveCountdown, wave, waveActive } = snap

  const handleStart = () => {
    tdEngine.start()
    onSubpathChange('/games/tower-defense')
  }

  const handleResume = () => {
    tdEngine.resume()
  }

  const handleRestart = () => {
    tdEngine.restart()
    onSubpathChange('/games/tower-defense')
  }

  const handleContinueEndless = () => {
    tdEngine.continueEndless()
    onSubpathChange('/games/tower-defense')
  }

  const handleExit = () => {
    onSubpathChange('/games')
  }

  const handleMapChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    tdEngine.selectMap(e.target.value as TdMapId)
  }

  // Title screen
  if (phase === 'title') {
    return (
      <div className="proj-td-overlay proj-td-overlay-fade">
        <div className="proj-td-overlay-card">
          <h1 className="proj-td-title">Tower Defense</h1>
          <p className="proj-td-subtitle">
            Build towers. Defend the path. Survive the waves.
          </p>

          <div className="proj-td-section">
            <label htmlFor="td-map-select" className="proj-td-label">Map</label>
            <select
              id="td-map-select"
              className="proj-td-select"
              value={snap.mapId}
              onChange={handleMapChange}
            >
              {MAP_LIST.map((m: { id: string; name: string }) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          <button className="proj-td-btn proj-td-btn-primary" onClick={handleStart}>
            Play
          </button>

          <div className="proj-td-tips">
            <p><strong>Quick start:</strong></p>
            <ul>
              <li>Select a tower type, then click the grid</li>
              <li>Click towers to select, upgrade, or sell</li>
              <li><kbd>1-4</kbd> tower types · <kbd>U</kbd> upgrade · <kbd>Space</kbd> wave</li>
            </ul>
          </div>

          <button className="proj-td-btn proj-td-btn-ghost" onClick={handleExit}>
            Back to Games
          </button>
        </div>
      </div>
    )
  }

  // Pause overlay
  if (phase === 'paused') {
    return (
      <div className="proj-td-overlay proj-td-overlay-fade">
        <div className="proj-td-overlay-card">
          <h2>Paused</h2>
          <button className="proj-td-btn proj-td-btn-primary" onClick={handleResume}>
            Resume
          </button>
          <button className="proj-td-btn proj-td-btn-ghost" onClick={handleRestart}>
            Restart
          </button>
          <button className="proj-td-btn proj-td-btn-ghost" onClick={handleExit}>
            Exit to Menu
          </button>
        </div>
      </div>
    )
  }

  // Wave countdown badge
  if (waveActive === false && (phase === 'playing' || phase === 'victory') && waveCountdown > 0) {
    return (
      <div className="proj-td-countdown-badge">
        Next wave in {Math.ceil(waveCountdown)}s
      </div>
    )
  }

  // Victory screen
  if (phase === 'victory') {
    return (
      <div className="proj-td-overlay proj-td-overlay-fade">
        <div className="proj-td-overlay-card">
          <h2>Victory!</h2>
          <p>Wave {wave} cleared.</p>
          <button className="proj-td-btn proj-td-btn-primary" onClick={handleContinueEndless}>
            Continue Endless
          </button>
          <button className="proj-td-btn proj-td-btn-ghost" onClick={handleRestart}>
            Restart
          </button>
          <button className="proj-td-btn proj-td-btn-ghost" onClick={handleExit}>
            Exit to Menu
          </button>
        </div>
      </div>
    )
  }

  // Gameover screen
  if (phase === 'gameover') {
    return (
      <div className="proj-td-overlay proj-td-overlay-fade">
        <div className="proj-td-overlay-card">
          <h2>Game Over</h2>
          <p>Survived to wave {wave}.</p>
          <button className="proj-td-btn proj-td-btn-primary" onClick={handleRestart}>
            Restart
          </button>
          <button className="proj-td-btn proj-td-btn-ghost" onClick={handleExit}>
            Exit to Menu
          </button>
        </div>
      </div>
    )
  }

  return null
}
