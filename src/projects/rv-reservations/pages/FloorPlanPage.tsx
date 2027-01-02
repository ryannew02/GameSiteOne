// src/projects/rv-reservations/pages/FloorPlanPage.tsx — Interactive floor plan diagram

import { getRV, selectFloorPlan, getState, navigate } from '../store.ts'
import { useState } from 'react'

export function FloorPlanPage() {
  const rv = getRV()
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null)

  if (!rv) return <div className="rvr-empty">RV not found</div>

  const activePlan = rv.floorPlans.find((fp) => fp.id === getState().selectedFloorPlan)
    ?? rv.floorPlans[0]

  if (!activePlan) return <div className="rvr-empty">No floor plans available</div>

  const handlePlanSelect = (planId: string) => {
    selectFloorPlan(planId)
    setSelectedRoom(null)
  }

  return (
    <div className="rvr-floorplan">
      <button className="rvr-link" onClick={() => navigate('detail', rv.id)}>
        ← Back to {rv.name}
      </button>

      <h1>{rv.name} — Floor Plans</h1>

      <div className="rvr-fp-tabs">
        {rv.floorPlans.map((fp) => (
          <button
            key={fp.id}
            className={`rvr-fp-tab${activePlan?.id === fp.id ? ' rvr-fp-tab--active' : ''}`}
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
            {activePlan.rooms.map((room) => (
              <button
                key={room.id}
                className={`rvr-fp-room${selectedRoom === room.id ? ' rvr-fp-room--selected' : ''}`}
                onClick={() => setSelectedRoom(room.id)}
                style={{
                  gridColumn: room.isBathroom ? 'span 1' : 'span 2',
                  gridRow: room.isKitchen ? 'span 1' : 'span 1',
                }}
              >
                <span className="rvr-fp-room-name">{room.name}</span>
                <span className="rvr-fp-room-size">{room.width}' × {room.depth}'</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rvr-fp-details">
          <h3>
            {selectedRoom
              ? activePlan.rooms.find((r) => r.id === selectedRoom)?.name
              : 'Select a Room'}
          </h3>
          {selectedRoom && (() => {
            const room = activePlan.rooms.find((r) => r.id === selectedRoom)
            if (!room) return null
            return (
              <>
                <p><strong>Dimensions:</strong> {room.width}' × {room.depth}'</p>
                <p><strong>Features:</strong></p>
                <ul>
                  {room.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </>
            )
          })()}
          {!selectedRoom && <p className="rvr-muted">Click on a room to see details</p>}
        </div>
      </div>
    </div>
  )
}
