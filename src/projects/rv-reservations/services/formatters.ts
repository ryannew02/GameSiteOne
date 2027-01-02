// src/projects/rv-reservations/services/formatters.ts — Display labels and currency helpers

import type { TowClass, UnitClass, UnitFeature } from '../typesFleet.ts'

export function formatCents(cents: number): string {
  const sign = cents < 0 ? '-' : ''
  const abs = Math.abs(cents) / 100
  return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatNightlyRate(cents: number): string {
  return `$${Math.round(cents / 100)}/night`
}

export const TOW_CLASS_LABELS: Readonly<Record<TowClass, string>> = {
  'midsize-suv': 'Midsize SUV Towable',
  'half-ton': 'Half-Ton Truck',
  'three-quarter-ton': '3/4-Ton+ Truck',
  'delivery-only': 'Delivery Only (No Tow)',
}

export const UNIT_CLASS_LABELS: Readonly<Record<UnitClass, string>> = {
  'travel-trailer': 'Travel Trailer',
  hybrid: 'Hybrid Trailer',
  bunkhouse: 'Bunkhouse',
  'luxury-trailer': 'Luxury Collection',
  'fifth-wheel': 'Fifth Wheel',
  motorhome: 'Motorhome',
}

export const FEATURE_LABELS: Readonly<Record<UnitFeature, string>> = {
  bunkhouse: 'Bunkhouse',
  'outdoor-kitchen': 'Outdoor Kitchen',
  'slide-out': 'Slide-Out',
  'off-road': 'Off-Road',
  hybrid: 'Hybrid',
  'pet-friendly': 'Pet Friendly',
  solar: 'Solar Prep',
  washer: 'Washer/Dryer',
}
