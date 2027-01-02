// src/projects/rv-reservations/auth.ts — Demo client-side password hashing (not production security)

/**
 * Deterministic salted hash so demo passwords are never stored in plaintext.
 * NOTE: Client-side auth is for demo UX only; use a real backend for production.
 */
export function hashDemoPassword(email: string, password: string): string {
  const normalized = `${email.trim().toLowerCase()}:${password}`
  let h1 = 0xdeadbeef ^ normalized.length
  let h2 = 0x41c6ce57 ^ normalized.length
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0')
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0')
  return `demo_${hex2}${hex1}`
}
