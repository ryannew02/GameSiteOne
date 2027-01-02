// src/projects/rv-reservations/components/AdminPaymentsConsole.tsx — Square ledger, holds & refunds console

import { useEffect, useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { getNightsBetween } from '../dateUtils.ts'
import type { FleetReservationRecord } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { formatCents } from '../services/formatters.ts'
import { mockSquareAdapter } from '../services/paymentAdapter.ts'
import type { PaymentLedgerEntry } from '../typesBooking.ts'

export function AdminPaymentsConsole() {
  const [reservations, setReservations] = useState<FleetReservationRecord[]>([])
  const [ledger, setLedger] = useState<PaymentLedgerEntry[]>([])
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const refresh = async () => {
    const api = getApiClient()
    const [r, l] = await Promise.all([api.listReservations(), api.listLedger()])
    setReservations(r)
    setLedger(l)
  }

  useEffect(() => {
    let active = true
    const api = getApiClient()
    void Promise.all([api.listReservations(), api.listLedger()]).then(([r, l]) => {
      if (!active) return
      setReservations(r)
      setLedger(l)
    })
    return () => { active = false }
  }, [])

  const runAction = async (fn: () => Promise<string>) => {
    setError('')
    try {
      const msg = await fn()
      setNotice(msg)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {notice && <div className="rvr-alert-ok">{notice}</div>}
      {error && <div className="rvr-alert-err" role="alert">{error}</div>}

      <section className="rvr-ops-panel">
        <h2 style={{ margin: '0 0 10px' }}>Upcoming 14-Day Balances &amp; 3-Day Deposit Pre-Auth Queue</h2>
        <div className="rvr-gantt-wrap">
          <table className="rvr-ops-table">
            <thead>
              <tr><th>Code</th><th>Guest / Unit</th><th>Dates</th><th>Balance Due</th><th>Deposit Alert</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {reservations.map((r) => {
                const nights = getNightsBetween(r.checkIn, r.checkOut)
                const longStay = nights > BUSINESS_CONFIG.timing.maxDepositAuthStayNights
                return (
                  <tr key={r.id}>
                    <td><strong>{r.code}</strong></td>
                    <td>{r.guestName}<br /><span style={{ fontSize: '0.78rem', color: 'var(--rvr-muted)' }}>{r.unitNickname}</span></td>
                    <td>{r.checkIn} → {r.checkOut} ({nights}n)</td>
                    <td>{formatCents(r.balanceDueCents)}</td>
                    <td>
                      {longStay
                        ? <span className="rvr-alert-warn" style={{ padding: '2px 6px', fontSize: '0.76rem' }}>&gt;7d auth expiry risk</span>
                        : <span className="rvr-tow-badge">Standard hold</span>}
                    </td>
                    <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="rvr-btn-teal"
                        onClick={() => void runAction(async () => {
                          const out = await getApiClient().triggerDepositHold(r.id)
                          return `Deposit hold ${out.entry.squarePaymentId} authorized.${out.warning ? ` Note: ${out.warning}` : ''}`
                        })}
                      >
                        Trigger Hold
                      </button>
                      <button
                        type="button"
                        className="rvr-btn rvr-btn--ghost rvr-btn--sm"
                        onClick={() => void runAction(async () => {
                          const ref = await getApiClient().refundReservation(r.id, Math.max(100, r.downPaymentCents), 'Admin manual refund')
                          return `Refund ${ref.squarePaymentId} issued for ${formatCents(ref.amountCents)}.`
                        })}
                      >
                        Issue Refund
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rvr-ops-panel">
        <h2 style={{ margin: '0 0 10px' }}>Square Sandbox Ledger ({ledger.length})</h2>
        {ledger.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>No ledger entries yet — trigger a hold above or complete a checkout.</p>
        ) : (
          <div className="rvr-gantt-wrap">
            <table className="rvr-ops-table">
              <thead>
                <tr><th>ID</th><th>Kind</th><th>Status</th><th>Amount</th><th>Controls</th></tr>
              </thead>
              <tbody>
                {ledger.map((e) => (
                  <tr key={e.id}>
                    <td><code>{e.squarePaymentId}</code></td>
                    <td>{e.kind}</td>
                    <td><span className="rvr-tow-badge">{e.status}</span></td>
                    <td>{formatCents(e.amountCents)}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      {e.status === 'authorized' && (
                        <>
                          <button
                            type="button"
                            className="rvr-btn-teal"
                            onClick={() => void runAction(async () => {
                              const res = await mockSquareAdapter.captureAuthorization(e.squarePaymentId, e.amountCents, `cap-${e.id}-${Date.now()}`)
                              if (!res.ok) throw new Error(res.error)
                              return `Captured ${e.squarePaymentId}.`
                            })}
                          >
                            Capture
                          </button>
                          <button
                            type="button"
                            className="rvr-btn rvr-btn--ghost rvr-btn--sm"
                            onClick={() => void runAction(async () => {
                              const res = await mockSquareAdapter.voidAuthorization(e.squarePaymentId, `void-${e.id}-${Date.now()}`)
                              if (!res.ok) throw new Error(res.error)
                              return `Voided ${e.squarePaymentId}.`
                            })}
                          >
                            Void
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
