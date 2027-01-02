// src/projects/rv-reservations/pages/TermsPage.tsx — Dynamic HTML Terms & Conditions (replaces 20-page PDF)

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { formatCents } from '../services/formatters.ts'

export function TermsPage() {
  const sections: Array<{ id: string; title: string; body: string }> = [
    {
      id: 'age',
      title: '1. Minimum Driver Age & Authorized Drivers',
      body: `Primary renters and additional drivers must be at least ${BUSINESS_CONFIG.minDriverAge} years old with a valid driver's license. Additional drivers incur a ${formatCents(BUSINESS_CONFIG.fees.extraDriverCents)} fee per trip.`,
    },
    {
      id: 'deposit',
      title: '2. Payment Card & Security Deposit',
      body: `Bookings require a ${BUSINESS_CONFIG.pricing.downPaymentPct}% non-refundable down payment at reservation, with the remaining balance due ${BUSINESS_CONFIG.timing.balanceDueDaysPrior} days prior. A refundable ${formatCents(BUSINESS_CONFIG.fees.securityDepositCents)} pre-authorization is placed on a major non-debit credit card ${BUSINESS_CONFIG.timing.depositAuthDaysPrior} days prior to pickup.`,
    },
    {
      id: 'cancellation',
      title: '3. Cancellation Policy',
      body: BUSINESS_CONFIG.cancellationTiers.map((t) => `${t.label}: ${t.notes}`).join(' ') + ' Holiday and special-event bookings are non-refundable.',
    },
    {
      id: 'fees',
      title: '4. Late Returns, Dumping & Change Fees',
      body: `Self-tow returns: ${BUSINESS_CONFIG.returnWindows.selfTowReturn}; Delivered returns: ${BUSINESS_CONFIG.returnWindows.deliveryReturn}. Late returns are billed at ${formatCents(BUSINESS_CONFIG.fees.lateReturnPerHourCents)}/hr (max ${formatCents(BUSINESS_CONFIG.fees.lateReturnMaxPerDayCents)}/day). Reservation changes start at ${formatCents(BUSINESS_CONFIG.fees.changeFeeCents)}.`,
    },
    {
      id: 'pets-smoking',
      title: '5. Pets, Smoking & Vehicle Storage',
      body: `Approved dogs are welcome for ${formatCents(BUSINESS_CONFIG.fees.petFeeCents)}/trip (no cats or exotics). Smoking or unapproved pets carry a ${formatCents(BUSINESS_CONFIG.fees.smokingPenaltyCents)} remediation penalty. Customer vehicle storage is not available at ${BUSINESS_CONFIG.baseCity}.`,
    },
    {
      id: 'winterization',
      title: '6. Oct–Mar Winterization Advisory & Permitted Roads',
      body: 'Renters traveling between October and March acknowledge overnight freeze precautions. Trailers must remain on paved or maintained campground roads; off-grid boondocking requires prior approval (no generators provided).',
    },
    {
      id: 'insurance',
      title: '7. Insurance Requirement',
      body: 'Verified RV rental insurance or an approved tow-vehicle binder is required prior to key release. TODO(review): attach final insurance partner link and downloadable PDF copy.',
    },
  ]

  return (
    <article style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="rvr-display-heading" style={{ margin: 0 }}>Terms &amp; Conditions</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--rvr-muted)' }}>
            {BUSINESS_CONFIG.brandName} · Mobile-friendly HTML summary generated from canonical policy config.
          </p>
        </div>
        <button type="button" className="rvr-btn-teal" onClick={() => window.print()}>
          Print / Save PDF
        </button>
      </div>

      {sections.map((sec) => (
        <section key={sec.id} id={sec.id} className="rvr-ops-panel">
          <h2 style={{ margin: '0 0 6px', fontSize: '1.1rem' }}>{sec.title}</h2>
          <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>{sec.body}</p>
        </section>
      ))}
    </article>
  )
}
