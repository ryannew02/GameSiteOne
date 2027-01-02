// src/projects/rv-reservations/services/apiFactory.ts — Switches between mockApiClient and httpApiClient

import type { RvApiClient } from './apiContracts.ts'
import { httpApiClient } from './httpApiClient.ts'
import { mockApiClient } from './mockApiClient.ts'

export function getApiClient(): RvApiClient {
  const useReal = (import.meta.env.VITE_USE_REAL_API as string | undefined) === 'true'
  return useReal ? httpApiClient : mockApiClient
}
