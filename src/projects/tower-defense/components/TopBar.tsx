// src/projects/tower-defense/components/TopBar.tsx
// HUD panel: Gold, Lives, Wave, Score + controls.

import { type FC, type CSSProperties } from 'react'
import { tdEngine } from '../game/engine.ts'
import type { TdSnapshot } from '../game/types.ts'

interface TopBarProps {
  snap: TdSnapshot
  onSubpathChange: (path: string) => void
}

const BTN: CSSProperties = {
  padding: '6px 14px',
  borderRadius: '999px',
  border: '1px solid var(--pf-border-strong)',
  background: 'var(--pf-surface)',
  color: 'var(--pf-ink)',
  fontSize: '0.82rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'background 0.15s',
}

const BTN_PRIMARY: CSSProperties = { ...BTN, background: 'var(--pf-accent)', color: '#fff', borderColor: 'var(--pf-accent)' }

const HUD_ITEM: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '0.85rem',
  fontWeight: 600,
  color: 'var(--pf-ink)',
}

const ICONS: Record<string, string> = {
  gold: '🪙', lives: '❤️', wave: '🌊', score: '⭐',
  speed: '⚡', pause: '⏸️', resume: '▶️', restart: '🔄', mute: '🔇', unmute: '🔊',
}

export const TopBar: FC<TopBarProps> = ({ snap, onSubpathChange }) => {
  const { phase, gold, lives, wave, score, gameSpeed, muted } = snap

  const handleSpeed = () => tdEngine.setSpeed(gameSpeed === 1 ? 2 : 1)
  const handlePause = () => tdEngine.togglePause()
  const handleRestart = () => { tdEngine.restart(); onSubpathChange('/games/tower-defense') }
  const handleMute = () => tdEngine.toggleMute()
  const handleNextWave = () => tdEngine.sendNextWave()

  return (
    <div className="proj-td-topbar">
      <div className="proj-td-topbar-hud">
        <span style={HUD_ITEM}>{ICONS.gold} {gold}</span>
        <span style={HUD_ITEM}>{ICONS.lives} {lives}</span>
        <span style={HUD_ITEM}>{ICONS.wave} {wave}</span>
        <span style={HUD_ITEM}>{ICONS.score} {score}</span>
      </div>

      {phase === 'playing' && !snap.waveActive && (
        <button style={BTN_PRIMARY} onClick={handleNextWave}>
          {snap.waveCountdown > 0
            ? `Send Wave (${Math.ceil(snap.waveCountdown)}s)`
            : 'Send Next Wave'}
        </button>
      )}

      <div className="proj-td-controls">
        <button style={BTN} onClick={handleSpeed} title="Speed">
          {ICONS.speed} {gameSpeed}x
        </button>
        {phase === 'paused' ? (
          <button style={BTN_PRIMARY} onClick={handlePause} title="Resume">
            {ICONS.resume} Resume
          </button>
        ) : phase === 'playing' ? (
          <button style={BTN} onClick={handlePause} title="Pause">
            {ICONS.pause} Pause
          </button>
        ) : null}
        <button style={BTN} onClick={handleMute} title="Mute">
          {muted ? ICONS.mute : ICONS.unmute}
        </button>
        <button style={BTN} onClick={handleRestart} title="Restart">
          {ICONS.restart} Restart
        </button>
      </div>
    </div>
  )
}