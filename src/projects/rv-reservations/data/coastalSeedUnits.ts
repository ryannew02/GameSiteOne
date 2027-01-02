// src/projects/rv-reservations/data/coastalSeedUnits.ts — 11 real Coastal Campers seed trailers

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import type { FleetUnit, TowClass, UnitClass, UnitFeature } from '../typesFleet.ts'
import { SEED_UNIT_PHOTOS } from './photoBank.ts'

interface SeedInput {
  idx: number
  slug: string
  nickname: string
  year: number
  make: string
  model: string
  unitClass: UnitClass
  towClass: TowClass
  rateCents: number
  lengthFt: number
  dryLbs: number
  gvwrLbs: number
  hitchLbs: number
  sleeps: number
  slideOuts: number
  features: UnitFeature[]
  gradient: string
  summary: string
  wheelbaseLegacyId?: string
  featured?: boolean
  luxuryCollection?: boolean
}

const DEFAULT_GEAR = [
  'Fresh water & heated sewer hoses',
  '30-amp power cord + surge protector',
  'Leveling blocks & wheel chocks',
  'Basic kitchenware, cookware & coffee maker',
  '4 folding camp chairs & outdoor mat',
]

function makeUnit(s: SeedInput): FleetUnit {
  const id = `unit-${String(s.idx).padStart(3, '0')}`
  const photos = SEED_UNIT_PHOTOS[id]
  return {
    id,
    slug: s.slug,
    nickname: s.nickname,
    make: s.make,
    model: s.model,
    year: s.year,
    vinPlaceholder: `TODO-VIN-${String(s.idx).padStart(3, '0')}`,
    platePlaceholder: `FL-CC${String(s.idx).padStart(2, '0')}`,
    status: 'active',
    unitClass: s.unitClass,
    baseNightlyRateCents: s.rateCents,
    minNights: 2,
    deliveryMinNights: 3,
    turnaroundBufferDays: 1,
    securityDepositCents: BUSINESS_CONFIG.fees.securityDepositCents,
    specs: {
      lengthFt: s.lengthFt,
      widthFt: s.towClass === 'midsize-suv' ? 7 : 8,
      dryWeightLbs: s.dryLbs,
      gvwrLbs: s.gvwrLbs,
      hitchWeightLbs: s.hitchLbs,
      sleeps: s.sleeps,
      slideOuts: s.slideOuts,
      freshGal: 31 + (s.idx % 4) * 8,
      grayGal: 25 + (s.idx % 3) * 10,
      blackGal: 25 + (s.idx % 3) * 5,
      towClass: s.towClass,
      features: s.features,
    },
    media: [
      {
        id: `${id}-m1`,
        url: photos?.primary ?? '',
        caption: `${s.nickname} — Exterior View`,
        alt: photos?.primaryAlt ?? `${s.year} ${s.make} ${s.model} travel trailer named ${s.nickname}`,
        isPrimary: true,
        placeholderGradient: s.gradient,
      },
      {
        id: `${id}-m2`,
        url: photos?.secondary ?? '',
        caption: `${s.nickname} — Inside & Camp Life`,
        alt: photos?.secondaryAlt ?? `Interior layout inside ${s.nickname}`,
        isPrimary: false,
        placeholderGradient: 'linear-gradient(135deg, #2d4a34, #383129)',
      },
      ...(photos?.extra ?? []).map((ex, i) => ({
        id: `${id}-m${i + 3}`,
        url: ex.url,
        caption: `${s.nickname} — ${ex.caption}`,
        alt: ex.alt,
        isPrimary: false,
        placeholderGradient: s.gradient,
      })),
    ],
    floorPlanId: s.unitClass === 'bunkhouse' ? 'bunk-22' : s.luxuryCollection ? 'lux-26' : 'compact-18',
    featured: Boolean(s.featured),
    luxuryCollection: s.luxuryCollection,
    wheelbaseLegacyId: s.wheelbaseLegacyId,
    summary: s.summary,
    includedGear: DEFAULT_GEAR,
  }
}

