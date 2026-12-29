import { FeatureSlots } from '../features/FeatureSlots.tsx'
import { ensureAudio } from '../game/audio.ts'
import { C } from '../game/constants.ts'
import { gameEngine } from '../game/engine.ts'
import { MODE_LIST, getGameMode } from '../game/modes.ts'
import { THEME_LIST } from '../game/themes.ts'
import { useGameSnapshot } from '../hooks/useGameStore.ts'

interface GameOverlaysProps {
  cooldownMs: number
}

export default function GameOverlays({ cooldownMs }: GameOverlaysProps) {
  const { webglLost, phase, score, bestScore, maxCombo, blocksBuilt, themeId, modeId } =
    useGameSnapshot()

  const activeMode = getGameMode(modeId)
  const cooldownProgress = ((C.RESTART_COOLDOWN_MS - cooldownMs) / C.RESTART_COOLDOWN_MS) * 100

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

      {phase === 'title' && (
        <div className="title-overlay" onClick={() => ensureAudio()}>
          <div className="title-content">
            <h1 className="title-text">Tower Builder</h1>
            <p className="title-subtitle">Stack · Perfect · Combo</p>

            <div className="picker-stack">
              <div className="pill-picker" role="group" aria-label="Game Mode">
                {MODE_LIST.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    className={`pill-btn${mode.id === modeId ? ' active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      gameEngine.setMode(mode.id)
                    }}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="pill-picker" role="group" aria-label="Visual Theme">
                {THEME_LIST.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    className={`pill-btn${theme.id === themeId ? ' active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      gameEngine.setTheme(theme.id)
                    }}
                  >
                    {theme.label}
                  </button>
                ))}
              </div>

              <p className="mode-desc">{activeMode.description}</p>
            </div>

            <FeatureSlots slot="TitleSlot" />

            <button
              className="play-btn"
              onClick={(e) => {
                e.stopPropagation()
                ensureAudio()
                gameEngine.start()
              }}
            >
              ▶ PLAY
            </button>
          </div>
        </div>
      )}

      {phase === 'paused' && (
        <div className="pause-overlay" onClick={() => gameEngine.resume()}>
          <div className="pause-content">
            <h2>⏸ Paused</h2>
            <p className="pause-hint">Tap anywhere or press P to resume</p>
          </div>
        </div>
      )}

      {phase === 'gameover' && (
        <div
          className="game-over-overlay"
          onClick={() => {
            if (cooldownMs <= 0) gameEngine.restart()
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

            <FeatureSlots slot="GameOverSlot" />

            {cooldownMs > 0 && (
              <div className="cooldown-bar">
                <div className="cooldown-fill" style={{ width: `${cooldownProgress}%` }} />
              </div>
            )}

            <button
              className="restart-btn"
              onClick={() => {
                ensureAudio()
                gameEngine.restart()
              }}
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
