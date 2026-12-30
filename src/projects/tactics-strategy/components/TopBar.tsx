// src/projects/tactics-strategy/components/TopBar.tsx

import type { PointerEvent } from 'react'
import { ensureTsAudio } from '../game/audio.ts'
import { tacticsEngine } from '../game/engine.ts'
import type { TsSnapshot } from '../game/types.ts'

interface TopBarProps {
  snap: TsSnapshot
}

export function TopBar({ snap }: TopBarProps) {
  const { phase, turn, units, muted } = snap
  const inBattle = phase === 'playerTurn' || phase === 'enemyTurn' || phase === 'paused'
  const playerCount = units.filter((u) => u.faction === 'player' && u.hp > 0).length
  const enemyCount = units.filter((u) => u.faction === 'enemy' && u.hp > 0).length
  const phaseLabel =
    phase === 'playerTurn'
      ? 'Your Turn'
      : phase === 'enemyTurn'
        ? 'Enemy Turn'
        : phase === 'paused'
          ? 'Paused'
          : 'Ready'
  const phaseClass =
    phase === 'enemyTurn' ? 'is-enemy' : phase === 'playerTurn' ? 'is-player' : 'is-neutral'

  const stop = (e: PointerEvent<HTMLButtonElement>) => e.stopPropagation()

  return (
    <header className="ts-topbar">
      <div className="ts-hud-stats">
        <span className="ts-stat" aria-label={`Turn ${turn}`}>Turn {turn}</span>
        <span className={`ts-stat ts-phase-badge ${phaseClass}`} aria-label={phaseLabel}>
          {phaseLabel}
        </span>
        <span className="ts-stat" aria-label={`Units remaining: You ${playerCount}, AI ${enemyCount}`}>
          You {playerCount} · AI {enemyCount}
        </span>
      </div>

      <div className="ts-hud-actions">
        {inBattle && (
          <>
            <button
              type="button"
              className="ts-icon-btn"
              aria-label={phase === 'paused' ? 'Resume battle' : 'Pause and Settings'}
              title={phase === 'paused' ? 'Resume (P)' : 'Pause & Settings (P)'}
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                tacticsEngine.togglePause()
              }}
            >
              {phase === 'paused' ? '▶' : '⏸'}
            </button>

            <button
              type="button"
              className="ts-icon-btn"
              aria-label="Restart Battle"
              title="Restart Battle (R)"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                ensureTsAudio()
                tacticsEngine.restart()
              }}
            >
              ↻
            </button>
          </>
        )}

        <button
          type="button"
          className="ts-icon-btn"
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Unmute' : 'Mute'}
          onPointerDown={stop}
          onClick={(e) => {
            e.stopPropagation()
            ensureTsAudio()
            tacticsEngine.toggleMute()
          }}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>
    </header>
  )
}
