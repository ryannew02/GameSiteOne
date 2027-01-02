// src/projects/rv-reservations/pages/SearchPage.tsx — Paginated 45-unit discovery & compare view

import { useEffect, useState } from 'react'
import { CompareDrawer } from '../components/CompareDrawer.tsx'
import { InventoryFilters } from '../components/InventoryFilters.tsx'
import { UnitCard45 } from '../components/UnitCard45.tsx'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { getNightsBetween } from '../dateUtils.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { consumePendingInventoryFilter } from '../services/inventoryNavState.ts'
import type { FleetUnit, PaginatedResult, UnitFilterQuery } from '../typesFleet.ts'

const DEFAULT_QUERY: UnitFilterQuery = {
  status: 'active',
  sort: 'featured',
  page: 1,
  limit: 12,
}

export function SearchPage() {
  const [query, setQuery] = useState<UnitFilterQuery>(() => ({
    ...DEFAULT_QUERY,
    ...(consumePendingInventoryFilter() ?? {}),
  }))
  const [result, setResult] = useState<PaginatedResult<FleetUnit>>({
    items: [],
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  })
  const [compareList, setCompareList] = useState<FleetUnit[]>([])

  useEffect(() => {
    let active = true
    void getApiClient().listUnits(query).then((res) => {
      if (active) setResult(res)
    })
    return () => { active = false }
  }, [query])

  const selectedNights =
    query.checkIn && query.checkOut ? Math.max(0, getNightsBetween(query.checkIn, query.checkOut)) : 0

  const patchQuery = (patch: Partial<UnitFilterQuery>) => {
    setQuery((prev) => ({ ...prev, ...patch }))
  }

  const toggleCompare = (unit: FleetUnit) => {
    setCompareList((prev) => {
      if (prev.some((u) => u.id === unit.id)) return prev.filter((u) => u.id !== unit.id)
      if (prev.length >= 3) return prev
      return [...prev, unit]
    })
  }

  const activePills: string[] = []
  if (query.towClass && query.towClass !== 'all') activePills.push(`Tow: ${query.towClass}`)
  if (query.luxuryOnly) activePills.push('Luxury Collection')
  if (query.deliveryOnly) activePills.push('Delivery Only')
  if (query.guests) activePills.push(`Sleeps ${query.guests}+`)
  if (query.features && query.features.length > 0) activePills.push(...query.features)
  if (selectedNights > 0) activePills.push(`${selectedNights} nights`)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 className="rvr-display-heading" style={{ margin: '0 0 4px' }}>{BUSINESS_CONFIG.brandName} Inventory</h1>
          <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
            Showing {result.items.length} of {result.total} available trailers
            {query.status === 'active' ? ` (${BUSINESS_CONFIG.fleetCountTarget} total fleet; maintenance/storage hidden)` : ''}
            {' '}· Page {result.page} of {result.totalPages}
          </p>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
          <span>Sort:</span>
          <select
            className="rvr-toolbar-select"
            value={query.sort ?? 'featured'}
            onChange={(e) => patchQuery({ sort: e.target.value as UnitFilterQuery['sort'], page: 1 })}
          >
            <option value="featured">Featured First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="sleeps-desc">Sleeps: Most to Least</option>
            <option value="length-asc">Length: Shortest First</option>
          </select>
        </label>
      </div>

      {activePills.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
          {activePills.map((pill) => (
            <span key={pill} className="rvr-tow-badge">{pill}</span>
          ))}
        </div>
      )}

      <div className="rvr-split-search">
        <InventoryFilters query={query} onChange={patchQuery} onReset={() => setQuery(DEFAULT_QUERY)} />

        <div>
          {result.items.length === 0 ? (
            <div className="rvr-empty">
              <p>No trailers match your current filters or dates.</p>
              <button type="button" className="rvr-btn-teal" onClick={() => setQuery(DEFAULT_QUERY)}>
                Clear Filters
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
              {result.items.map((unit) => (
                <UnitCard45
                  key={unit.id}
                  unit={unit}
                  selectedNights={selectedNights}
                  isCompared={compareList.some((u) => u.id === unit.id)}
                  compareDisabled={compareList.length >= 3}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          )}

          {result.totalPages > 1 && (
            <nav aria-label="Pagination" style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
              <button
                type="button"
                className="rvr-btn rvr-btn--ghost rvr-btn--sm"
                disabled={result.page <= 1}
                onClick={() => patchQuery({ page: result.page - 1 })}
              >
                ← Prev
              </button>
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={p === result.page ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'}
                  onClick={() => patchQuery({ page: p })}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                className="rvr-btn rvr-btn--ghost rvr-btn--sm"
                disabled={result.page >= result.totalPages}
                onClick={() => patchQuery({ page: result.page + 1 })}
              >
                Next →
              </button>
            </nav>
          )}
        </div>
      </div>

      <CompareDrawer
        units={compareList}
        onRemove={(id) => setCompareList((prev) => prev.filter((u) => u.id !== id))}
        onClear={() => setCompareList([])}
      />
    </div>
  )
}
