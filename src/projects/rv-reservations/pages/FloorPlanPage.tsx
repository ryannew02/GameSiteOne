// src/projects/rv-reservations/pages/FloorPlanPage.tsx — Interactive class-matched floor plan diagram

import { useState, useSyncExternalStore } from 'react'
import { getRV, getState, navigate, selectFloorPlan, subscribe } from '../store.ts'

export function FloorPlanPage() {
  const { selectedFloorPlan } = useSyncExternalStore(subscribe, getState, getState)
  const rv = getRV()
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null)

  if (!rv) {
    return (
      <div className="rvr-empty">
        <p>RV not found.</p>
        <button type="button" className="rvr-btn rvr-btn--outline" onClick={() => navigate('search')}>
          Browse RVs
        </button>
      </div>
    )
  }

  const activePlan = rv.floorPlans.find((fp) => fp.id === selectedFloorPlan) ?? rv.floorPlans[0]
  if (!activePlan) return <div className="rvr-empty">No floor plans available.</div>

  const handlePlanSelect = (planId: string) => {
    selectFloorPlan(planId)
    setSelectedRoom(null)
  }

  const activeRoom = selectedRoom ? activePlan.rooms.find((r) => r.id === selectedRoom) : undefined

  return (
    <div className="rvr-floorplan">
      <button type="button" className="rvr-link" onClick={() => navigate('detail', rv.id)}>
        ← Back to {rv.name}
      </button>

      <h1>{rv.name} — Floor Plans</h1>

      <div className="rvr-fp-tabs">
        {rv.floorPlans.map((fp) => (
          <button
            key={fp.id}
            type="button"
            className={`rvr-fp-tab${activePlan.id === fp.id ? ' rvr-fp-tab--active' : ''}`}
            onClick={() => handlePlanSelect(fp.id)}
          >
            {fp.name}
          </button>
        ))}
      </div>

      <div className="rvr-fp-summary">
        <div className="rvr-fp-stat"><strong>{activePlan.length}'</strong> Length</div>
        <div className="rvr-fp-stat"><strong>{activePlan.width}'</strong> Width</div>
        <div className="rvr-fp-stat"><strong>{activePlan.bedrooms}</strong> Bedrooms</div>
        <div className="rvr-fp-stat"><strong>{activePlan.bathrooms}</strong> Bathrooms</div>
        <div className="rvr-fp-stat"><strong>{activePlan.beds}</strong> Beds</div>
      </div>

      <div className="rvr-fp-layout">
        <div className="rvr-fp-diagram">
          <div className="rvr-fp-outer">
            {activePlan.rooms.map((room) => {
              const typeClass = room.isBathroom
                ? ' rvr-fp-room--bath'
                : room.isKitchen
                  ? ' rvr-fp-room--kitchen'
                  : ''
              return (
                <button
                  key={room.id}
                  type="button"
                  className={`rvr-fp-room${typeClass}${selectedRoom === room.id ? ' rvr-fp-room--selected' : ''}`}
                  onClick={() => setSelectedRoom(room.id)}
                  style={{ gridColumn: room.isBathroom ? 'span 1' : 'span 2' }}
                >
                  <span className="rvr-fp-room-name">{room.name}</span>
                  <span className="rvr-fp-room-size">{room.width}' × {room.depth}'</span>
                </button>
              )
            })}
          </div>
          <p className="rvr-hint">Schematic layout — blue = bath, amber = kitchen.</p>
        </div>

        <div className="rvr-fp-details">
          <h3>{activeRoom ? activeRoom.name : 'Select a Room'}</h3>
          {activeRoom ? (
            <>
              <p><strong>Dimensions:</strong> {activeRoom.width}' × {activeRoom.depth}'</p>
              <p><strong>Features:</strong></p>
              <ul>
                {activeRoom.features.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </>
          ) : (
            <p className="rvr-muted">Click on any room in the diagram to inspect dimensions and features.</p>
          )}
        </div>
      </div>
    </div>
  )
}
