import React from 'react'
import { C } from '../game/constants.js'
import { PHASES } from '../game/reducer.js'

export default function HUD({
  phase,
  score,
  streak,
  showPerfect,
  isMuted,
  onTogglePause,
  onToggleMute,
}) {
  const stopPointer = (e) => e.stopPropagation()
  const isPlaying = phase === PHASES.PLAYING
  const isPaused = phase === PHASES.PAUSED

  return (
    <div className="game-ui">
      {(isPlaying || isPaused) && (
        <button
          className="pause-btn"
          onPointerDown={stopPointer}
          onClick={(e) => {
            e.stopPropagation()
            onTogglePause()
          }}
          aria-label={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? '▶' : '⏸'}
        </button>
      )}

      <button
        className="mute-btn"
        onPointerDown={stopPointer}
        onClick={(e) => {
          e.stopPropagation()
          onToggleMute()
        }}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? '🔇' : '🔊'}
      </button>

      {isPlaying && <div className="score-display">{score}</div>}

      {isPlaying && streak >= 2 && (
        <div className="combo-text">{streak}× COMBO!</div>
      )}

      {isPlaying && showPerfect && (
        <div className="perfect-text">PERFECT! +{C.PERFECT_SCORE}</div>
      )}

      {isPlaying && (
        <div className="instructions">Tap or press Space to place block</div>
      )}
    </div>
  )
}
