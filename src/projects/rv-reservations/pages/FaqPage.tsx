// src/projects/rv-reservations/pages/FaqPage.tsx — Searchable categorized FAQ accordion with photo header

import { useEffect, useMemo, useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { FAQ_SEED } from '../data/contentSeed.ts'
import { SITE_PHOTOS } from '../data/photoBank.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { navigate } from '../store.ts'
import type { CmsFaqItem } from '../typesBooking.ts'

const CATEGORIES: ReadonlyArray<{ id: CmsFaqItem['category'] | 'all'; label: string }> = [
  { id: 'all', label: 'All Topics' },
  { id: 'booking-discounts', label: 'Booking & Discounts' },
  { id: 'towing-brakes', label: 'Towing & Brakes' },
  { id: 'delivery-wec', label: 'Delivery & Ocala WEC' },
  { id: 'included-addons', label: 'Included Gear' },
  { id: 'pets-boondocking', label: 'Pets & Boondocking' },
  { id: 'pickup-cancellation', label: 'Pickup & Cancellation' },
]

export function FaqPage() {
  const [faqs, setFaqs] = useState<CmsFaqItem[]>(FAQ_SEED)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CmsFaqItem['category'] | 'all'>('all')

  useEffect(() => {
    let active = true
    void getApiClient().listFaqs().then((list) => {
      if (active) setFaqs(list)
    })
    return () => { active = false }
  }, [])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return faqs.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!term) return true
      return item.question.toLowerCase().includes(term) || item.answer.toLowerCase().includes(term)
    })
  }, [faqs, search, category])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 920, margin: '0 auto' }}>
      <section className="rvr-photo-banner">
        <img src={SITE_PHOTOS.storyJeepOak} alt="SUV hitched to a travel trailer beneath Spanish-moss oak trees" />
        <div className="rvr-photo-banner-scrim" aria-hidden="true" />
        <div className="rvr-photo-banner-body">
          <p className="rvr-eyebrow" style={{ color: '#f8d8b2' }}>Straight Answers</p>
          <h1 className="rvr-display-heading" style={{ color: '#fffdf9', margin: '0 0 8px' }}>Frequently Asked Questions</h1>
          <p style={{ margin: 0, color: '#ede5d8' }}>
            Everything you need to know about towing, brake controllers, Ocala / WEC delivery, pets, and cancellations.
          </p>
        </div>
      </section>

      <input
        className="rvr-control"
        type="search"
        aria-label="Search FAQs"
        placeholder="Search e.g. brake controller, Ocala, pets, cancellation..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={category === c.id ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'}
            onClick={() => setCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map((item) => (
          <details key={item.id} className="rvr-ops-panel" style={{ padding: 15, background: 'var(--rvr-ivory)' }}>
            <summary style={{ fontWeight: 700, cursor: 'pointer', color: 'var(--rvr-bark-900)' }}>{item.question}</summary>
            <p style={{ margin: '10px 0 0', color: 'var(--rvr-muted)', lineHeight: 1.6 }}>{item.answer}</p>
          </details>
        ))}
        {filtered.length === 0 && <p style={{ color: 'var(--rvr-muted)' }}>No matching FAQ entries.</p>}
      </div>

      <div className="rvr-alert-warn">
        <strong>Need a Bluetooth Brake Controller?</strong> All self-tow trips require electric brakes. If your vehicle
        is not pre-wired, add our <strong>Curt Echo Bluetooth controller</strong> for{' '}
        ${(BUSINESS_CONFIG.fees.brakeControllerCents / 100).toFixed(0)}/trip at checkout.
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <button type="button" className="rvr-btn-amber" onClick={() => navigate('contact')}>Still Have Questions? Contact Us</button>
        <button type="button" className="rvr-btn rvr-btn--ghost" onClick={() => navigate('search')}>Browse Fleet</button>
      </div>
    </div>
  )
}
