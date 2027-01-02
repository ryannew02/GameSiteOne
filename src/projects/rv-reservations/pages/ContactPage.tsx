// src/projects/rv-reservations/pages/ContactPage.tsx — Canonical NAP & quote inquiry form

import { useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { getApiClient } from '../services/apiFactory.ts'
import type { InquiryTopic } from '../typesBooking.ts'

export function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [topic, setTopic] = useState<InquiryTopic>('general')
  const [preferredDates, setPreferredDates] = useState('')
  const [message, setMessage] = useState('')
  const [submittedId, setSubmittedId] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email, and message.')
      return
    }
    setError('')
    const saved = await getApiClient().submitInquiry({
      name,
      email,
      phone,
      topic,
      preferredDates: preferredDates || undefined,
      message,
    })
    setSubmittedId(saved.id)
    setMessage('')
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 24, alignItems: 'start' }}>
      <section className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 className="rvr-display-heading" style={{ margin: 0 }}>Contact {BUSINESS_CONFIG.brandName}</h1>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>{BUSINESS_CONFIG.serviceAreaSummary}</p>
        <p style={{ margin: 0 }}>
          <strong>Phone:</strong>{' '}
          <a href={BUSINESS_CONFIG.canonicalPhoneHref} style={{ color: 'var(--rvr-teal-700)', fontWeight: 700 }}>
            {BUSINESS_CONFIG.canonicalPhone}
          </a>
        </p>
        <p style={{ margin: 0 }}>
          <strong>Email:</strong>{' '}
          <a href={`mailto:${BUSINESS_CONFIG.canonicalEmail}`} style={{ color: 'var(--rvr-teal-700)' }}>
            {BUSINESS_CONFIG.canonicalEmail}
          </a>
        </p>
        <p style={{ margin: 0 }}><strong>Base Location:</strong> {BUSINESS_CONFIG.baseCity} (No customer vehicle storage on site)</p>
        <p style={{ margin: 0 }}><strong>Pickup Hours:</strong> {BUSINESS_CONFIG.pickupHours}</p>
        <div className="rvr-alert-ok" style={{ marginTop: 8 }}>
          <strong>Ocala / World Equestrian Center (WEC):</strong> Ask about multi-week or monthly horse-show stays —
          delivery is FREE for {BUSINESS_CONFIG.discounts.ocalaFreeDeliveryMinNights}+ nights!
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 6 }}>
          <a href={BUSINESS_CONFIG.social.facebookUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--rvr-teal-700)' }}>Facebook</a>
          <a href={BUSINESS_CONFIG.social.instagramUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--rvr-teal-700)' }}>Instagram</a>
          <a href={BUSINESS_CONFIG.social.googleReviewsUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--rvr-teal-700)' }}>Google Profile</a>
        </div>
      </section>

      <form onSubmit={(e) => void handleSubmit(e)} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>Send a Question or Quote Request</h2>
        {error && <div className="rvr-alert-err" role="alert">{error}</div>}
        {submittedId && (
          <div className="rvr-alert-ok">
            Inquiry received (ref <code>{submittedId}</code>). Our team will reply shortly.
          </div>
        )}
        <div className="rvr-form-group" style={{ margin: 0 }}>
          <label htmlFor="cnt-topic">Topic</label>
          <select id="cnt-topic" value={topic} onChange={(e) => setTopic(e.target.value as InquiryTopic)}>
            <option value="general">General Question</option>
            <option value="delivery-quote">Custom Delivery Quote</option>
            <option value="ocala-wec">Ocala WEC / Long-Term Stay</option>
            <option value="boondocking">Boondocking / Dry Camping Approval</option>
            <option value="hero-discount">Military / First Responder / Hero Discount</option>
          </select>
        </div>
        <div className="rvr-form-group" style={{ margin: 0 }}><label htmlFor="cnt-name">Name</label><input id="cnt-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="rvr-form-group" style={{ margin: 0 }}><label htmlFor="cnt-email">Email</label><input id="cnt-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="rvr-form-group" style={{ margin: 0 }}><label htmlFor="cnt-phone">Phone</label><input id="cnt-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <div className="rvr-form-group" style={{ margin: 0 }}><label htmlFor="cnt-dates">Preferred Dates (optional)</label><input id="cnt-dates" type="text" placeholder="e.g. Feb 10–24, 2027" value={preferredDates} onChange={(e) => setPreferredDates(e.target.value)} /></div>
        <div className="rvr-form-group" style={{ margin: 0 }}><label htmlFor="cnt-msg">Message</label><textarea id="cnt-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required /></div>
        <button type="submit" className="rvr-btn-teal">Submit Inquiry</button>
      </form>
    </div>
  )
}
