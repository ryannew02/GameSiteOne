// src/projects/tactics-strategy/render/DioramaHud.tsx
// Floating dark translucent HD-2D HUD: top turn-order portrait bar + compact bottom-left action bar.

import { useMemo, type PointerEvent } from 'react'
import { ensureTsAudio } from '../game/audio.ts'
import { tacticsEngine } from '../game/engine.ts'
import { getTileAt } from '../game/maps.ts'
import { TERRAIN } from '../game/terrain.ts'
import { UNITS } from '../game/units.ts'
import { requestCameraRotate } from './cameraControl.ts'
import { getUnitPortraitDataUrl } from './spriteArt.ts'
import { useDioramaState } from './useDioramaState.ts'

export function DioramaHud() {
  const { snap, map, units, selectedUnit, activeUnitId, cursor, attackableIds, healableIds, forecast } =
    useDioramaState()
  const { phase, turn, muted, moveUndo } = snap
  const inBattle = phase === 'playerTurn' || phase === 'enemyTurn' || phase === 'paused'

  const orderedUnits = useMemo(() => {
    const alive = units.filter((u) => u.hp > 0)
    const activeFaction = phase === 'enemyTurn' ? 'enemy' : 'player'
    return [...alive].sort((a, b) => {
      const aFac = a.faction === activeFaction ? 0 : 1
      const bFac = b.faction === activeFaction ? 0 : 1
      if (aFac !== bFac) return aFac - bFac
      if (a.acted !== b.acted) return a.acted ? 1 : -1
      return a.id - b.id
    })
  }, [units, phase])

  const cursorUnit =
    units.find((u) => u.hp > 0 && u.col === cursor.col && u.row === cursor.row) ?? null
  const shownUnit = selectedUnit ?? cursorUnit
  const shownDef = shownUnit ? UNITS[shownUnit.typeId] : null
  const tilePos = shownUnit ?? cursor
  const tileId = getTileAt(map, tilePos.col, tilePos.row)
  const terrainDef = tileId ? TERRAIN[tileId] : null

  const stop = (e: PointerEvent<HTMLButtonElement>) => e.stopPropagation()

  const onMoveBtn = () => {
    ensureTsAudio()
    if (selectedUnit) {
      tacticsEngine.setCursor(selectedUnit.col, selectedUnit.row)
      return
    }
    const nextReady = units.find((u) => u.faction === 'player' && u.hp > 0 && !u.acted)
    if (nextReady) tacticsEngine.selectTile(nextReady.col, nextReady.row)
  }

  const onAttackBtn = () => {
    if (attackableIds.length === 0) return
    ensureTsAudio()
    const targetId = snap.hoveredEnemyId ?? attackableIds[0]
    if (targetId === undefined) return
    if (snap.hoveredEnemyId !== null) {
      tacticsEngine.attackTarget(targetId)
    } else {
      const enemy = units.find((u) => u.id === targetId)
      if (enemy) tacticsEngine.setCursor(enemy.col, enemy.row)
    }
  }

  const onAbilityBtn = () => {
    if (!selectedUnit) return
    ensureTsAudio()
    const isHealer = selectedUnit.typeId === 'healer'
    if (isHealer && healableIds.length > 0) {
      tacticsEngine.healTarget(healableIds[0]!)
      return
    }
    tacticsEngine.waitSelectedUnit()
  }

  const phaseLabel =
    phase === 'playerTurn' ? 'Your Turn' : phase === 'enemyTurn' ? 'Enemy Turn' : phase === 'paused' ? 'Paused' : 'Ready'

  return (
    <>
      {/* Top translucent HD-2D turn-order bar */}
      <header className="ts-hd-topbar" aria-label="Turn order and controls">
        <div className="ts-hd-turn-meta">
          <span className="ts-hd-turn-pill">T{turn}</span>
          <span className={`ts-hd-phase ${phase === 'enemyTurn' ? 'is-enemy' : phase === 'playerTurn' ? 'is-player' : ''}`}>
            {phaseLabel}
          </span>
        </div>

        <div className="ts-hd-portraits" role="list" aria-label="Unit turn order">
          {orderedUnits.map((u) => {
            const hpPct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100))
            const isActive = u.id === activeUnitId
            const portrait = getUnitPortraitDataUrl(u.typeId, u.faction, map.id)
            const def = UNITS[u.typeId]
            return (
              <button
                key={u.id}
                type="button"
                role="listitem"
                className={`ts-hd-chip is-${u.faction}${isActive ? ' is-active' : ''}${u.acted ? ' is-acted' : ''}`}
                title={`${def.label} (${u.hp}/${u.maxHp} HP)`}
                aria-label={`${def.label}, ${u.faction}, ${u.hp} of ${u.maxHp} HP`}
                onPointerDown={stop}
                onClick={(e) => {
                  e.stopPropagation()
                  ensureTsAudio()
                  tacticsEngine.selectTile(u.col, u.row)
                }}
              >
                {portrait && <img src={portrait} alt="" className="ts-hd-portrait-img" />}
                <span className="ts-hd-chip-hp">
                  <span
                    className="ts-hd-chip-hp-fill"
                    style={{
                      width: `${hpPct}%`,
                      background: hpPct > 55 ? '#22c55e' : hpPct > 28 ? '#f59e0b' : '#ef4444',
                    }}
                  />
                </span>
              </button>
            )
          })}
        </div>

        <div className="ts-hd-controls">
          {inBattle && (
            <>
              <button type="button" className="ts-hd-icon-btn" aria-label="Rotate camera left" title="Rotate Left (Q)" onPointerDown={stop} onClick={(e) => { e.stopPropagation(); requestCameraRotate(-1) }}>⟲</button>
              <button type="button" className="ts-hd-icon-btn" aria-label="Rotate camera right" title="Rotate Right (E)" onPointerDown={stop} onClick={(e) => { e.stopPropagation(); requestCameraRotate(1) }}>⟳</button>
              <button
                type="button"
                className="ts-hd-icon-btn"
                aria-label={phase === 'paused' ? 'Resume battle' : 'Pause and Settings'}
                title={phase === 'paused' ? 'Resume (P)' : 'Pause & Settings (P)'}
                onPointerDown={stop}
                onClick={(e) => { e.stopPropagation(); tacticsEngine.togglePause() }}
              >
                {phase === 'paused' ? '▶' : '⏸'}
              </button>
              <button
                type="button"
                className="ts-hd-icon-btn"
                aria-label="Restart Battle"
                title="Restart Battle (R)"
                onPointerDown={stop}
                onClick={(e) => { e.stopPropagation(); ensureTsAudio(); tacticsEngine.restart() }}
              >
                ↻
              </button>
            </>
          )}
          <button
            type="button"
            className="ts-hd-icon-btn"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute' : 'Mute'}
            onPointerDown={stop}
            onClick={(e) => { e.stopPropagation(); ensureTsAudio(); tacticsEngine.toggleMute() }}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      {/* Compact floating bottom-left HD-2D action bar (kept clear of #floating-back-btn) */}
      {(phase === 'playerTurn' || phase === 'enemyTurn') && (
        <footer className="ts-hd-action-wrap" aria-label="Unit actions and terrain forecast">
          <div className="ts-hd-action-bar">
            {phase === 'playerTurn' ? (
              <>
                <button type="button" className="ts-hd-act-btn" onPointerDown={stop} onClick={(e) => { e.stopPropagation(); onMoveBtn() }} title="Select / Move unit">
                  <span aria-hidden="true">🧭</span> Move
                </button>
                <button type="button" className="ts-hd-act-btn is-attack" disabled={attackableIds.length === 0} onPointerDown={stop} onClick={(e) => { e.stopPropagation(); onAttackBtn() }} title="Target or strike enemy in range">
                  <span aria-hidden="true">⚔️</span> Attack
                </button>
                <button type="button" className="ts-hd-act-btn is-ability" disabled={!selectedUnit} onPointerDown={stop} onClick={(e) => { e.stopPropagation(); onAbilityBtn() }} title={selectedUnit?.typeId === 'healer' ? 'Heal adjacent ally' : 'Fortify / Wait'}>
                  <span aria-hidden="true">{selectedUnit?.typeId === 'healer' ? '✨' : '🛡️'}</span>
                  {selectedUnit?.typeId === 'healer' ? 'Heal' : 'Wait'}
                </button>
                <button type="button" className="ts-hd-act-btn" disabled={!moveUndo} onPointerDown={stop} onClick={(e) => { e.stopPropagation(); tacticsEngine.undoLastMove() }} title="Undo Move (Z)">
                  ↩
                </button>
                <button type="button" className="ts-hd-act-btn is-end" onPointerDown={stop} onClick={(e) => { e.stopPropagation(); ensureTsAudio(); tacticsEngine.endPlayerTurn() }} title="End Turn (T)">
                  End →
                </button>
              </>
            ) : (
              <button type="button" className="ts-hd-act-btn is-end" onPointerDown={stop} onClick={(e) => { e.stopPropagation(); ensureTsAudio(); tacticsEngine.skipEnemyTurn() }}>
                Skip AI ⏭
              </button>
            )}
          </div>

          <div className="ts-hd-status-pill">
            {shownUnit && shownDef && (
              <span className="ts-hd-unit-tag">
                <strong>{shownDef.label}</strong> {shownUnit.hp}/{shownUnit.maxHp}
              </span>
            )}
            {terrainDef && (
              <span className="ts-hd-terrain-tag">
                {terrainDef.label} +{terrainDef.defenseBonus}
              </span>
            )}
            {forecast && (
              <span className="ts-hd-forecast-tag">
                -{forecast.damage}{!forecast.defenderSurvives ? ' KO!' : forecast.willCounter ? ` / ↩${forecast.counterDamage}` : ''}
              </span>
            )}
          </div>
        </footer>
      )}
    </>
  )
}
