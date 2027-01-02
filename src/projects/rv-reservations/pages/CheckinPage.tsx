// src/projects/rv-reservations/pages/CheckinPage.tsx — Verified code + email pre-trip check-in portal

import { useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import type { FleetReservationRecord } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'

export function CheckinPage() {
  const [code, setCode] = useState('')
  const [email, setEmail] = useState('')
  const [reservation, setReservation] = useState<FleetReservationRecord | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [dlLabel, setDlLabel] = useState('')
  const [insuranceLabel, setInsuranceLabel] = useState('')
  const [vehicle, setVehicle] = useState('')
  const [hasHitch, setHasHitch] = useState(false)
  const [hasPin, setHasPin] = useState(false)
  const [hasBrake, setHasBrake] = useState(false)
  const [signedName, setSignedName] = useState('')

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setNotice('')
    const found = await getApiClient().lookupReservation(code, email)
    if (!found) {
      setReservation(null)
      setError('No reservation matched both that confirmation code and guest email.')
      return
    }
    setReservation(found)
    setVehicle(found.towCheck?.vehicleYearMakeModel ?? '')
    setHasHitch(found.towCheck?.hasFrameHitch ?? false)
    setHasPin(found.towCheck?.hasSevenPin ?? false)
    setHasBrake(found.towCheck?.hasBrakeController ?? false)
  }

  const handleCheckin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reservation) return
    if (!dlLabel.trim() || !insuranceLabel.trim() || !signedName.trim()) {
      setError('Provide driver license file label, insurance binder label, and typed signature.')
      return
    }
    try {
      const updated = await getApiClient().submitCheckin(reservation.id, {
        email,
        towCheck: {
          hasFrameHitch: hasHitch,
          hasSevenPin: hasPin,
          hasBrakeController: hasBrake,
          vehicleYearMakeModel: vehicle,
        },
        dlFileLabel: dlLabel,
        insuranceFileLabel: insuranceLabel,
        signedByName: signedName,
      })
      setReservation(updated)
      setNotice('Pre-trip check-in verified! Your trailer is ready for pickup/delivery.')
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check-in failed.')
    }
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 className="rvr-display-heading" style={{ margin: '0 0 6px' }}>Pre-Trip Check-In &amp; Orientation</h1>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
          For guest privacy, both your <strong>Reservation Code</strong> and <strong>Guest Email</strong> are required.
        </p>
      </div>

      <form onSubmit={(e) => void handleLookup(e)} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="rvr-form-group" style={{ margin: 0 }}>
          <label htmlFor="ci-code">Reservation Code (e.g. CC-2027-02)</label>
          <input id="ci-code" type="text" value={code} onChange={(e) => setCode(e.target.value)} required />
        </div>
        <div className="rvr-form-group" style={{ margin: 0 }}>
          <label htmlFor="ci-email">Guest Email (e.g. david@example.com)</label>
          <input id="ci-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <button type="submit" className="rvr-btn-teal">Look Up Reservation</button>
      </form>

      {error && <div className="rvr-alert-err" role="alert">{error}</div>}
      {notice && <div className="rvr-alert-ok">{notice}</div>}

      {reservation && (
        <form onSubmit={(e) => void handleCheckin(e)} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0 }}>{reservation.unitNickname} ({reservation.code})</h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rvr-muted)' }}>
            Status: <strong>{reservation.status}</strong> · Dates: {reservation.checkIn} to {reservation.checkOut}
            <br />
            Pickup Window: {BUSINESS_CONFIG.returnWindows.pickup} · Return Window:{' '}
            {reservation.fulfillmentMode === 'delivery' ? BUSINESS_CONFIG.returnWindows.deliveryReturn : BUSINESS_CONFIG.returnWindows.selfTowReturn}
          </p>

          <fieldset style={{ border: '1px solid var(--rvr-slate-border)', borderRadius: 8, padding: 12, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <legend style={{ fontWeight: 700, padding: '0 6px' }}>Tow &amp; Setup Confirmation</legend>
            <input type="text" placeholder="Tow vehicle year/make/model (if self-tow)" value={vehicle} onChange={(e) => setVehicle(e.target.value)} />
            <label><input type="checkbox" checked={hasHitch} onChange={(e) => setHasHitch(e.target.checked)} /> Frame hitch receiver inspected</label>
            <label><input type="checkbox" checked={hasPin} onChange={(e) => setHasPin(e.target.checked)} /> 7-pin connector tested</label>
            <label><input type="checkbox" checked={hasBrake} onChange={(e) => setHasBrake(e.target.checked)} /> Electric brake controller / Curt Echo ready</label>
          </fieldset>

          {/* TODO(review): replace label inputs with short-lived pre-signed private bucket uploads */}
          <div className="rvr-form-group" style={{ margin: 0 }}>
            <label htmlFor="ci-dl">Driver&apos;s License Upload Reference (Private Bucket Scaffold)</label>
            <input id="ci-dl" type="text" placeholder="dl-front-verified.jpg" value={dlLabel} onChange={(e) => setDlLabel(e.target.value)} required />
          </div>
          <div className="rvr-form-group" style={{ margin: 0 }}>
            <label htmlFor="ci-ins">Insurance Binder Upload Reference (Private Bucket Scaffold)</label>
            <input id="ci-ins" type="text" placeholder="auto-binder-2027.pdf" value={insuranceLabel} onChange={(e) => setInsuranceLabel(e.target.value)} required />
          </div>
          <div className="rvr-form-group" style={{ margin: 0 }}>
            <label htmlFor="ci-sig">Digital Signature (Legal Name)</label>
            <input id="ci-sig" type="text" value={signedName} onChange={(e) => setSignedName(e.target.value)} required />
          </div>

          <button type="submit" className="rvr-btn-teal" disabled={reservation.status === 'checked-out'}>
            {reservation.status === 'checked-out' ? 'Check-In Already Complete' : 'Complete Check-In'}
          </button>
        </form>
      )}
    </div>
  )
}
