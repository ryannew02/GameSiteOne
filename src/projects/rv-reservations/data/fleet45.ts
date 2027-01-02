// src/projects/rv-reservations/data/fleet45.ts — Expands 11 seed units to a deterministic 45-unit fleet

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import type { FleetUnit, TowClass, UnitClass, UnitFeature, UnitStatus } from '../typesFleet.ts'
import { COASTAL_SEED_UNITS } from './coastalSeedUnits.ts'
import { SCAFFOLD_FLEET_PHOTOS, SITE_PHOTOS } from './photoBank.ts'

// TODO(review): units 012-045 are deterministic scaffold placeholders to replace with live fleet inventory
const PLACEHOLDER_MODELS: ReadonlyArray<{
  make: string
  model: string
  unitClass: UnitClass
  towClass: TowClass
  rateCents: number
  lengthFt: number
  dryLbs: number
  sleeps: number
  slideOuts: number
  features: UnitFeature[]
  luxury?: boolean
}> = [
  {
    make: 'Grand Design', model: 'Imagine 2600RB', unitClass: 'luxury-trailer', towClass: 'half-ton',
    rateCents: 18500, lengthFt: 29, dryLbs: 5795, sleeps: 4, slideOuts: 1,
    features: ['slide-out', 'outdoor-kitchen', 'solar', 'pet-friendly'], luxury: true,
  },
  {
    make: 'Keystone', model: 'Bullet Crossfire 2200BH', unitClass: 'bunkhouse', towClass: 'half-ton',
    rateCents: 14200, lengthFt: 26, dryLbs: 4415, sleeps: 6, slideOuts: 0,
    features: ['bunkhouse', 'outdoor-kitchen', 'pet-friendly'],
  },
  {
    make: 'Forest River', model: 'Geo Pro 19FD', unitClass: 'travel-trailer', towClass: 'midsize-suv',
    rateCents: 12400, lengthFt: 20, dryLbs: 3090, sleeps: 3, slideOuts: 0,
    features: ['off-road', 'solar', 'pet-friendly'],
  },
  {
    make: 'Jayco', model: 'Jay Flight 28BHS', unitClass: 'bunkhouse', towClass: 'three-quarter-ton',
    rateCents: 16200, lengthFt: 32, dryLbs: 6300, sleeps: 8, slideOuts: 1,
    features: ['bunkhouse', 'slide-out', 'outdoor-kitchen', 'pet-friendly'],
  },
  {
    make: 'Forest River', model: 'Rockwood Roo 233S', unitClass: 'hybrid', towClass: 'half-ton',
    rateCents: 13800, lengthFt: 25, dryLbs: 5120, sleeps: 8, slideOuts: 1,
    features: ['hybrid', 'slide-out', 'outdoor-kitchen', 'pet-friendly'],
  },
  {
    make: 'Alliance', model: 'Avenue 32RLS', unitClass: 'fifth-wheel', towClass: 'delivery-only',
    rateCents: 22900, lengthFt: 35, dryLbs: 9850, sleeps: 4, slideOuts: 3,
    features: ['slide-out', 'solar', 'washer'], luxury: true,
  },
  {
    make: 'Coachmen', model: 'Apex Nano 194BHS', unitClass: 'bunkhouse', towClass: 'midsize-suv',
    rateCents: 12900, lengthFt: 23, dryLbs: 3680, sleeps: 5, slideOuts: 1,
    features: ['bunkhouse', 'slide-out', 'solar', 'pet-friendly'],
  },
  {
    make: 'Winnebago', model: 'Minnie 2801BHS', unitClass: 'bunkhouse', towClass: 'three-quarter-ton',
    rateCents: 16900, lengthFt: 31, dryLbs: 6250, sleeps: 8, slideOuts: 1,
    features: ['bunkhouse', 'slide-out', 'outdoor-kitchen', 'pet-friendly'],
  },
]

const GRADIENTS = [
  'linear-gradient(135deg, #2d4a34, #231f1a)',
  'linear-gradient(135deg, #3d6346, #383129)',
  'linear-gradient(135deg, #6b4b2a, #231f1a)',
  'linear-gradient(135deg, #383129, #b8621b)',
  'linear-gradient(135deg, #4b5d44, #2d4a34)',
  'linear-gradient(135deg, #2f3e34, #231f1a)',
]

