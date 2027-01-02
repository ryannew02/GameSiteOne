// src/projects/rv-reservations/services/httpApiClient.ts — Production REST fetch stub for standalone API

import type { RvApiClient } from './apiContracts.ts'

// TODO(review): enable after standalone Node/PostgreSQL API is deployed behind HTTPS + CORS
function getBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_BASE_URL as string | undefined
  return (envUrl ?? '').replace(/\/+$/, '')
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const baseUrl = getBaseUrl()
  if (!baseUrl) {
    throw new Error('VITE_API_BASE_URL is not configured for live API mode.')
  }
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(body || `API request failed (${res.status}) for ${path}`)
  }
  return (await res.json()) as T
}

function buildQuery(params: Record<string, string | number | boolean | string[] | undefined>): string {
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue
    qs.set(key, Array.isArray(value) ? value.join(',') : String(value))
  }
  const encoded = qs.toString()
  return encoded ? `?${encoded}` : ''
}

export const httpApiClient: RvApiClient = {
  listUnits(query = {}) {
    const qs = buildQuery({
      search: query.search,
      checkIn: query.checkIn,
      checkOut: query.checkOut,
      guests: query.guests,
      towClass: query.towClass,
      unitClass: query.unitClass,
      features: query.features,
      deliveryOnly: query.deliveryOnly,
      luxuryOnly: query.luxuryOnly,
      maxLengthFt: query.maxLengthFt,
      minPriceCents: query.minPriceCents,
      maxPriceCents: query.maxPriceCents,
      status: query.status,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    })
    return apiRequest(`/api/units${qs}`)
  },
  getUnitBySlug(slug) { return apiRequest(`/api/units/${encodeURIComponent(slug)}`) },
  createQuote(req) { return apiRequest('/api/quotes', { method: 'POST', body: JSON.stringify(req) }) },
  listDeliveryZones() { return apiRequest('/api/delivery-zones') },
  listAddons() { return apiRequest('/api/addons') },
  createReservationHold(req) { return apiRequest('/api/reservations/hold', { method: 'POST', body: JSON.stringify(req) }) },
  payReservation(id, req) { return apiRequest(`/api/reservations/${encodeURIComponent(id)}/pay`, { method: 'POST', body: JSON.stringify(req) }) },
  lookupReservation(code, email) { return apiRequest(`/api/reservations/lookup${buildQuery({ code, email })}`) },
  submitCheckin(id, payload) { return apiRequest(`/api/reservations/${encodeURIComponent(id)}/checkin`, { method: 'POST', body: JSON.stringify(payload) }) },
  submitInquiry(req) { return apiRequest('/api/inquiries', { method: 'POST', body: JSON.stringify(req) }) },
  submitReview(req) { return apiRequest('/api/reviews', { method: 'POST', body: JSON.stringify(req) }) },
  listReviews(unitSlug) { return apiRequest(`/api/reviews${buildQuery({ unitSlug })}`) },
  listBlog() { return apiRequest('/api/blog') },
  listFaqs() { return apiRequest('/api/faqs') },
  listLedger() { return apiRequest('/api/admin/payments/ledger') },
  listReservations() { return apiRequest('/api/admin/reservations') },
  listMaintenanceTasks() { return apiRequest('/api/admin/maintenance') },
  toggleMaintenanceTask(taskId) { return apiRequest(`/api/admin/maintenance/${encodeURIComponent(taskId)}/toggle`, { method: 'POST' }) },
  saveUnit(unit) { return apiRequest('/api/admin/units', { method: 'POST', body: JSON.stringify(unit) }) },
  bulkUpdateRates(req) { return apiRequest('/api/admin/units/bulk-rates', { method: 'POST', body: JSON.stringify(req) }) },
  addBlockedDate(block) { return apiRequest(`/api/admin/units/${encodeURIComponent(block.unitId)}/blocks`, { method: 'POST', body: JSON.stringify(block) }) },
  getAdminCalendar() { return apiRequest('/api/admin/calendar') },
  getDispatchSchedule() { return apiRequest('/api/admin/dispatch') },
  refundReservation(id, amountCents, reason) { return apiRequest(`/api/admin/reservations/${encodeURIComponent(id)}/refund`, { method: 'POST', body: JSON.stringify({ amountCents, reason }) }) },
  triggerDepositHold(id) { return apiRequest(`/api/admin/reservations/${encodeURIComponent(id)}/deposit-hold`, { method: 'POST' }) },
  saveInspection(record) { return apiRequest('/api/admin/inspections', { method: 'POST', body: JSON.stringify(record) }) },
  getKpiReport() { return apiRequest('/api/admin/reports') },
}
