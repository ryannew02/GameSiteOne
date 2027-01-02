// src/projects/rv-reservations/components/AdminCmsPanel.tsx — Inquiries inbox, FAQ, Blog & Review CMS editors

import { useEffect, useState } from 'react'
import { getApiClient } from '../services/apiFactory.ts'
import type { CmsBlogPost, CmsFaqItem, InquiryRecord } from '../typesBooking.ts'

type CmsTab = 'inquiries' | 'faqs' | 'blog'

export function AdminCmsPanel() {
  const [tab, setTab] = useState<CmsTab>('inquiries')
  const [inquiries, setInquiries] = useState<Array<InquiryRecord & { handled?: boolean }>>([])
  const [faqs, setFaqs] = useState<CmsFaqItem[]>([])
  const [blog, setBlog] = useState<CmsBlogPost[]>([])

  const [faqQ, setFaqQ] = useState('')
  const [faqA, setFaqA] = useState('')
  const [faqCat, setFaqCat] = useState<CmsFaqItem['category']>('booking-discounts')

  const [postTitle, setPostTitle] = useState('')
  const [postCat, setPostCat] = useState('Trip Notes')
  const [postExcerpt, setPostExcerpt] = useState('')

  useEffect(() => {
    let active = true
    const api = getApiClient()
    void Promise.all([api.listInquiries(), api.listFaqs(), api.listBlog()]).then(([inq, f, b]) => {
      if (!active) return
      setInquiries(inq)
      setFaqs(f)
      setBlog(b)
    })
    return () => { active = false }
  }, [])

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!faqQ.trim() || !faqA.trim()) return
    const next = await getApiClient().saveFaq({
      id: `faq-${Date.now()}`, category: faqCat, question: faqQ.trim(), answer: faqA.trim(),
    })
    setFaqs(next)
    setFaqQ('')
    setFaqA('')
  }

  const handleAddPost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!postTitle.trim() || !postExcerpt.trim()) return
    const slug = postTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const next = await getApiClient().saveBlogPost({
      id: `blog-${Date.now()}`, slug, title: postTitle.trim(), category: postCat.trim() || 'Guides',
      publishedAt: new Date().toISOString().slice(0, 10), readMinutes: 4,
      excerpt: postExcerpt.trim(), bodyParagraphs: [postExcerpt.trim()],
    })
    setBlog(next)
    setPostTitle('')
    setPostExcerpt('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" className={tab === 'inquiries' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'} onClick={() => setTab('inquiries')}>
          Inquiries ({inquiries.filter((i) => !i.handled).length} open)
        </button>
        <button type="button" className={tab === 'faqs' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'} onClick={() => setTab('faqs')}>
          FAQs ({faqs.length})
        </button>
        <button type="button" className={tab === 'blog' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'} onClick={() => setTab('blog')}>
          Blog ({blog.length})
        </button>
      </div>

      {tab === 'inquiries' && (
        <div className="rvr-ops-panel">
          {inquiries.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>No Contact/WEC inquiries yet. Submit one from the Contact page to see it here.</p>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="rvr-line-row" style={{ borderBottom: '1px solid #f1f5f9', padding: '8px 0', flexWrap: 'wrap' }}>
                <div>
                  <strong>{inq.name}</strong> ({inq.email}) · <span className="rvr-tow-badge">{inq.topic}</span>
                  <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--rvr-muted)' }}>{inq.message}</p>
                </div>
                <button
                  type="button"
                  className={inq.handled ? 'rvr-btn rvr-btn--ghost rvr-btn--sm' : 'rvr-btn-teal'}
                  onClick={() => void getApiClient().markInquiryHandled(inq.id, !inq.handled).then(setInquiries)}
                >
                  {inq.handled ? 'Reopen' : 'Mark Handled'}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'faqs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <form onSubmit={(e) => void handleAddFaq(e)} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <select className="rvr-control" value={faqCat} onChange={(e) => setFaqCat(e.target.value as CmsFaqItem['category'])}>
              <option value="booking-discounts">Booking &amp; Discounts</option>
              <option value="towing-brakes">Towing &amp; Brakes</option>
              <option value="delivery-wec">Delivery &amp; WEC</option>
              <option value="included-addons">Included Gear</option>
              <option value="pets-boondocking">Pets &amp; Boondocking</option>
              <option value="pickup-cancellation">Pickup &amp; Cancellation</option>
            </select>
            <input className="rvr-control" placeholder="New FAQ question" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} required />
            <textarea className="rvr-control" rows={2} placeholder="Answer" value={faqA} onChange={(e) => setFaqA(e.target.value)} required />
            <button type="submit" className="rvr-btn-teal" style={{ alignSelf: 'flex-start' }}>Add FAQ</button>
          </form>
          <div className="rvr-ops-panel">
            {faqs.map((f) => (
              <div key={f.id} className="rvr-line-row" style={{ borderBottom: '1px solid #f1f5f9', padding: '6px 0' }}>
                <span><strong>{f.question}</strong></span>
                <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => void getApiClient().deleteFaq(f.id).then(setFaqs)}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'blog' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <form onSubmit={(e) => void handleAddPost(e)} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input className="rvr-control" placeholder="Blog post title" value={postTitle} onChange={(e) => setPostTitle(e.target.value)} required />
            <input className="rvr-control" placeholder="Category (e.g. Ocala / WEC)" value={postCat} onChange={(e) => setPostCat(e.target.value)} />
            <textarea className="rvr-control" rows={2} placeholder="Excerpt / body" value={postExcerpt} onChange={(e) => setPostExcerpt(e.target.value)} required />
            <button type="submit" className="rvr-btn-teal" style={{ alignSelf: 'flex-start' }}>Publish Post</button>
          </form>
          <div className="rvr-ops-panel">
            {blog.map((b) => (
              <div key={b.id} className="rvr-line-row" style={{ borderBottom: '1px solid #f1f5f9', padding: '6px 0' }}>
                <span><strong>{b.title}</strong> ({b.publishedAt})</span>
                <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => void getApiClient().deleteBlogPost(b.id).then(setBlog)}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
