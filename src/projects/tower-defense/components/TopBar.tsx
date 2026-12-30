// src/projects/tower-defense/components/TopBar.tsx

import type { PointerEvent } from 'react'
import { ensureTdAudio } from '../game/audio.ts'
import { TOTAL_CAMPAIGN_WAVES } from '../game/constants.ts'
import { tdEngine } from '../game/engine.ts'
import type { TdSnapshot } from '../game/types.ts'
import { requestTdCameraRotate } from '../render/tdCameraControl.ts'

interface TopBarProps {
  snap: TdSnapshot
}

export function TopBar({ snap }: TopBarProps) {
  const { phase, gold, lives, wave, isEndless, score, gameSpeed, muted } = snap
  const inRound = phase === 'playing' || phase === 'paused'
  const waveLabel = isEndless
    ? `Endless · Wave ${wave}`
    : `Wave ${wave} / ${TOTAL_CAMPAIGN_WAVES}`

  const stop = (e: PointerEvent<HTMLButtonElement>) => e.stopPropagation()

  return (
    <header className="td-topbar">
      <div className="td-hud-stats">
        <span className="td-stat" aria-label={`Gold: ${gold}`}>🪙 {gold}</span>
        <span className="td-stat" aria-label={`Lives: ${lives}`}>❤️ {lives}</span>
        <span className="td-stat td-stat-wave" aria-label={waveLabel}>🌊 {waveLabel}</span>
        <span className="td-stat" aria-label={`Score: ${score}`}>⭐ {score}</span>
      </div>

      <div className="td-hud-actions">
        {inRound && (
          <>
            <button type="button" className="td-icon-btn" aria-label="Rotate camera left" title="Rotate Left (Q)" onPointerDown={stop} onClick={(e) => { e.stopPropagation(); requestTdCameraRotate(-1) }}>⟲</button>
            <button type="button" className="td-icon-btn" aria-label="Rotate camera right" title="Rotate Right (E)" onPointerDown={stop} onClick={(e) => { e.stopPropagation(); requestTdCameraRotate(1) }}>⟳</button>
            <button
              type="button"
              className={`td-icon-btn${gameSpeed === 2 ? ' active' : ''}`}
              aria-label={`Game speed ${gameSpeed}x`}
              title="Toggle 1x / 2x Speed"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                tdEngine.setSpeed(gameSpeed === 1 ? 2 : 1)
              }}
            >
              {gameSpeed}×
            </button>

            <button
              type="button"
              className="td-icon-btn"
              aria-label={phase === 'paused' ? 'Resume game' : 'Pause and Settings'}
              title={phase === 'paused' ? 'Resume (P)' : 'Pause & Settings (P)'}
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                tdEngine.togglePause()
              }}
            >
              {phase === 'paused' ? '▶' : '⏸'}
            </button>

            <button
              type="button"
              className="td-icon-btn"
              aria-label="Restart Map"
              title="Restart Map (R)"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                ensureTdAudio()
                tdEngine.restart()
              }}
            >
              ↻
            </button>
          </>
        )}

        <button
          type="button"
          className="td-icon-btn"
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Unmute' : 'Mute'}
          onPointerDown={stop}
          onClick={(e) => {
            e.stopPropagation()
            ensureTdAudio()
            tdEngine.toggleMute()
          }}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>
    </header>
  )
}