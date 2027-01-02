// src/projects/rv-reservations/components/BookingSteps.tsx — Steps 1-4 of 5-step checkout wizard

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { ADDON_CATALOG, DELIVERY_ZONES } from '../data/catalogMeta.ts'
import { formatCents } from '../services/formatters.ts'
import type { FulfillmentMode, TowVehicleCheck } from '../typesBooking.ts'
import type { FleetUnit } from '../typesFleet.ts'

export interface CheckoutFormState {
  checkIn: string
  checkOut: string
  mode: FulfillmentMode
  zoneId: string
  addonIds: string[]
  includeBoondocking: boolean
  towCheck: TowVehicleCheck
  guestName: string
  guestEmail: string
  guestPhone: string
  isRepeatRenter: boolean
  isHeroDiscount: boolean
  signedByName: string
  driverAgeConfirmed: boolean
  nonDebitCardConfirmed: boolean
  winterizationAcknowledged: boolean
  dumpTankAndLateFeeConfirmed: boolean
  noSmokingConfirmed: boolean
  cancellationPolicyConfirmed: boolean
}

interface StepProps {
  step: number
  unit: FleetUnit
  form: CheckoutFormState
  update: (patch: Partial<CheckoutFormState>) => void
  onToggleAddon: (id: string) => void
}

