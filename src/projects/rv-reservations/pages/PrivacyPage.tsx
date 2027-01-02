// src/projects/rv-reservations/pages/PrivacyPage.tsx — Privacy Policy covering Square, forms & DL retention

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'

export function PrivacyPage() {
  return (
    <article style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h1 className="rvr-display-heading" style={{ margin: 0 }}>Privacy Policy</h1>
      <section className="rvr-ops-panel">
        <h2 style={{ margin: '0 0 6px', fontSize: '1.08rem' }}>1. Contact &amp; Quote Inquiries</h2>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
          Information submitted through {BUSINESS_CONFIG.brandName} inquiry forms is used solely to prepare trip quotes,
          confirm delivery feasibility, and answer reservation questions.
        </p>
      </section>
      <section className="rvr-ops-panel">
        <h2 style={{ margin: '0 0 6px', fontSize: '1.08rem' }}>2. Payment Tokenization (Square Business)</h2>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
          Card payments and security-deposit pre-authorizations are tokenized directly by Square. {BUSINESS_CONFIG.brandName}{' '}
          servers never store raw credit-card numbers or CVV codes — only opaque Square payment/card references.
        </p>
      </section>
      <section className="rvr-ops-panel">
        <h2 style={{ margin: '0 0 6px', fontSize: '1.08rem' }}>3. Driver&apos;s License &amp; Insurance Retention</h2>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
          In production, uploaded driver&apos;s licenses and insurance binders reside in a private encrypted object-storage
          bucket accessible only to authorized staff via short-lived signed URLs for the duration required by insurance
          and legal compliance.
        </p>
      </section>
      <section className="rvr-ops-panel">
        <h2 style={{ margin: '0 0 6px', fontSize: '1.08rem' }}>4. Contact for Privacy Requests</h2>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
          Email <a href={`mailto:${BUSINESS_CONFIG.canonicalEmail}`}>{BUSINESS_CONFIG.canonicalEmail}</a> or call{' '}
          <a href={BUSINESS_CONFIG.canonicalPhoneHref}>{BUSINESS_CONFIG.canonicalPhone}</a>.
        </p>
      </section>
    </article>
  )
}