const PREFIXES = [
  'Bay', 'Gulf', 'Suncoast', 'Palmetto', 'Manatee', 'Ocala', 'Springs', 'Dunes', 'Harbor', 'Pines',
]

function buildScaffoldUnit(idx: number): FleetUnit {
  const tmpl = PLACEHOLDER_MODELS[(idx - 12) % PLACEHOLDER_MODELS.length] ?? PLACEHOLDER_MODELS[0]
  if (!tmpl) throw new Error('Missing fleet template')
  const pad = String(idx).padStart(3, '0')
  const prefix = PREFIXES[(idx - 12) % PREFIXES.length] ?? 'Zephyrhills'
  const status: UnitStatus =
    idx >= 42 && idx <= 44 ? 'maintenance' : idx === 45 ? 'storage' : 'active'
  const rateBump = ((idx * 3) % 5) * 300
  const year = 2020 + (idx % 6)
  const nickname = `${prefix} ${idx}`
  const gradient = GRADIENTS[idx % GRADIENTS.length] ?? 'linear-gradient(135deg, #2d4a34, #231f1a)'
  const photo = SCAFFOLD_FLEET_PHOTOS[(idx - 12) % SCAFFOLD_FLEET_PHOTOS.length]

  return {
    id: `unit-${pad}`,
    slug: `unit-${pad}-${prefix.toLowerCase()}`,
    nickname,
    make: tmpl.make,
    model: tmpl.model,
    year,
    vinPlaceholder: `TODO-VIN-${pad}`,
    platePlaceholder: `FL-S${pad}`,
    status,
    unitClass: tmpl.unitClass,
    baseNightlyRateCents: tmpl.rateCents + rateBump,
    minNights: tmpl.towClass === 'delivery-only' ? 4 : 2,
    deliveryMinNights: tmpl.towClass === 'delivery-only' ? 4 : 3,
    turnaroundBufferDays: 1,
    securityDepositCents: BUSINESS_CONFIG.fees.securityDepositCents,
    specs: {
      lengthFt: tmpl.lengthFt,
      widthFt: tmpl.towClass === 'midsize-suv' ? 7 : 8,
      dryWeightLbs: tmpl.dryLbs,
      gvwrLbs: tmpl.dryLbs + 1800,
      hitchWeightLbs: Math.round(tmpl.dryLbs * 0.12),
      sleeps: tmpl.sleeps,
      slideOuts: tmpl.slideOuts,
      freshGal: 38 + (idx % 3) * 10,
      grayGal: 30 + (idx % 3) * 8,
      blackGal: 28 + (idx % 2) * 8,
      towClass: tmpl.towClass,
      features: [...tmpl.features],
    },
    media: [
      {
        id: `unit-${pad}-m1`,
        url: photo?.url ?? '',
        caption: `${nickname} — Representative Fleet Photo`,
        alt: photo?.alt ?? `${year} ${tmpl.make} ${tmpl.model} fleet slot ${pad}`,
        isPrimary: true,
        placeholderGradient: gradient,
      },
      {
        id: `unit-${pad}-m2`,
        url: idx % 2 === 0 ? SITE_PHOTOS.interiorLiving : SITE_PHOTOS.interiorLounge,
        caption: `${nickname} — Representative Interior`,
        alt: `Representative camper interior for ${nickname}`,
        isPrimary: false,
        placeholderGradient: gradient,
      },
    ],
    floorPlanId: tmpl.unitClass === 'bunkhouse' ? 'bunk-22' : tmpl.luxury ? 'lux-26' : 'compact-18',
    featured: false,
    luxuryCollection: tmpl.luxury,
    summary: `Scaffold fleet slot ${pad} (${tmpl.make} ${tmpl.model}). Replace with real unit details.`,
    includedGear: ['Fresh & sewer hoses', '30-amp cord', 'Leveling blocks', 'Starter kitchenware'],
  }
}

export const FLEET_45: FleetUnit[] = [
  ...COASTAL_SEED_UNITS,
  ...Array.from({ length: 34 }, (_, i) => buildScaffoldUnit(12 + i)),
]

export function getFleetUnitBySlug(slug: string): FleetUnit | undefined {
  return FLEET_45.find((u) => u.slug === slug)
}

export function getFleetUnitById(id: string): FleetUnit | undefined {
  return FLEET_45.find((u) => u.id === id)
}
