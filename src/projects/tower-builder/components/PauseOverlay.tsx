import { ensureAudio } from '../game/audio.ts'
import { gameEngine } from '../game/engine.ts'
import { SettingsPickers } from './SettingsPickers.tsx'

interface PauseOverlayProps {
  modeId: string
  themeId: string
}

export function PauseOverlay({ modeId, themeId }: PauseOverlayProps) {
  return (
    <div className="pause-overlay" onClick={() => gameEngine.resume()}>
      <div className="pause-card" onClick={(e) => e.stopPropagation()}>
        <h2>⏸ Paused</h2>

        <SettingsPickers modeId={modeId} themeId={themeId} />

        <div className="overlay-actions">
          <button
            type="button"
            className="restart-btn"
            onClick={() => {
              ensureAudio()
              gameEngine.resume()
            }}
          >
            ▶ Resume
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              ensureAudio()
              gameEngine.restart()
            }}
          >
            ↻ Restart Round
          </button>

          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              ensureAudio()
              gameEngine.returnToTitle()
            }}
          >
            ⌂ Title Screen
          </button>
        </div>

        <p className="tap-hint">Tap outside or press P to resume · R to restart</p>
      </div>
    </div>
  )
}
