// src/projects/rv-reservations/components/SquareCardForm.tsx — Square Web Payments SDK sandbox scaffold

import { useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { formatCents } from '../services/formatters.ts'

interface SquareCardFormProps {
  downPaymentCents: number
  balanceDueCents: number
  securityDepositCents: number
  depositRequiresRefresh: boolean
  submitting: boolean
  onSubmitToken: (token: 'tok_ok' | 'tok_decline') => void
}

// TODO(review): mount real @square/web-sdk card element & Apple Pay / Google Pay buttons
export function SquareCardForm({
  downPaymentCents,
  balanceDueCents,
  securityDepositCents,
  depositRequiresRefresh,
  submitting,
  onSubmitToken,
}: SquareCardFormProps) {
  const [simMode, setSimMode] = useState<'tok_ok' | 'tok_decline'>('tok_ok')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmitToken(simMode)
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: '#f8fafc',
        border: '1px solid var(--rvr-slate-border)',
        borderRadius: 12,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Step 5: Payment (Square Sandbox)</h2>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <strong>Square Business Checkout (Sandbox Mock)</strong>
        <span className="rvr-tow-badge">No raw card numbers stored</span>
      </div>

      <div style={{ fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Non-refundable down payment due today</span>
          <strong>{formatCents(downPaymentCents)}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Remaining balance ({BUSINESS_CONFIG.timing.balanceDueDaysPrior} days prior)</span>
          <span>{formatCents(balanceDueCents)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Security deposit pre-auth ({BUSINESS_CONFIG.timing.depositAuthDaysPrior} days prior, non-debit card)</span>
          <span>{formatCents(securityDepositCents)}</span>
        </div>
      </div>

      {depositRequiresRefresh && (
        <div className="rvr-alert-warn">
          This trip exceeds Square&apos;s standard {BUSINESS_CONFIG.timing.maxDepositAuthStayNights}-day authorization window.
          Our team will refresh the pre-authorization or collect a refundable deposit charge before departure.
        </div>
      )}

      <fieldset style={{ border: '1px dashed #94a3b8', borderRadius: 8, padding: 12, margin: 0 }}>
        <legend style={{ fontSize: '0.8rem', fontWeight: 700, padding: '0 6px' }}>
          Sandbox Token Simulator
        </legend>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, fontSize: '0.9rem' }}>
          <input
            type="radio"
            name="sq-token"
            checked={simMode === 'tok_ok'}
            onChange={() => setSimMode('tok_ok')}
          />
          Approve test card (<code>tok_ok</code> · VISA •••• 4242)
        </label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.9rem' }}>
          <input
            type="radio"
            name="sq-token"
            checked={simMode === 'tok_decline'}
            onChange={() => setSimMode('tok_decline')}
          />
          Simulate declined card (<code>tok_decline</code> · •••• 0002)
        </label>
      </fieldset>

      <button type="submit" className="rvr-btn-teal" disabled={submitting}>
        {submitting ? 'Processing Square Sandbox Charge…' : `Pay Down Payment (${formatCents(downPaymentCents)})`}
      </button>
    </form>
  )
}
