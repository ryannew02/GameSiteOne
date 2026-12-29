import type React from 'react'
import { FeatureSlots } from '../features/FeatureSlots.tsx'
import { ensureAudio } from '../game/audio.ts'
import { C } from '../game/constants.ts'
import { gameEngine } from '../game/engine.ts'
import { getGameMode } from '../game/modes.ts'
import { useGameSnapshot } from '../hooks/useGameStore.ts'

interface HUDProps {
  showPerfect: boolean
}

export default function HUD({ showPerfect }: HUDProps) {
  const { phase, score, streak, muted, modeId } = useGameSnapshot()
  const mode = getGameMode(modeId)
  const isPlaying = phase === 'playing'
  const isPaused = phase === 'paused'

  const stopPointer = (e: React.PointerEvent) => e.stopPropagation()

  return (
    <div className="game-ui">
      {(isPlaying || isPaused) && (
        <>
          <button
            className="pause-btn"
            onPointerDown={stopPointer}
            onClick={(e) => {
              e.stopPropagation()
              gameEngine.togglePause()
            }}
            aria-label={isPaused ? 'Resume' : 'Pause and Settings'}
          >
            {isPaused ? '▶' : '⏸'}
          </button>

          <button
            className="restart-icon-btn"
            onPointerDown={stopPointer}
            onClick={(e) => {
              e.stopPropagation()
              ensureAudio()
              gameEngine.restart()
            }}
            aria-label="Restart Round"
            title="Restart Round (R)"
          >
            ↻
          </button>
        </>
      )}

      <button
        className="mute-btn"
        onPointerDown={stopPointer}
        onClick={(e) => {
          e.stopPropagation()
          ensureAudio()
          gameEngine.toggleMute()
        }}
        aria-label={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? '🔇' : '🔊'}
      </button>

      {isPlaying && <div className="score-display">{score}</div>}
      {isPlaying && streak >= 2 && <div className="combo-text">{streak}× COMBO!</div>}
      {isPlaying && showPerfect && (
        <div className="perfect-text">
          PERFECT! +{(1 + C.PERFECT_SCORE) * mode.scoreMultiplier}
        </div>
      )}
      {isPlaying && <div className="instructions">Tap or press Space to place block</div>}

      <FeatureSlots slot="HudSlot" />
    </div>
  )
}
