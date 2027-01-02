// src/projects/rv-reservations/pages/FloorPlanPage.tsx — Interactive floor plan matched to 45-unit fleet

import { useState, useSyncExternalStore } from 'react'
import { FLEET_45 } from '../data/fleet45.ts'
import { BUNKHOUSE_PLANS, COMPACT_PLANS, FAMILY_PLANS, LUXURY_PLANS } from '../floorPlans.ts'
import { getState, navigate, selectFloorPlan, subscribe } from '../store.ts'
import type { FloorPlan } from '../types.ts'
import type { FleetUnit } from '../typesFleet.ts'

function getPlansForUnit(unit: FleetUnit): FloorPlan[] {
  if (unit.luxuryCollection) return LUXURY_PLANS
  if (unit.unitClass === 'bunkhouse') return BUNKHOUSE_PLANS
  if (unit.specs.towClass === 'midsize-suv') return COMPACT_PLANS
  return FAMILY_PLANS
}

export function FloorPlanPage() {
  const { rvId, selectedFloorPlan } = useSyncExternalStore(subscribe, getState, getState)
  const unit = FLEET_45.find((u) => u.slug === rvId || u.id === rvId) ?? FLEET_45[0]
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null)

  if (!unit) {
    return (
      <div className="rvr-empty">
        <p>Trailer not found.</p>
        <button type="button" className="rvr-btn-teal" onClick={() => navigate('search')}>Browse Fleet</button>
      </div>
    )
  }

  const plans = getPlansForUnit(unit)
  const activePlan = plans.find((fp) => fp.id === selectedFloorPlan) ?? plans[0]
  if (!activePlan) return <div className="rvr-empty">No floor plans available.</div>

  const activeRoom = selectedRoom ? activePlan.rooms.find((r) => r.id === selectedRoom) : undefined

  return (
    <div className="rvr-floorplan">
      <button type="button" className="rvr-link" onClick={() => navigate('detail', unit.slug)}>
        ← Back to {unit.nickname}
      </button>

      <h1>{unit.nickname} — Floor Plans</h1>

      <div className="rvr-fp-tabs">
        {plans.map((fp) => (
          <button
            key={fp.id}
            type="button"
            className={`rvr-fp-tab${activePlan.id === fp.id ? ' rvr-fp-tab--active' : ''}`}
            onClick={() => { selectFloorPlan(fp.id); setSelectedRoom(null) }}
          >
            {fp.name}
          </button>
        ))}
      </div>

      <p className="rvr-hint">
        Unit specs: {unit.specs.lengthFt} ft × {unit.specs.widthFt} ft · Reference template ({activePlan.length} ft × {activePlan.width} ft) · {activePlan.bedrooms} bed area(s) · {activePlan.bathrooms} bath · {activePlan.beds}
      </p>

      <div className="rvr-fp-rooms">
        {activePlan.rooms.map((room) => (
          <button
            key={room.id}
            type="button"
            className={`rvr-fp-room${selectedRoom === room.id ? ' rvr-fp-room--active' : ''}`}
            onClick={() => setSelectedRoom(room.id)}
          >
            <strong>{room.name}</strong>
            <span>{room.width}×{room.depth} ft</span>
          </button>
        ))}
      </div>

      {activeRoom && (
        <div className="rvr-ops-panel" style={{ marginTop: 14 }}>
          <h3 style={{ margin: '0 0 6px' }}>{activeRoom.name}</h3>
          <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
            Dimensions: {activeRoom.width} ft × {activeRoom.depth} ft · Features: {activeRoom.features.join(', ')}
          </p>
        </div>
      )}
    </div>
  )
}
