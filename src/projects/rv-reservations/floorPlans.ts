// src/projects/rv-reservations/floorPlans.ts — Class-matched floor plans & gallery captions

import type { FloorPlan } from './types.ts'

export const GALLERY_CAPTIONS = [
  'Exterior Profile',
  'Living Area',
  'Kitchen Galley',
  'Primary Bedroom',
  'Bathroom Suite',
  'Driver Cab & Dash',
  'Outdoor Awning',
  'Cargo & Storage',
] as const

export const COMPACT_PLANS: FloorPlan[] = [
  {
    id: 'fp-basecamp',
    name: 'Compact Wet-Bath',
    length: 16,
    width: 7,
    bathrooms: 1,
    bedrooms: 1,
    beds: 'Convertible Queen Dinette',
    rooms: [
      { id: 'r1', name: 'Rear Convertible Bed', width: 6.5, depth: 6.5, features: ['Queen Bed / U-Dinette', 'USB Outlets', 'Overhead Lockers'] },
      { id: 'r2', name: 'Wet Bath', width: 3, depth: 3.5, features: ['Pass-Through Shower', 'Toilet', 'Corner Sink'], isBathroom: true },
      { id: 'r3', name: 'Galley Kitchen', width: 5, depth: 2.5, features: ['2-Burner Stove', 'Sink', '12V Fridge'], isKitchen: true },
      { id: 'r4', name: 'Front Storage Bay', width: 4, depth: 2, features: ['Gear Pass-Through', 'Battery Locker'] },
    ],
  },
]

export const BUNKHOUSE_PLANS: FloorPlan[] = [
  {
    id: 'fp-bunk-20',
    name: 'Compact Bunkhouse',
    length: 21,
    width: 8,
    bathrooms: 1,
    bedrooms: 1,
    beds: 'Queen + Twin Bunks',
    rooms: [
      { id: 'r1', name: 'Front Queen Bed', width: 7, depth: 6.5, features: ['Walk-Around Queen', 'Shirt Closets', 'Under-Bed Storage'] },
      { id: 'r2', name: 'Dinette / Galley', width: 7.5, depth: 6, features: ['Booth Dinette', '2-Burner Cooktop', 'Microwave', 'Fridge'], isKitchen: true },
      { id: 'r3', name: 'Rear Bunks', width: 3.5, depth: 6.5, features: ['Dual Twin Bunks', 'Reading Lights', 'Curtains'] },
      { id: 'r4', name: 'Corner Bath', width: 4, depth: 3.5, features: ['Shower', 'Toilet', 'Vanity Sink'], isBathroom: true },
    ],
  },
]

export const FAMILY_PLANS: FloorPlan[] = [
  {
    id: 'fp-family-std',
    name: 'Standard',
    length: 28,
    width: 8.5,
    bathrooms: 1,
    bedrooms: 1,
    beds: 'Queen + Cab-Over + Dinette',
    rooms: [
      { id: 'r1', name: 'Master Bedroom', width: 8, depth: 9, features: ['Queen Bed', 'Dual Wardrobes', 'TV Prep'] },
      { id: 'r2', name: 'Full Bathroom', width: 5, depth: 5, features: ['Glass Shower', 'Porcelain Toilet', 'Sink'], isBathroom: true },
      { id: 'r3', name: 'Galley Kitchen', width: 6, depth: 5, features: ['3-Burner Range', 'Double Sink', 'Full Fridge'], isKitchen: true },
      { id: 'r4', name: 'Living & Dinette', width: 10, depth: 8, features: ['Convertible Dinette', 'Sofa', 'Entertainment Center'] },
    ],
  },
  {
    id: 'fp-family-bunk',
    name: 'Family Bunk',
    length: 32,
    width: 8.5,
    bathrooms: 1,
    bedrooms: 2,
    beds: 'Queen + Dual Bunks + Sofa',
    rooms: [
      { id: 'r1', name: 'Primary Suite', width: 8.5, depth: 9.5, features: ['Queen Bed', 'Closet', 'Nightstands'] },
      { id: 'r2', name: 'Bunk Alcove', width: 7, depth: 5, features: ['Twin Bunks', 'Cubby Storage'] },
      { id: 'r3', name: 'Full Bath', width: 5, depth: 5, features: ['Shower', 'Toilet', 'Linen Cabinet'], isBathroom: true },
      { id: 'r4', name: 'Kitchen', width: 7, depth: 5, features: ['L-Counter', 'Convection Microwave', 'Pantry'], isKitchen: true },
      { id: 'r5', name: 'Living Area', width: 11, depth: 8, features: ['Jackknife Sofa', 'Dinette', 'Smart TV'] },
    ],
  },
]

export const LUXURY_PLANS: FloorPlan[] = [
  {
    id: 'fp-lux-bath-half',
    name: 'Bath & a Half Suite',
    length: 40,
    width: 8.5,
    bathrooms: 1.5,
    bedrooms: 1,
    beds: 'King + Sofa Sleeper',
    rooms: [
      { id: 'r1', name: 'King Master Suite', width: 10, depth: 11, features: ['King Bed', 'Cedar Wardrobe', 'Washer/Dryer', 'TV'] },
      { id: 'r2', name: 'Rear Master Bath', width: 8, depth: 6, features: ['Tile Shower', 'Dual Vanity', 'Toilet'], isBathroom: true },
      { id: 'r3', name: 'Mid Half Bath', width: 3.5, depth: 4, features: ['Guest Toilet', 'Vessel Sink'], isBathroom: true },
      { id: 'r4', name: 'Chef Kitchen', width: 8, depth: 5.5, features: ['Island Counter', 'Induction Cooktop', 'Residential Fridge'], isKitchen: true },
      { id: 'r5', name: 'Salon & Dining', width: 13, depth: 8, features: ['Theater Seating', 'Expandable Dinette', 'Fireplace'] },
    ],
  },
  {
    id: 'fp-lux-grand',
    name: 'Grand Estate',
    length: 45,
    width: 8.5,
    bathrooms: 2,
    bedrooms: 2,
    beds: 'King + Queen Bunk + Sofa',
    rooms: [
      { id: 'r1', name: 'Master Suite', width: 11, depth: 10, features: ['King Bed', 'Walk-In Closet', 'Smart TV'] },
      { id: 'r2', name: 'Guest Suite', width: 8, depth: 7, features: ['Queen / Bunk Combo', 'Closet'] },
      { id: 'r3', name: 'Master Bath', width: 7, depth: 5, features: ['Walk-In Shower', 'Dual Sink', 'Toilet'], isBathroom: true },
      { id: 'r4', name: 'Guest Bath', width: 4, depth: 4, features: ['Shower', 'Toilet', 'Sink'], isBathroom: true },
      { id: 'r5', name: 'Gourmet Kitchen', width: 8, depth: 5.5, features: ['Quartz Island', 'Dishwasher', 'Double Sink'], isKitchen: true },
      { id: 'r6', name: 'Grand Lounge', width: 13, depth: 8, features: ['L-Sofa', 'Dining Booth', 'Entertainment Wall'] },
    ],
  },
]
