// src/projects/rv-reservations/services/mockApiCmsOps.ts — CMS, inquiries, change requests, blocks & inspections persistence

import { BLOG_SEED } from '../data/blogSeed.ts'
import { FAQ_SEED, REVIEWS_SEED, type SeedReviewItem } from '../data/contentSeed.ts'
import { getNightsBetween } from '../dateUtils.ts'
import { readScopedJson, writeScopedJson } from '../storage.ts'
import type { BlockedDateRange } from '../typesFleet.ts'
import type { BookingStatus, CmsBlogPost, CmsFaqItem, InquiryRecord, InspectionRecord } from '../typesBooking.ts'
import type { ChangeRequestRecord, FleetReservationRecord } from './apiContracts.ts'
import { getMockBlocks, getMockRes, MOCK_KEYS } from './mockApiAdminOps.ts'

const CMS_KEYS = {
  faqs: 'rvr_fleet45_faqs',
  blog: 'rvr_fleet45_blog',
  changeRequests: 'rvr_fleet45_change_requests',
} as const

export type StoredInquiry = InquiryRecord & { handled?: boolean }

export function getMockFaqs(): CmsFaqItem[] {
  return readScopedJson<CmsFaqItem[]>(CMS_KEYS.faqs, FAQ_SEED)
}

export async function saveMockFaq(faq: CmsFaqItem): Promise<CmsFaqItem[]> {
  const list = getMockFaqs()
  const idx = list.findIndex((item) => item.id === faq.id)
  if (idx >= 0) list[idx] = faq
  else list.unshift(faq)
  writeScopedJson(CMS_KEYS.faqs, list)
  return list
}

export async function deleteMockFaq(id: string): Promise<CmsFaqItem[]> {
  const next = getMockFaqs().filter((item) => item.id !== id)
  writeScopedJson(CMS_KEYS.faqs, next)
  return next
}

export function getMockBlog(): CmsBlogPost[] {
  return readScopedJson<CmsBlogPost[]>(CMS_KEYS.blog, BLOG_SEED)
}

export async function saveMockBlogPost(post: CmsBlogPost): Promise<CmsBlogPost[]> {
  const list = getMockBlog()
  const idx = list.findIndex((item) => item.id === post.id)
  if (idx >= 0) list[idx] = post
  else list.unshift(post)
  writeScopedJson(CMS_KEYS.blog, list)
  return list
}

export async function deleteMockBlogPost(id: string): Promise<CmsBlogPost[]> {
  const next = getMockBlog().filter((item) => item.id !== id)
  writeScopedJson(CMS_KEYS.blog, next)
  return next
}

export async function deleteMockReview(id: string): Promise<SeedReviewItem[]> {
  const list = readScopedJson<SeedReviewItem[]>(MOCK_KEYS.reviews, REVIEWS_SEED).filter((r) => r.id !== id)
  writeScopedJson(MOCK_KEYS.reviews, list)
  return list
}

export async function listMockInquiries(): Promise<StoredInquiry[]> {
  return readScopedJson<StoredInquiry[]>(MOCK_KEYS.inquiries, [])
}

export async function markMockInquiryHandled(id: string, handled: boolean): Promise<StoredInquiry[]> {
  const next = readScopedJson<StoredInquiry[]>(MOCK_KEYS.inquiries, []).map((inq) =>
    inq.id === id ? { ...inq, handled } : inq,
  )
  writeScopedJson(MOCK_KEYS.inquiries, next)
  return next
}

export async function submitMockChangeRequest(
  reservationId: string,
  desiredCheckIn: string,
  desiredCheckOut: string,
  note: string,
): Promise<ChangeRequestRecord> {
  if (getNightsBetween(desiredCheckIn, desiredCheckOut) <= 0) {
    throw new Error('Requested check-out date must be after check-in date.')
  }
  const target = getMockRes().find((r) => r.id === reservationId)
  if (!target) throw new Error('Reservation not found.')
  const list = readScopedJson<ChangeRequestRecord[]>(CMS_KEYS.changeRequests, [])
  const created: ChangeRequestRecord = {
    id: `chg-${Date.now()}`,
    reservationId: target.id,
    reservationCode: target.code,
    guestEmail: target.guestEmail,
    desiredCheckIn,
    desiredCheckOut,
    note: note.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  list.unshift(created)
  writeScopedJson(CMS_KEYS.changeRequests, list)
  return created
}

export async function listMockChangeRequests(guestEmail?: string): Promise<ChangeRequestRecord[]> {
  const list = readScopedJson<ChangeRequestRecord[]>(CMS_KEYS.changeRequests, [])
  if (!guestEmail) return list
  const email = guestEmail.trim().toLowerCase()
  return list.filter((item) => item.guestEmail.toLowerCase() === email)
}

export async function resolveMockChangeRequest(
  id: string,
  status: 'approved' | 'declined',
): Promise<ChangeRequestRecord> {
  const list = readScopedJson<ChangeRequestRecord[]>(CMS_KEYS.changeRequests, [])
  const target = list.find((item) => item.id === id)
  if (!target) throw new Error('Change request not found.')
  target.status = status
  writeScopedJson(CMS_KEYS.changeRequests, list)

  if (status === 'approved') {
    const reservations = getMockRes()
    const res = reservations.find((r) => r.id === target.reservationId)
    if (res) {
      res.checkIn = target.desiredCheckIn
      res.checkOut = target.desiredCheckOut
      writeScopedJson(MOCK_KEYS.reservations, reservations)
    }
  }
  return target
}

export async function updateMockReservationStatus(
  id: string,
  status: BookingStatus,
): Promise<FleetReservationRecord> {
  const reservations = getMockRes()
  const target = reservations.find((r) => r.id === id)
  if (!target) throw new Error('Reservation not found.')
  target.status = status
  writeScopedJson(MOCK_KEYS.reservations, reservations)
  return target
}

export async function listMockBlocks(): Promise<BlockedDateRange[]> {
  return getMockBlocks()
}

export async function deleteMockBlock(id: string): Promise<BlockedDateRange[]> {
  const next = getMockBlocks().filter((b) => b.id !== id)
  writeScopedJson(MOCK_KEYS.blocks, next)
  return next
}

export async function listMockInspections(): Promise<InspectionRecord[]> {
  return readScopedJson<InspectionRecord[]>(MOCK_KEYS.inspections, [])
}
