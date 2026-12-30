// src/projects/tower-defense/components/Overlays.tsx

import { ensureTdAudio } from '../game/audio.ts'
import { RESTART_COOLDOWN_MS } from '../game/constants.ts'
import { tdEngine } from '../game/engine.ts'
import { MAP_LIST } from '../game/maps.ts'
import type { TdSnapshot } from '../game/types.ts'
import { PauseOverlay } from './PauseOverlay.tsx'

interface OverlaysProps {
  snap: TdSnapshot
  cooldownMs: number
}

export function Overlays({ snap, cooldownMs }: OverlaysProps) {
  const { phase, mapId, wave, score, lives, bestScore, bestWave } = snap
  const cooling = cooldownMs > 0
  const cooldownPct = ((RESTART_COOLDOWN_MS - cooldownMs) / RESTART_COOLDOWN_MS) * 100

  if (phase === 'title') {
    return (
      <div className="td-overlay td-overlay-title" onClick={() => ensureTdAudio()}>
        <div className="td-card td-card-title-screen" onClick={(e) => e.stopPropagation()}>
          <h1 className="td-title">Tower Defense</h1>
          <p className="td-subtitle">Build · Upgrade · Defend</p>

          <div className="td-picker" role="group" aria-label="Select map">
            {MAP_LIST.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`td-choice-btn${m.id === mapId ? ' active' : ''}`}
                onClick={() => tdEngine.selectMap(m.id)}
              >
                {m.name}
              </button>
            ))}
          </div>

          <div className="td-best-summary">
            <span>Best Wave: <strong>{bestWave > 0 ? bestWave : '—'}</strong></span>
            <span>Best Score: <strong>{bestScore > 0 ? bestScore : '—'}</strong></span>
          </div>

          <button
            type="button"
            className="td-btn td-btn-start"
            onClick={() => {
              ensureTdAudio()
              tdEngine.start()
            }}
          >
            ▶ Start Defense
          </button>

          <p className="td-hint">1–4 Build · U Upgrade · S Sell · Q/E Rotate · P Pause · R Restart</p>
        </div>
      </div>
    )
  }

  if (phase === 'paused') {
    return <PauseOverlay snap={snap} />
  }

  if (phase === 'victory' || phase === 'gameover') {
    const isVictory = phase === 'victory'
    return (
      <div className="td-overlay td-overlay-end">
        <div className="td-card" onClick={(e) => e.stopPropagation()}>
          <h2 className={`td-card-title ${isVictory ? 'is-win' : 'is-loss'}`}>
            {isVictory ? '🏆 Victory!' : 'Game Over'}
          </h2>

          <div className="td-stats-grid">
            <div className="td-stat-box">
              <span className="td-stat-label">{isVictory ? 'Final Score' : 'Wave Reached'}</span>
              <span className="td-stat-val">{isVictory ? score : wave}</span>
            </div>
            <div className="td-stat-box">
              <span className="td-stat-label">{isVictory ? 'Lives Left' : 'Final Score'}</span>
              <span className="td-stat-val">{isVictory ? lives : score}</span>
            </div>
            <div className="td-stat-box">
              <span className="td-stat-label">Best Score</span>
              <span className="td-stat-val is-best">{bestScore}</span>
            </div>
            <div className="td-stat-box">
              <span className="td-stat-label">Best Wave</span>
              <span className="td-stat-val is-best">{bestWave}</span>
            </div>
          </div>

          {cooling && (
            <div className="td-cooldown-bar">
              <div className="td-cooldown-fill" style={{ width: `${cooldownPct}%` }} />
            </div>
          )}

          <div className="td-actions">
            {isVictory && (
              <button
                type="button"
                className="td-btn td-btn-primary"
                disabled={cooling}
                onClick={() => {
                  ensureTdAudio()
                  tdEngine.continueEndless()
                }}
              >
                {cooling ? 'Get Ready…' : '∞ Continue Endless'}
              </button>
            )}

            <button
              type="button"
              className={`td-btn ${isVictory ? 'td-btn-secondary' : 'td-btn-primary'}`}
              disabled={cooling}
              onClick={() => {
                ensureTdAudio()
                tdEngine.restart()
              }}
            >
              {cooling ? 'Get Ready…' : isVictory ? '↻ Play Again' : '↻ Try Again'}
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

          {!cooling && (
            <p className="td-hint">Press Space to play again</p>
          )}
        </div>
      </div>
    )
  }

  return null
}