// TODO(review): verify exact weights, rates, tank specs, and real photos with owner
export const COASTAL_SEED_UNITS: FleetUnit[] = [
  makeUnit({
    idx: 1, slug: 'coastal-comfort', nickname: 'Coastal Comfort', year: 2018, make: 'Forest River',
    model: 'Salem Bunkhouse', unitClass: 'bunkhouse', towClass: 'half-ton', rateCents: 13500,
    lengthFt: 26, dryLbs: 4850, gvwrLbs: 6900, hitchLbs: 540, sleeps: 6, slideOuts: 1,
    features: ['bunkhouse', 'slide-out', 'pet-friendly'], wheelbaseLegacyId: '281593', featured: true,
    gradient: 'linear-gradient(135deg, #0f766e, #1e3a5f)',
    summary: 'Spacious family bunkhouse with a private queen front bed and generous storage.',
  }),
  makeUnit({
    idx: 2, slug: 'coastal-oasis', nickname: 'Coastal Oasis', year: 2019, make: 'Winnebago',
    model: 'Micro Minnie Bunkhouse', unitClass: 'bunkhouse', towClass: 'half-ton', rateCents: 14500,
    lengthFt: 25, dryLbs: 3980, gvwrLbs: 5500, hitchLbs: 460, sleeps: 5, slideOuts: 1,
    features: ['bunkhouse', 'slide-out', 'pet-friendly'], wheelbaseLegacyId: '219005', featured: true,
    gradient: 'linear-gradient(135deg, #0d9488, #0f172a)',
    summary: 'Popular narrow-body bunkhouse easy to maneuver into Florida state park pads.',
  }),
  makeUnit({
    idx: 3, slug: 'wandering-wolf', nickname: 'Wandering Wolf', year: 2021, make: 'Forest River',
    model: 'Cherokee Wolf Pup', unitClass: 'travel-trailer', towClass: 'midsize-suv', rateCents: 12000,
    lengthFt: 21, dryLbs: 3350, gvwrLbs: 4990, hitchLbs: 380, sleeps: 4, slideOuts: 0,
    features: ['bunkhouse', 'outdoor-kitchen', 'pet-friendly', 'solar'],
    gradient: 'linear-gradient(135deg, #115e59, #334155)',
    summary: 'Lightweight Wolf Pup featuring outdoor mini-kitchen and modern solar prep.',
  }),
  makeUnit({
    idx: 4, slug: 'red-rover', nickname: 'Red Rover', year: 2018, make: 'Winnebago',
    model: 'Micro Minnie BH', unitClass: 'bunkhouse', towClass: 'midsize-suv', rateCents: 12500,
    lengthFt: 18, dryLbs: 3040, gvwrLbs: 4200, hitchLbs: 360, sleeps: 5, slideOuts: 0,
    features: ['bunkhouse', 'pet-friendly'],
    gradient: 'linear-gradient(135deg, #991b1b, #1e293b)',
    summary: 'Compact single-axle Micro Minnie designed for midsize SUVs and quick getaways.',
  }),
  makeUnit({
    idx: 5, slug: 'coastal-luxury', nickname: 'Coastal Luxury', year: 2020, make: 'Grand Design',
    model: 'Imagine XLS 21BHE', unitClass: 'luxury-trailer', towClass: 'half-ton', rateCents: 17500,
    lengthFt: 24, dryLbs: 4650, gvwrLbs: 6395, hitchLbs: 510, sleeps: 6, slideOuts: 0,
    features: ['bunkhouse', 'outdoor-kitchen', 'pet-friendly', 'solar'], wheelbaseLegacyId: '307651',
    featured: true, luxuryCollection: true,
    gradient: 'linear-gradient(135deg, #0f172a, #b45309)',
    summary: 'Upscale Grand Design Imagine XLS — flagship of our Luxury Collection.',
  }),
  makeUnit({
    idx: 6, slug: 'three-tons-of-fun', nickname: 'Three Tons of Fun', year: 2018, make: 'Coleman',
    model: '285BH Slide-Out', unitClass: 'bunkhouse', towClass: 'half-ton', rateCents: 15000,
    lengthFt: 32, dryLbs: 6050, gvwrLbs: 7800, hitchLbs: 680, sleeps: 8, slideOuts: 1,
    features: ['bunkhouse', 'outdoor-kitchen', 'slide-out', 'pet-friendly'],
    gradient: 'linear-gradient(135deg, #1d4ed8, #0f766e)',
    summary: 'Roomy double-bunk floor plan great for extended families and WEC stays.',
  }),
  makeUnit({
    idx: 7, slug: 'passport-to-paradise', nickname: 'Passport to Paradise', year: 2019, make: 'Keystone',
    model: 'Passport', unitClass: 'travel-trailer', towClass: 'half-ton', rateCents: 14000,
    lengthFt: 26, dryLbs: 4720, gvwrLbs: 6800, hitchLbs: 520, sleeps: 7, slideOuts: 1,
    features: ['slide-out', 'outdoor-kitchen', 'pet-friendly'],
    gradient: 'linear-gradient(135deg, #0e7490, #0f172a)',
    summary: 'Ultra-lite Passport blending an airy main living slide with residential comfort.',
  }),
  makeUnit({
    idx: 8, slug: 'forest-adventure', nickname: 'Forest Adventure', year: 2018, make: 'Winnebago',
    model: 'Minnie Drop Limited Edition', unitClass: 'travel-trailer', towClass: 'midsize-suv', rateCents: 11800,
    lengthFt: 22, dryLbs: 3180, gvwrLbs: 4400, hitchLbs: 340, sleeps: 4, slideOuts: 1,
    features: ['slide-out', 'off-road', 'pet-friendly'], wheelbaseLegacyId: '196611', featured: true,
    gradient: 'linear-gradient(135deg, #166534, #1c1917)',
    summary: 'All-terrain Minnie Drop Limited Edition built for spring-fed state forest trips.',
  }),
  makeUnit({
    idx: 9, slug: 'adventure-awaits', nickname: 'Adventure Awaits', year: 2017, make: 'Starcraft',
    model: 'Launch Bunkhouse', unitClass: 'bunkhouse', towClass: 'midsize-suv', rateCents: 11500,
    lengthFt: 22, dryLbs: 3420, gvwrLbs: 4700, hitchLbs: 375, sleeps: 5, slideOuts: 0,
    features: ['bunkhouse', 'pet-friendly'],
    gradient: 'linear-gradient(135deg, #0369a1, #1e293b)',
    summary: 'Easy-towing family bunkhouse packed with essentials for Florida weekend loops.',
  }),
  makeUnit({
    idx: 10, slug: 'coastal-breeze', nickname: 'Coastal Breeze', year: 2018, make: 'Starcraft',
    model: 'Launch Outfitter Hybrid', unitClass: 'hybrid', towClass: 'midsize-suv', rateCents: 12200,
    lengthFt: 20, dryLbs: 3490, gvwrLbs: 4990, hitchLbs: 390, sleeps: 4, slideOuts: 0,
    features: ['hybrid', 'pet-friendly'],
    gradient: 'linear-gradient(135deg, #0d9488, #0284c7)',
    summary: 'Hybrid expandable beds deliver maximum floor space at a compact towing weight.',
  }),
  makeUnit({
    idx: 11, slug: 'coastal-explorer', nickname: 'Coastal Explorer', year: 2018, make: 'Forest River',
    model: 'Viking Bunkhouse', unitClass: 'bunkhouse', towClass: 'midsize-suv', rateCents: 10900,
    lengthFt: 21.2, dryLbs: 3110, gvwrLbs: 4500, hitchLbs: 350, sleeps: 4, slideOuts: 0,
    features: ['bunkhouse', 'pet-friendly'], wheelbaseLegacyId: '194870',
    gradient: 'linear-gradient(135deg, #334155, #0f766e)',
    summary: 'Value-packed lightweight bunkhouse favored by first-time SUV towers.',
  }),
]
