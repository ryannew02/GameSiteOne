import React from 'react'
import { C } from '../game/constants.js'

export default function HUD({
  started,
  over,
  paused,
  score,
  streak,
  showPerfect,
  isMuted,
  onTogglePause,
  onToggleMute,
}) {
  const stopPointer = (e) => e.stopPropagation()

  return (
    <div className="game-ui">
      {started && !over && (
        <button
          className="pause-btn"
          onPointerDown={stopPointer}
          onClick={(e) => {
            e.stopPropagation()
            onTogglePause()
          }}
          aria-label={paused ? 'Resume' : 'Pause'}
        >
          {paused ? '▶' : '⏸'}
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

      {started && !over && !paused && <div className="score-display">{score}</div>}

      {started && !over && !paused && streak >= 2 && (
        <div className="combo-text">{streak}× COMBO!</div>
      )}

      {showPerfect && !paused && !over && (
        <div className="perfect-text">PERFECT! +{C.PERFECT_SCORE}</div>
      )}

      {started && !over && !paused && (
        <div className="instructions">Tap or press Space to place block</div>
      )}
    </div>
  )
}
