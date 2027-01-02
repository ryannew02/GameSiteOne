// src/projects/rv-reservations/components/AdminCatalogForms.tsx — Admin listings CRUD & users list

import { useState, useSyncExternalStore } from 'react'
import { FAMILY_PLANS } from '../floorPlans.ts'
import { getRatingSummary, getState, saveListing, subscribe } from '../store.ts'
import type { RVListing } from '../types.ts'

export function AdminListingsForm() {
  const { listings } = useSyncExternalStore(subscribe, getState, getState)
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editPrice, setEditPrice] = useState('')

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const id = `rv-${Date.now().toString(36)}`
    const listing: RVListing = {
      id,
      name: String(fd.get('name') ?? '').trim(),
      make: String(fd.get('make') ?? '').trim(),
      model: String(fd.get('model') ?? '').trim(),
      year: Number(fd.get('year')),
      condition: 'new',
      pricePerDay: Number(fd.get('pricePerDay')),
      useCases: ['family-trip'],
      sleeps: Number(fd.get('sleeps')),
      sqft: Number(fd.get('sqft')),
      dryWeight: 9500,
      loadedWeight: 11200,
      powerDraw: '300W Solar + 2000W Inverter',
      amenities: ['ac', 'heating', 'kitchen', 'fridge', 'patio', 'solar'],
      rating: 5.0,
      reviewCount: 0,
      galleryColors: ['linear-gradient(135deg, #0369a1, #0ea5e9)'],
      floorPlans: FAMILY_PLANS,
      description: String(fd.get('description') ?? '').trim() || 'Added via admin dashboard.',
      featured: false,
    }
    saveListing(listing)
    setShowAdd(false)
  }

  const commitPrice = (rv: RVListing) => {
    const parsed = Number(editPrice)
    if (Number.isFinite(parsed) && parsed > 0) {
      saveListing({ ...rv, pricePerDay: Math.round(parsed) })
    }
    setEditingId(null)
  }

  return (
    <div>
      <button type="button" className="rvr-btn rvr-btn--primary" onClick={() => setShowAdd(!showAdd)}>
        {showAdd ? 'Cancel' : '+ Add Listing'}
      </button>

      {showAdd && (
        <form onSubmit={handleAdd} className="rvr-admin-form">
          <div className="rvr-admin-form-grid">
            <input name="name" placeholder="RV Name" required />
            <input name="make" placeholder="Make" required />
            <input name="model" placeholder="Model" required />
            <input name="year" type="number" min={2010} max={2030} defaultValue={2026} required />
            <input name="pricePerDay" type="number" min={50} placeholder="Price/Day ($)" required />
            <input name="sleeps" type="number" min={1} max={12} defaultValue={4} required />
            <input name="sqft" type="number" min={60} max={600} defaultValue={240} required />
            <input name="description" placeholder="Short description" />
          </div>
          <button type="submit" className="rvr-btn rvr-btn--primary">Save Listing</button>
        </form>
      )}

      <div className="rvr-admin-table-wrap">
        <table className="rvr-admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Make/Model</th>
              <th>Price/Day</th>
              <th>Sleeps</th>
              <th>Sqft</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((rv) => {
              const summary = getRatingSummary(rv)
              return (
                <tr key={rv.id}>
                  <td><code>{rv.id}</code></td>
                  <td>{rv.name}</td>
                  <td>{rv.make} {rv.model}</td>
                  <td>
                    {editingId === rv.id ? (
                      <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                        <input
                          type="number"
                          min={50}
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="rvr-input"
                          style={{ width: 82, padding: '4px 6px' }}
                          aria-label={`Price per day for ${rv.name}`}
                        />
                        <button type="button" className="rvr-btn rvr-btn--primary rvr-btn--sm" onClick={() => commitPrice(rv)}>
                          Save
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="rvr-link"
                        onClick={() => {
                          setEditingId(rv.id)
                          setEditPrice(String(rv.pricePerDay))
                        }}
                        title="Click to edit price"
                      >
                        ${rv.pricePerDay}
                      </button>
                    )}
                  </td>
                  <td>{rv.sleeps}</td>
                  <td>{rv.sqft}</td>
                  <td>{summary.average.toFixed(1)} ({summary.totalCount})</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function AdminUsersTable() {
  const { users } = useSyncExternalStore(subscribe, getState, getState)

  return (
    <div className="rvr-admin-table-wrap">
      <table className="rvr-admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && (
            <tr><td colSpan={4} className="rvr-admin-empty">No registered users yet. Create an account via Sign In.</td></tr>
          )}
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td><span className="rvr-badge rvr-badge--checked-in">{u.role}</span></td>
              <td>{u.createdAt.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