export function BookingSteps({ step, unit, form, update, onToggleAddon }: StepProps) {
  if (step === 1) {
    return (
      <div className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>Step 1: Dates &amp; Fulfillment</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          <div className="rvr-form-group" style={{ margin: 0, minWidth: 0 }}>
            <label htmlFor="bk-in">Check-In</label>
            <input id="bk-in" className="rvr-control" type="date" value={form.checkIn} onChange={(e) => update({ checkIn: e.target.value })} />
          </div>
          <div className="rvr-form-group" style={{ margin: 0, minWidth: 0 }}>
            <label htmlFor="bk-out">Check-Out</label>
            <input id="bk-out" className="rvr-control" type="date" value={form.checkOut} onChange={(e) => update({ checkOut: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={form.mode === 'self-tow' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost'}
            disabled={unit.specs.towClass === 'delivery-only'}
            onClick={() => update({ mode: 'self-tow' })}
          >
            Self-Tow Pickup
          </button>
          <button
            type="button"
            className={form.mode === 'delivery' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost'}
            onClick={() => update({ mode: 'delivery' })}
          >
            Delivery &amp; Setup
          </button>
        </div>
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--rvr-muted)' }}>
          Base pickup address: {BUSINESS_CONFIG.baseCity} (no customer vehicle storage on site).
        </p>
        {form.mode === 'delivery' && (
          <div className="rvr-form-group" style={{ margin: 0 }}>
            <label htmlFor="bk-zone">Delivery Zone</label>
            <select id="bk-zone" value={form.zoneId} onChange={(e) => update({ zoneId: e.target.value })}>
              {DELIVERY_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} {z.customQuoteRequired ? '(Custom Quote)' : `(${formatCents(z.feeCents)})`}
                </option>
              ))}
            </select>
          </div>
        )}
        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--rvr-muted)' }}>
          Pickup: {BUSINESS_CONFIG.returnWindows.pickup} · Minimum advance notice: {BUSINESS_CONFIG.timing.minPickupNoticeHours} hrs (no next-day turnaround).
        </p>
      </div>
    )
  }

  if (step === 2) {
    const needsBrake = form.mode === 'self-tow' && !form.towCheck.hasBrakeController
    return (
      <div className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>Step 2: Tow Vehicle &amp; Trip Add-Ons</h2>
        {form.mode === 'self-tow' && (
          <fieldset style={{ border: '1px solid var(--rvr-slate-border)', borderRadius: 10, padding: 12, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <legend style={{ fontWeight: 700, padding: '0 6px' }}>Required Self-Tow Checklist</legend>
            <input
              type="text"
              placeholder="Tow vehicle year / make / model"
              value={form.towCheck.vehicleYearMakeModel}
              onChange={(e) => update({ towCheck: { ...form.towCheck, vehicleYearMakeModel: e.target.value } })}
            />
            <label><input type="checkbox" checked={form.towCheck.hasFrameHitch} onChange={(e) => update({ towCheck: { ...form.towCheck, hasFrameHitch: e.target.checked } })} /> Frame-mounted hitch receiver rated for trailer</label>
            <label><input type="checkbox" checked={form.towCheck.hasSevenPin} onChange={(e) => update({ towCheck: { ...form.towCheck, hasSevenPin: e.target.checked } })} /> Working 7-pin round electrical connector</label>
            <label><input type="checkbox" checked={form.towCheck.hasBrakeController} onChange={(e) => update({ towCheck: { ...form.towCheck, hasBrakeController: e.target.checked } })} /> Wired/factory electric brake controller installed</label>
            {needsBrake && !form.addonIds.includes('brake-controller') && (
              <div className="rvr-alert-warn" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span>Electric brake controller is mandatory. Rent our Curt Echo Bluetooth unit ($40/trip).</span>
                <button type="button" className="rvr-btn-amber" onClick={() => onToggleAddon('brake-controller')}>Add $40 Curt Echo</button>
              </div>
            )}
          </fieldset>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <strong>Optional Add-Ons</strong>
          {ADDON_CATALOG.map((addon) => (
            <label key={addon.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <span><input type="checkbox" checked={form.addonIds.includes(addon.id)} onChange={() => onToggleAddon(addon.id)} /> {addon.name}</span>
              <strong>{formatCents(addon.priceCents)}</strong>
            </label>
          ))}
        </div>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={form.includeBoondocking} onChange={(e) => update({ includeBoondocking: e.target.checked })} />
          Request boondocking / dry camping (requires approval)
        </label>
        {form.includeBoondocking && (
          <div className="rvr-alert-warn">No generators are provided for boondocking. Booking will enter awaiting-approval status.</div>
        )}
      </div>
    )
  }

  if (step === 3) {
    return (
      <div className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>Step 3: Guest Details &amp; Discounts</h2>
        <div className="rvr-form-group" style={{ margin: 0 }}><label htmlFor="bk-name">Full Name</label><input id="bk-name" type="text" value={form.guestName} onChange={(e) => update({ guestName: e.target.value })} required /></div>
        <div className="rvr-form-group" style={{ margin: 0 }}><label htmlFor="bk-email">Email</label><input id="bk-email" type="email" value={form.guestEmail} onChange={(e) => update({ guestEmail: e.target.value })} required /></div>
        <div className="rvr-form-group" style={{ margin: 0 }}><label htmlFor="bk-phone">Mobile Phone</label><input id="bk-phone" type="tel" value={form.guestPhone} onChange={(e) => update({ guestPhone: e.target.value })} required /></div>
        <label><input type="checkbox" checked={form.isRepeatRenter} onChange={(e) => update({ isRepeatRenter: e.target.checked })} /> Request Repeat Renter discount ({BUSINESS_CONFIG.discounts.repeatRenterPct}% on 3–7 nights)</label>
        <label><input type="checkbox" checked={form.isHeroDiscount} onChange={(e) => update({ isHeroDiscount: e.target.checked })} /> Request Military / First Responder / Hero discount ({BUSINESS_CONFIG.discounts.heroPct}% on 3+ nights)</label>
      </div>
    )
  }

  return (
    <div className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <h2 style={{ margin: 0 }}>Step 4: Rental Agreement &amp; Policies</h2>
      <label><input type="checkbox" checked={form.driverAgeConfirmed} onChange={(e) => update({ driverAgeConfirmed: e.target.checked })} /> All drivers are {BUSINESS_CONFIG.minDriverAge}+ years old with valid licenses.</label>
      <label><input type="checkbox" checked={form.nonDebitCardConfirmed} onChange={(e) => update({ nonDebitCardConfirmed: e.target.checked })} /> I will provide a major non-debit credit card for the {formatCents(BUSINESS_CONFIG.fees.securityDepositCents)} security deposit pre-auth.</label>
      <label><input type="checkbox" checked={form.winterizationAcknowledged} onChange={(e) => update({ winterizationAcknowledged: e.target.checked })} /> I acknowledge the Oct–Mar Florida freeze / winterization advisory.</label>
      <label><input type="checkbox" checked={form.dumpTankAndLateFeeConfirmed} onChange={(e) => update({ dumpTankAndLateFeeConfirmed: e.target.checked })} /> I understand dump-tank rules and late return fees ({formatCents(BUSINESS_CONFIG.fees.lateReturnPerHourCents)}/hr, max {formatCents(BUSINESS_CONFIG.fees.lateReturnMaxPerDayCents)}/day).</label>
      <label><input type="checkbox" checked={form.noSmokingConfirmed} onChange={(e) => update({ noSmokingConfirmed: e.target.checked })} /> No smoking or unapproved pets ({formatCents(BUSINESS_CONFIG.fees.smokingPenaltyCents)} fee each).</label>
      <label><input type="checkbox" checked={form.cancellationPolicyConfirmed} onChange={(e) => update({ cancellationPolicyConfirmed: e.target.checked })} /> I accept the cancellation tiers (30+: 75%, 15–29: 50%, 0–14/Holidays: 0% minus down payment).</label>
      <div className="rvr-form-group" style={{ margin: '6px 0 0' }}>
        <label htmlFor="bk-sig">Typed Digital Signature (Full Legal Name)</label>
        <input id="bk-sig" type="text" value={form.signedByName} onChange={(e) => update({ signedByName: e.target.value })} placeholder="Jane Doe" />
      </div>
    </div>
  )
}
