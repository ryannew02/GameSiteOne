// src/projects/tower-defense/components/BuildBar.tsx

import type { PointerEvent } from 'react'
import { ensureTdAudio } from '../game/audio.ts'
import { EARLY_WAVE_BONUS_GOLD, MAX_TOWER_LEVEL } from '../game/constants.ts'
import { tdEngine } from '../game/engine.ts'
import { TOWERS, getSellValue, getTowerStatsForLevel, getUpgradeCost } from '../game/towers.ts'
import type { TdSnapshot, TowerTypeId } from '../game/types.ts'
import { formatWavePreview } from '../game/waves.ts'

interface BuildBarProps {
  snap: TdSnapshot
}

const SHOP_ORDER: readonly TowerTypeId[] = ['arrow', 'cannon', 'frost', 'laser']

const PRIORITY_LABELS = {
  first: 'First',
  closest: 'Closest',
  strongest: 'Strongest',
} as const

export function BuildBar({ snap }: BuildBarProps) {
  const { phase, gold, selectedBuildType, selectedTowerId, waveActive, waveCountdown } = snap
  const selectedTower =
    phase === 'playing' && selectedTowerId !== null
      ? snap.towers.find((t) => t.id === selectedTowerId) ?? null
      : null
  const towerDef = selectedTower ? TOWERS[selectedTower.typeId] : null
  const leveledStats =
    selectedTower && towerDef ? getTowerStatsForLevel(towerDef, selectedTower.level) : null
  const upgradeCost =
    selectedTower && towerDef ? getUpgradeCost(towerDef, selectedTower.level) : -1
  const sellRefund = selectedTower ? getSellValue(selectedTower) : 0

  const stop = (e: PointerEvent<HTMLButtonElement>) => e.stopPropagation()

  if (phase !== 'playing') return null

  return (
    <div className="td-bottom-dock">
      {selectedTower && towerDef && leveledStats && (
        <div className="td-inspector" role="region" aria-label="Selected tower inspector">
          <div className="td-inspector-head">
            <span className="td-swatch" style={{ background: towerDef.color }} />
            <strong>{towerDef.name}</strong>
            <span className="td-lv-badge">Lv.{selectedTower.level}</span>
            <span className="td-inspector-stats">
              DMG {leveledStats.damage} · RNG {leveledStats.range.toFixed(1)} · {leveledStats.fireRate.toFixed(1)}/s
            </span>
          </div>

          <div className="td-inspector-actions">
            <button
              type="button"
              className="td-pill-btn"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                tdEngine.cycleSelectedTargetPriority()
              }}
              title="Cycle target priority"
            >
              Target: {PRIORITY_LABELS[selectedTower.targetPriority]}
            </button>

            {selectedTower.level < MAX_TOWER_LEVEL ? (
              <button
                type="button"
                className="td-pill-btn td-pill-primary"
                disabled={gold < upgradeCost}
                onPointerDown={stop}
                onClick={(e) => {
                  e.stopPropagation()
                  ensureTdAudio()
                  tdEngine.upgradeSelectedTower()
                }}
              >
                ↑ Upgrade ({upgradeCost}g)
              </button>
            ) : (
              <span className="td-max-badge">MAX</span>
            )}

            <button
              type="button"
              className="td-pill-btn td-pill-danger"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                ensureTdAudio()
                tdEngine.sellSelectedTower()
              }}
            >
              Sell (+{sellRefund}g)
            </button>

            <button
              type="button"
              className="td-close-btn"
              aria-label="Deselect tower"
              onPointerDown={stop}
              onClick={(e) => {
                e.stopPropagation()
                tdEngine.selectTower(null)
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="td-buildbar">
        <div className="td-shop" role="group" aria-label="Tower shop">
          {SHOP_ORDER.map((typeId, index) => {
            const def = TOWERS[typeId]
            const active = selectedBuildType === typeId
            const affordable = gold >= def.cost
            return (
              <button
                key={typeId}
                type="button"
                className={`td-shop-btn${active ? ' active' : ''}`}
                disabled={!affordable && !active}
                onPointerDown={stop}
                onClick={(e) => {
                  e.stopPropagation()
                  ensureTdAudio()
                  tdEngine.selectBuildType(active ? null : typeId)
                }}
                aria-pressed={active}
                aria-label={`${def.name}, ${def.cost} gold, key ${index + 1}`}
              >
                <span className="td-hotkey">{index + 1}</span>
                <span className="td-swatch" style={{ background: def.color }} />
                <span className="td-shop-name">{def.name}</span>
                <span className="td-shop-cost">{def.cost}g</span>
              </button>
            )
          })}
        </div>

        <div className="td-wave-controls">
          <span className="td-wave-preview" aria-label={`Next wave: ${formatWavePreview(snap.wave + 1)}`}>
            Next: {formatWavePreview(snap.wave + 1)}
          </span>
          <button
            type="button"
            className="td-wave-btn"
            disabled={waveActive}
            onPointerDown={stop}
            onClick={(e) => {
              e.stopPropagation()
              ensureTdAudio()
              tdEngine.sendNextWave()
            }}
          >
            {waveActive
              ? `Wave ${snap.wave} Active`
              : waveCountdown > 0
                ? `▶ Send Wave (+${EARLY_WAVE_BONUS_GOLD}g) · ${Math.ceil(waveCountdown)}s`
                : '▶ Send Wave'}
          </button>
        </div>
      </div>
    </div>
  )
}