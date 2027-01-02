// src/projects/rv-reservations/components/QuoteWidget.tsx — Live server-aligned quote calculator widget

import { useMemo, useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { ADDON_CATALOG, DELIVERY_ZONES, SEASONAL_RATES } from '../data/catalogMeta.ts'
import { getTodayLocalIso } from '../dateUtils.ts'
import { addDaysIso } from '../services/availabilityService.ts'
import { formatCents } from '../services/formatters.ts'
import { setPendingBookingDraft } from '../services/inventoryNavState.ts'
import { calculateQuote } from '../services/pricingEngine.ts'
import { navigate } from '../store.ts'
import type { FulfillmentMode } from '../typesBooking.ts'
import type { FleetUnit } from '../typesFleet.ts'

export function QuoteWidget({ unit }: { unit: FleetUnit }) {
  const today = getTodayLocalIso()
  const [checkIn, setCheckIn] = useState(addDaysIso(today, 4))
  const [checkOut, setCheckOut] = useState(addDaysIso(today, 8))
  const [mode, setMode] = useState<FulfillmentMode>(
    unit.specs.towClass === 'delivery-only' ? 'delivery' : 'self-tow',
  )
  const [zoneId, setZoneId] = useState(DELIVERY_ZONES[0]?.id ?? 'hillsborough-river-sp')
  const [addonIds, setAddonIds] = useState<string[]>([])
  const [isRepeat, setIsRepeat] = useState(false)
  const [isHero, setIsHero] = useState(false)

  const quote = useMemo(
    () =>
      calculateQuote(
        unit,
        {
          unitId: unit.id,
          checkIn,
          checkOut,
          fulfillmentMode: mode,
          deliveryZoneId: mode === 'delivery' ? zoneId : undefined,
          addonIds,
          isRepeatRenter: isRepeat,
          isHeroDiscount: isHero,
        },
        ADDON_CATALOG,
        DELIVERY_ZONES,
        SEASONAL_RATES,
      ),
    [unit, checkIn, checkOut, mode, zoneId, addonIds, isRepeat, isHero],
  )

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleContinue = () => {
    setPendingBookingDraft({
      unitId: unit.id,
      checkIn,
      checkOut,
      fulfillmentMode: mode,
      deliveryZoneId: mode === 'delivery' ? zoneId : undefined,
      addonIds,
      isRepeatRenter: isRepeat,
      isHeroDiscount: isHero,
    })
    navigate('booking', unit.slug)
  }

  return (
    <aside
      className="rvr-quote-widget"
      style={{
        background: 'var(--rvr-ivory)',
        border: '1px solid var(--rvr-cedar-border)',
        borderRadius: 16,
        padding: 20,
        boxShadow: 'var(--rvr-shadow-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        alignSelf: 'start',
        minWidth: 0,
      }}
    >
      <div>
        <strong style={{ fontFamily: 'var(--rvr-font-display)', fontSize: '1.55rem', color: 'var(--rvr-bark-900)' }}>
          {formatCents(unit.baseNightlyRateCents)}
        </strong>
        <span style={{ color: 'var(--rvr-muted)' }}> / night base</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
        <div className="rvr-form-group" style={{ margin: 0, minWidth: 0 }}>
          <label htmlFor="qw-in">Check-In</label>
          <input id="qw-in" className="rvr-control" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
        </div>
        <div className="rvr-form-group" style={{ margin: 0, minWidth: 0 }}>
          <label htmlFor="qw-out">Check-Out</label>
          <input id="qw-out" className="rvr-control" type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className={mode === 'self-tow' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'}
          style={{ flex: 1 }}
          disabled={unit.specs.towClass === 'delivery-only'}
          onClick={() => setMode('self-tow')}
        >
          Self-Tow
        </button>
        <button
          type="button"
          className={mode === 'delivery' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'}
          style={{ flex: 1 }}
          onClick={() => setMode('delivery')}
        >
          Delivery &amp; Setup
        </button>
      </div>

      {mode === 'delivery' && (
        <div className="rvr-form-group" style={{ margin: 0 }}>
          <label htmlFor="qw-zone">Delivery Zone</label>
          <select id="qw-zone" className="rvr-control" value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
            {DELIVERY_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} {z.customQuoteRequired ? '(Custom)' : `(${formatCents(z.feeCents)})`}
              </option>
            ))}
          </select>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <strong style={{ fontSize: '0.88rem' }}>Add-Ons</strong>
        {ADDON_CATALOG.map((addon) => (
          <label key={addon.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', gap: 8 }}>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" checked={addonIds.includes(addon.id)} onChange={() => toggleAddon(addon.id)} />
              {addon.name}
            </span>
            <span style={{ whiteSpace: 'nowrap' }}>{formatCents(addon.priceCents)}</span>
          </label>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input type="checkbox" checked={isRepeat} onChange={(e) => setIsRepeat(e.target.checked)} />
          Repeat renter ({BUSINESS_CONFIG.discounts.repeatRenterPct}% off 3–7 nights)
        </label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input type="checkbox" checked={isHero} onChange={(e) => setIsHero(e.target.checked)} />
          Military / First Responder / Hero ({BUSINESS_CONFIG.discounts.heroPct}% off 3+ nights)
        </label>
      </div>

      <div style={{ borderTop: '1px solid var(--rvr-slate-border)', paddingTop: 10, fontSize: '0.86rem' }}>
        {quote.lineItems.map((item) => (
          <div key={item.id} className="rvr-line-row">
            <span>{item.label}</span>
            <span>{formatCents(item.amountCents)}</span>
          </div>
        ))}
        <div className="rvr-line-row" style={{ fontWeight: 800, marginTop: 6, fontSize: '1rem' }}>
          <span>Total Estimate</span>
          <span>{formatCents(quote.totalCents)}</span>
        </div>
        <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: 'var(--rvr-muted)' }}>
          Down payment today: {formatCents(quote.downPaymentCents)} · Balance due {BUSINESS_CONFIG.timing.balanceDueDaysPrior} days prior.
          Refundable {formatCents(quote.securityDepositCents)} Square pre-auth placed {quote.depositAuthDaysPrior} days prior.
        </p>
      </div>

      {quote.errors.map((err) => (
        <div key={err} className="rvr-alert-err" role="alert">{err}</div>
      ))}
      {quote.warnings.map((w) => (
        <div key={w} className="rvr-alert-warn">{w}</div>
      ))}

      <button type="button" className="rvr-btn-teal" disabled={!quote.isValid} onClick={handleContinue}>
        Continue to Booking →
      </button>
    </aside>
  )
}
