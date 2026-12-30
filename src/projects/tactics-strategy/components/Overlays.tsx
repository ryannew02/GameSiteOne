// src/projects/tactics-strategy/components/Overlays.tsx

import { ensureTsAudio } from '../game/audio.ts'
import { RESTART_COOLDOWN_MS } from '../game/constants.ts'
import { tacticsEngine } from '../game/engine.ts'
import type { TsSnapshot } from '../game/types.ts'
import { PauseOverlay } from './PauseOverlay.tsx'
import { SettingsPickers } from './SettingsPickers.tsx'

interface OverlaysProps {
  snap: TsSnapshot
  cooldownMs: number
  glowEnabled?: boolean
  onToggleGlow?: () => void
}

export function Overlays({ snap, cooldownMs, glowEnabled = true, onToggleGlow }: OverlaysProps) {
  const {
    phase,
    mapId,
    difficulty,
    turn,
    units,
    playerUnitsLost,
    wins,
    bestTurnsByMap,
    turnBannerText,
  } = snap
  const bestForMap = bestTurnsByMap[mapId]
  const cooling = cooldownMs > 0
  const cooldownPct = ((RESTART_COOLDOWN_MS - cooldownMs) / RESTART_COOLDOWN_MS) * 100

  if (phase === 'title') {
    return (
      <div className="ts-overlay ts-overlay-title" onClick={() => ensureTsAudio()}>
        <div className="ts-card" onClick={(e) => e.stopPropagation()}>
          <h1 className="ts-title">Tactics Strategy</h1>
          <p className="ts-subtitle">Move · Outflank · Capture HQ</p>

          <SettingsPickers mapId={mapId} difficulty={difficulty} />

          <div className="ts-best-summary">
            <span>Wins: <strong>{wins}</strong></span>
            <span>Best Turns: <strong>{bestForMap !== undefined ? bestForMap : '—'}</strong></span>
          </div>

          <button
            type="button"
            className="ts-btn ts-btn-start"
            onClick={() => {
              ensureTsAudio()
              tacticsEngine.start()
            }}
          >
            ▶ Start Battle
          </button>

          <p className="ts-hint">Arrows/WASD · Q/E Rotate · Enter Act · Z Undo · T End Turn · P Pause</p>
        </div>
      </div>
    )
  }

  if (phase === 'paused') {
    return <PauseOverlay snap={snap} glowEnabled={glowEnabled} onToggleGlow={onToggleGlow} />
  }

  if (phase === 'victory' || phase === 'defeat') {
    const isVictory = phase === 'victory'
    const enemiesRemaining = units.filter((u) => u.faction === 'enemy' && u.hp > 0).length
    return (
      <div className="ts-overlay ts-overlay-end">
        <div className="ts-card" onClick={(e) => e.stopPropagation()}>
          <h2 className={`ts-card-title ${isVictory ? 'is-win' : 'is-loss'}`}>
            {isVictory ? '🏆 Victory!' : 'Defeat'}
          </h2>

          <div className="ts-stats-grid">
            <div className="ts-stat-box">
              <span className="ts-stat-label">{isVictory ? 'Turns Taken' : 'Turns Survived'}</span>
              <span className="ts-stat-val">{turn}</span>
            </div>
            <div className="ts-stat-box">
              <span className="ts-stat-label">{isVictory ? 'Best Turns' : 'Enemies Left'}</span>
              <span className={`ts-stat-val${isVictory ? ' is-best' : ''}`}>
                {isVictory ? (bestForMap ?? turn) : enemiesRemaining}
              </span>
            </div>
            <div className="ts-stat-box">
              <span className="ts-stat-label">{isVictory ? 'Units Lost' : 'Total Wins'}</span>
              <span className="ts-stat-val">{isVictory ? playerUnitsLost : wins}</span>
            </div>
            <div className="ts-stat-box">
              <span className="ts-stat-label">{isVictory ? 'Total Wins' : 'Best Map'}</span>
              <span className="ts-stat-val is-best">
                {isVictory ? wins : (bestForMap !== undefined ? `${bestForMap}T` : '—')}
              </span>
            </div>
          </div>

          {cooling && (
            <div className="ts-cooldown-bar">
              <div className="ts-cooldown-fill" style={{ width: `${cooldownPct}%` }} />
            </div>
          )}

          <div className="ts-actions">
            <button
              type="button"
              className="ts-btn ts-btn-primary"
              disabled={cooling}
              onClick={() => {
                ensureTsAudio()
                tacticsEngine.restart()
              }}
            >
              {cooling ? 'Get Ready…' : isVictory ? '↻ Play Again' : '↻ Try Again'}
            </button>
            <button
              type="button"
              className="ts-btn ts-btn-ghost"
              onClick={() => {
                ensureTsAudio()
                tacticsEngine.returnToTitle()
              }}
            >
              ⌂ Title Screen
            </button>
          </div>

          {!cooling && <p className="ts-hint">Press Space to play again</p>}
        </div>
      </div>
    )
  }

  return turnBannerText ? (
    <div
      className={`ts-turn-banner ${phase === 'enemyTurn' ? 'is-enemy' : 'is-player'}`}
      aria-live="polite"
    >
      {turnBannerText}
    </div>
  ) : null
}
