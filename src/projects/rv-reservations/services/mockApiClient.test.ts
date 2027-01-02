// src/projects/rv-reservations/services/mockApiClient.test.ts — Integration tests for mockApiClient ops & CMS

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockApiClient } from './mockApiClient.ts'

function createMemoryLocalStorage(): Storage {
  const store = new Map<string, string>()
  return {
    get length() { return store.size },
    clear() { store.clear() },
    getItem(k: string) { return store.get(k) ?? null },
    key(i: number) { return Array.from(store.keys())[i] ?? null },
    removeItem(k: string) { store.delete(k) },
    setItem(k: string, v: string) { store.set(k, v) },
  }
}

describe('mockApiClient pre-launch ops & CMS', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryLocalStorage())
  })

  it('paginates the 45-unit fleet and returns active units by default', async () => {
    const p1 = await mockApiClient.listUnits({ status: 'active', page: 1, limit: 12 })
    const all = await mockApiClient.listUnits({ status: 'all', page: 1, limit: 100 })
    expect(p1.items).toHaveLength(12)
    expect(p1.total).toBe(41)
    expect(p1.totalPages).toBe(4)
    expect(all.total).toBe(45)
  })

  it('requires both reservation code and guest email for check-in lookup', async () => {
    const wrong = await mockApiClient.lookupReservation('CC-2027-02', 'wrong@example.com')
    const ok = await mockApiClient.lookupReservation('cc-2027-02', 'DAVID@example.com')
    expect(wrong).toBeNull()
    expect(ok?.unitNickname).toBe('Coastal Luxury')
  })

  it('persists inquiries and marks them handled', async () => {
    const created = await mockApiClient.submitInquiry({
      name: 'Taylor',
      email: 'taylor@example.com',
      phone: '813-555-0199',
      topic: 'ocala-wec',
      message: 'Need 2-week delivery to WEC.',
    })
    expect((await mockApiClient.listInquiries()).some((i) => i.id === created.id)).toBe(true)
    const handled = await mockApiClient.markInquiryHandled(created.id, true)
    expect(handled.find((i) => i.id === created.id)?.handled).toBe(true)
  })

  it('persists FAQ and Blog CMS additions and deletions', async () => {
    const faqsAfterAdd = await mockApiClient.saveFaq({
      id: 'faq-custom-1',
      category: 'delivery-wec',
      question: 'Do you set up electric hookups?',
      answer: 'Yes, full hookup setup is included.',
    })
    expect(faqsAfterAdd.some((f) => f.id === 'faq-custom-1')).toBe(true)
    const faqsAfterDel = await mockApiClient.deleteFaq('faq-custom-1')
    expect(faqsAfterDel.some((f) => f.id === 'faq-custom-1')).toBe(false)

    const blogAfterAdd = await mockApiClient.saveBlogPost({
      id: 'blog-custom-1',
      slug: 'test-camp-post',
      title: 'Test Camp Post',
      category: 'Guides',
      publishedAt: '2027-01-02',
      excerpt: 'Short excerpt',
      bodyParagraphs: ['Body'],
      readMinutes: 2,
    })
    expect(blogAfterAdd.some((b) => b.id === 'blog-custom-1')).toBe(true)
    const blogAfterDel = await mockApiClient.deleteBlogPost('blog-custom-1')
    expect(blogAfterDel.some((b) => b.id === 'blog-custom-1')).toBe(false)
  })

  it('persists guest date-change requests and updates reservation dates when approved', async () => {
    const req = await mockApiClient.submitChangeRequest(
      'res-seed-3',
      '2027-08-10',
      '2027-08-14',
      'Shifting vacation one month later',
    )
    expect(req.status).toBe('pending')
    const resolved = await mockApiClient.resolveChangeRequest(req.id, 'approved')
    expect(resolved.status).toBe('approved')
    const updated = (await mockApiClient.listReservations()).find((r) => r.id === 'res-seed-3')
    expect(updated?.checkIn).toBe('2027-08-10')
    expect(updated?.checkOut).toBe('2027-08-14')
  })

  it('saves and lists pre-trip inspection records and date blocks', async () => {
    const insp = await mockApiClient.saveInspection({
      reservationId: 'res-seed-1',
      unitId: 'unit-002',
      phase: 'pre-trip',
      inspectorName: 'Ops Team A',
      items: [{ id: 'ext', label: 'Exterior OK', passed: true, notes: '' }],
      damageNotes: '',
    })
    expect((await mockApiClient.listInspections()).some((i) => i.id === insp.id)).toBe(true)

    const blk = await mockApiClient.addBlockedDate({
      unitId: 'unit-003',
      startDate: '2027-09-01',
      endDate: '2027-09-05',
      reason: 'personal-hold',
      notes: 'Owner trip',
    })
    expect((await mockApiClient.listBlocks()).some((b) => b.id === blk.id)).toBe(true)
    expect((await mockApiClient.deleteBlock(blk.id)).some((b) => b.id === blk.id)).toBe(false)
  })
})
