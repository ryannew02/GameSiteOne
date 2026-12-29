// src/projects/tower-defense/components/PauseOverlay.tsx

import { ensureTdAudio } from '../game/audio.ts'
import { tdEngine } from '../game/engine.ts'
import type { TdSnapshot } from '../game/types.ts'

interface PauseOverlayProps {
  snap: TdSnapshot
}

export function PauseOverlay({ snap }: PauseOverlayProps) {
  return (
    <div className="td-overlay td-overlay-pause" onClick={() => tdEngine.resume()}>
      <div className="td-card" onClick={(e) => e.stopPropagation()}>
        <h2 className="td-card-title">⏸ Paused</h2>
        <p className="td-map-badge">Map: {snap.map.name}</p>

        <div className="td-settings-row" role="group" aria-label="Game speed">
          <button
            type="button"
            className={`td-choice-btn${snap.gameSpeed === 1 ? ' active' : ''}`}
            onClick={() => tdEngine.setSpeed(1)}
          >
            1× Normal
          </button>
          <button
            type="button"
            className={`td-choice-btn${snap.gameSpeed === 2 ? ' active' : ''}`}
            onClick={() => tdEngine.setSpeed(2)}
          >
            2× Fast
          </button>
          <button
            type="button"
            className={`td-choice-btn${!snap.muted ? ' active' : ''}`}
            onClick={() => {
              ensureTdAudio()
              tdEngine.toggleMute()
            }}
          >
            {snap.muted ? '🔇 Muted' : '🔊 Sound'}
          </button>
        </div>

        <div className="td-actions">
          <button
            type="button"
            className="td-btn td-btn-primary"
            onClick={() => {
              ensureTdAudio()
              tdEngine.resume()
            }}
          >
            ▶ Resume
          </button>

          <button
            type="button"
            className="td-btn td-btn-secondary"
            onClick={() => {
              ensureTdAudio()
              tdEngine.restart()
            }}
          >
            ↻ Restart Map
          </button>

          <button
            type="button"
            className="td-btn td-btn-ghost"
            onClick={() => {
              ensureTdAudio()
              tdEngine.returnToTitle()
            }}
          >
            ⌂ Title Screen
          </button>
        </div>

        <p className="td-hint">Tap outside or press P to resume · R to restart</p>
      </div>
    </div>
  )
}
