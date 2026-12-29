import React from 'react'
import { C } from '../game/constants.js'
import { PHASES } from '../game/reducer.js'
import { THEME_LIST } from '../game/themes.js'

export default function GameOverlays({
  webglLost,
  phase,
  score,
  bestScore,
  maxCombo,
  blocksBuilt,
  themeId,
  cooldownMs,
  onStart,
  onResume,
  onRestart,
  onSelectTheme,
  onInitAudio,
}) {
  const cooldownProgress =
    ((C.RESTART_COOLDOWN_MS - cooldownMs) / C.RESTART_COOLDOWN_MS) * 100

  return (
    <>
      {webglLost && (
        <div className="error-overlay">
          <div className="error-card">
            <h2>⚠ Graphics Error</h2>
            <p>Your device's GPU ran out of memory. Please refresh the page.</p>
            <button className="play-btn" onClick={() => window.location.reload()}>
              ↻ Refresh
            </button>
          </div>
        </div>
      )}

      {phase === PHASES.TITLE && (
        <div className="title-overlay" onClick={onInitAudio}>
          <div className="title-content">
            <h1 className="title-text">Tower Builder</h1>
            <p className="title-subtitle">Stack · Perfect · Combo</p>

            <div className="theme-picker" role="group" aria-label="Visual Theme">
              {THEME_LIST.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  className={`theme-pill${theme.id === themeId ? ' active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectTheme(theme.id)
                  }}
                >
                  {theme.label}
                </button>
              ))}
            </div>

            <button
              className="play-btn"
              onClick={(e) => {
                e.stopPropagation()
                onStart()
              }}
            >
              ▶ PLAY
            </button>
          </div>
        </div>
      )}

      {phase === PHASES.PAUSED && (
        <div className="pause-overlay" onClick={onResume}>
          <div className="pause-content">
            <h2>⏸ Paused</h2>
            <p className="pause-hint">Tap anywhere or press P to resume</p>
          </div>
        </div>
      )}

      {phase === PHASES.GAME_OVER && (
        <div
          className="game-over-overlay"
          onClick={() => {
            if (cooldownMs <= 0) onRestart()
          }}
        >
          <div className="game-over-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="game-over-title">Game Over!</h2>

            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Final Score</span>
                <span className="stat-value">{score}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Best Score</span>
                <span className="stat-value best">{bestScore}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Max Combo</span>
                <span className="stat-value combo">
                  {maxCombo > 0 ? `${maxCombo}×` : '—'}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Blocks Built</span>
                <span className="stat-value">{blocksBuilt}</span>
              </div>
            </div>

            {cooldownMs > 0 && (
              <div className="cooldown-bar">
                <div className="cooldown-fill" style={{ width: `${cooldownProgress}%` }} />
              </div>
            )}

            <button
              className="restart-btn"
              onClick={onRestart}
              disabled={cooldownMs > 0}
            >
              {cooldownMs > 0 ? 'Get Ready…' : 'Play Again'}
            </button>

            {cooldownMs <= 0 && (
              <p className="tap-hint">Tap outside or press Space to restart</p>
            )}
          </div>
        </div>
      )}
    </>
  )
}
