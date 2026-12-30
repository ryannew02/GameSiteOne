// src/projects/tactics-strategy/components/UnitPanel.tsx

import type { PointerEvent } from 'react'
import { ensureTsAudio } from '../game/audio.ts'
import { tacticsEngine } from '../game/engine.ts'
import { getTileAt } from '../game/maps.ts'
import { TERRAIN } from '../game/terrain.ts'
import type { TsSnapshot } from '../game/types.ts'
import { UNITS } from '../game/units.ts'

interface UnitPanelProps {
  snap: TsSnapshot
}

export function UnitPanel({ snap }: UnitPanelProps) {
  const { phase, map, cursor, selectedUnitId, units, moveUndo, forecast } = snap
  if (phase !== 'playerTurn' && phase !== 'enemyTurn') return null

  const selectedUnit =
    selectedUnitId !== null ? units.find((u) => u.id === selectedUnitId && u.hp > 0) ?? null : null
  const cursorUnit =
    units.find((u) => u.hp > 0 && u.col === cursor.col && u.row === cursor.row) ?? null
  const shownUnit = selectedUnit ?? cursorUnit
  const shownDef = shownUnit ? UNITS[shownUnit.typeId] : null
  const tilePos = shownUnit ?? cursor
  const tileId = getTileAt(map, tilePos.col, tilePos.row)
  const terrainDef = tileId ? TERRAIN[tileId] : null
  const rangeLabel = shownDef
    ? shownDef.minRange === shownDef.maxRange
      ? String(shownDef.minRange)
      : `${shownDef.minRange}–${shownDef.maxRange}`
    : ''

  const stop = (e: PointerEvent<HTMLButtonElement>) => e.stopPropagation()

  return (
    <footer className="ts-unit-dock" aria-label="Unit inspector and turn actions">
      <div className="ts-inspector-info">
        {shownUnit && shownDef ? (
          <div className="ts-unit-summary">
            <span
              className={`ts-faction-dot ${shownUnit.faction === 'player' ? 'is-player' : 'is-enemy'}`}
            />
            <strong>{shownDef.label}</strong>
            <span className="ts-unit-stats">
              HP {shownUnit.hp}/{shownUnit.maxHp} · ATK {shownDef.atk} · DEF {shownDef.def} · MOV {shownDef.mov} · RNG {rangeLabel}
            </span>
          </div>
        ) : (
          <span className="ts-unit-placeholder">
            Select a blue unit to move or attack.
          </span>
        )}

        <div className="ts-meta-badges">
          {terrainDef && (
            <span className="ts-terrain-badge">
              {terrainDef.label} (+{terrainDef.defenseBonus} DEF)
            </span>
          )}
          {forecast && (
            <span className="ts-forecast-badge" aria-live="polite">
              DMG {forecast.damage} ·{' '}
              {forecast.willCounter
                ? `Counter ${forecast.counterDamage}`
                : forecast.defenderSurvives
                  ? 'No counter'
                  : 'KO'}
            </span>
          )}
        </div>
      </div>

      <div className="ts-turn-actions">
        {phase === 'playerTurn' ? (
          <>
            <button
              type="button"
              className="ts-pill-btn"
              disabled={!moveUndo}
              title="Undo Last Move (Z)"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                tacticsEngine.undoLastMove()
              }}
            >
              ↩ Undo
            </button>

            <button
              type="button"
              className="ts-pill-btn"
              disabled={!selectedUnit}
              title="Wait selected unit"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                tacticsEngine.waitSelectedUnit()
              }}
            >
              Wait
            </button>

            <button
              type="button"
              className="ts-pill-btn ts-pill-primary"
              title="End Turn (E)"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                ensureTsAudio()
                tacticsEngine.endPlayerTurn()
              }}
            >
              End Turn →
            </button>
          </>
        ) : (
          <button
            type="button"
            className="ts-pill-btn ts-pill-primary"
            onPointerDown={stop}
            onClick={(e) => {
              e.stopPropagation()
              ensureTsAudio()
              tacticsEngine.skipEnemyTurn()
            }}
          >
            Skip AI ⏭
          </button>
        )}
      </div>
    </footer>
  )
}
