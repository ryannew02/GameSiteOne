// src/projects/rv-reservations/data.ts — Mock RV listings with full specs, floor plans, amenities

import type { Amenity, RVListing, UseCase } from './types.ts'

export const AMENITIES: Amenity[] = [
  { id: 'wifi', label: 'WiFi', icon: '📶', category: 'power' },
  { id: 'ac', label: 'Air Conditioning', icon: '❄️', category: 'comfort' },
  { id: 'heating', label: 'Heating', icon: '🔥', category: 'comfort' },
  { id: 'kitchen', label: 'Full Kitchen', icon: '🍳', category: 'kitchen' },
  { id: 'fridge', label: 'Refrigerator', icon: '🧊', category: 'kitchen' },
  { id: 'microwave', label: 'Microwave', icon: '📡', category: 'kitchen' },
  { id: 'stove', label: 'Stove/Oven', icon: '🔥', category: 'kitchen' },
  { id: 'tv', label: 'TV', icon: '📺', category: 'comfort' },
  { id: 'washer', label: 'Washer/Dryer', icon: '👕', category: 'comfort' },
  { id: 'patio', label: 'Patio/Awning', icon: '⛺', category: 'outdoor' },
  { id: 'grill', label: 'Grill', icon: '🍖', category: 'outdoor' },
  { id: 'bikeshare', label: 'Bike Racks', icon: '🚲', category: 'outdoor' },
  { id: 'solar', label: 'Solar Panel', icon: '☀️', category: 'power' },
  { id: 'generator', label: 'Generator', icon: '⚡', category: 'power' },
  { id: 'battery', label: 'Battery Bank', icon: '🔋', category: 'power' },
  { id: 'fireext', label: 'Fire Extinguisher', icon: '🧯', category: 'safety' },
  { id: 'firstaid', label: 'First Aid Kit', icon: '🩹', category: 'safety' },
  { id: 'co2', label: 'CO2 Detector', icon: '💨', category: 'safety' },
]

const GALLERY_COLORS = [
  '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b',
  '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8',
]

const FLOOR_PLANS: RVListing['floorPlans'] = [
  {
    id: 'fp-1', name: 'Standard', length: 28, width: 8.5,
    bathrooms: 1, bedrooms: 1, beds: '2 Queen + Dinette',
    rooms: [
      { id: 'r1', name: 'Master Bedroom', width: 8, depth: 10, features: ['Queen Bed', 'Closet'] },
      { id: 'r2', name: 'Bathroom', width: 5, depth: 5, features: ['Shower', 'Toilet', 'Sink'], isBathroom: true },
      { id: 'r3', name: 'Kitchen', width: 6, depth: 5, features: ['Counter', 'Sink', 'Fridge'], isKitchen: true },
      { id: 'r4', name: 'Living/Dining', width: 10, depth: 8, features: ['Dinette', 'Storage'] },
    ],
  },
  {
    id: 'fp-2', name: 'Deluxe', length: 32, width: 8.5,
    bathrooms: 2, bedrooms: 2, beds: '2 Queen + Bunk + Sofa',
    rooms: [
      { id: 'r1', name: 'Master Suite', width: 10, depth: 10, features: ['King Bed', 'Wardrobe', 'TV'] },
      { id: 'r2', name: 'Second Bedroom', width: 8, depth: 8, features: ['Bunk Beds', 'Closet'] },
      { id: 'r3', name: 'Full Bath', width: 6, depth: 5, features: ['Tub/Shower', 'Toilet', 'Sink'] },
      { id: 'r4', name: 'Half Bath', width: 3, depth: 4, features: ['Toilet', 'Sink'], isBathroom: true },
      { id: 'r5', name: 'Kitchen', width: 7, depth: 5, features: ['Island', 'Double Sink', 'Fridge'] },
      { id: 'r6', name: 'Living Area', width: 12, depth: 8, features: ['Sofa', 'Entertainment Center'] },
    ],
  },
]

const BASE = {
  condition: 'excellent' as const,
  useCases: ['family-trip', 'weekend-camping'] as UseCase[],
  rating: 4.7, reviewCount: 23, galleryColors: GALLERY_COLORS,
  floorPlans: FLOOR_PLANS,
  description: 'Beautifully maintained RV perfect for family road trips and weekend getaways.',
  featured: false,
}

export const RV_LISTINGS: RVListing[] = [
  {
    id: 'rv-001', name: 'Serenity Cruiser 31B', make: 'Winnebago', model: 'Tour',
    year: 2023, ...BASE,
    pricePerDay: 285, sleeps: 6, sqft: 310,
    dryWeight: 14500, loadedWeight: 16200,
    powerDraw: '300W Solar + 2000W Inverter',
    amenities: ['wifi','ac','heating','kitchen','fridge','microwave','stove','tv','patio','grill','solar','fireext','firstaid'],
    featured: true,
  },
  {
    id: 'rv-002', name: 'Wildland Explorer AWD', make: 'Airstream', model: 'Basecamp',
    year: 2024, ...BASE,
    pricePerDay: 195, sleeps: 2, sqft: 95,
    dryWeight: 3200, loadedWeight: 3800,
    powerDraw: '200W Solar + 1000W Inverter',
    amenities: ['wifi','ac','kitchen','fridge','microwave','patio','solar','battery','fireext','firstaid'],
    useCases: ['off-grid', 'weekend-camping'],
    featured: true,
  },
  {
    id: 'rv-003', name: 'Grand Villa LX', make: 'Newmar', model: 'King Aire',
    year: 2023, ...BASE,
    pricePerDay: 450, sleeps: 8, sqft: 420,
    dryWeight: 28000, loadedWeight: 32000,
    powerDraw: '500W Solar + 4000W Inverter',
    amenities: ['wifi','ac','heating','kitchen','fridge','microwave','stove','tv','washer','patio','grill','solar','generator','fireext','firstaid','co2'],
    useCases: ['luxury', 'full-time'],
    featured: true,
  },
  {
    id: 'rv-004', name: 'Paws & Campers Deluxe', make: 'Forest River', model: 'FR3',
    year: 2022, ...BASE,
    pricePerDay: 225, sleeps: 5, sqft: 280,
    dryWeight: 12800, loadedWeight: 14500,
    powerDraw: '300W Solar + 2000W Inverter',
    amenities: ['wifi','ac','heating','kitchen','fridge','microwave','stove','tv','patio','grill','bikeshare','fireext','firstaid'],
    useCases: ['pet-friendly', 'family-trip'],
  },
  {
    id: 'rv-005', name: 'Nomad Trek 20X', make: 'Jayco', model: 'Jay Feather',
    year: 2024, ...BASE,
    pricePerDay: 145, sleeps: 4, sqft: 185,
    dryWeight: 5800, loadedWeight: 6800,
    powerDraw: '200W Solar + 1500W Inverter',
    amenities: ['ac','heating','kitchen','fridge','microwave','stove','tv','patio','solar','battery','fireext','firstaid'],
    useCases: ['off-grid', 'weekend-camping'],
  },
  {
    id: 'rv-006', name: 'Royal Suite 45M', make: 'Tiffin', model: 'Allegro',
    year: 2023, ...BASE,
    pricePerDay: 395, sleeps: 7, sqft: 380,
    dryWeight: 24000, loadedWeight: 27500,
    powerDraw: '400W Solar + 3500W Inverter',
    amenities: ['wifi','ac','heating','kitchen','fridge','microwave','stove','tv','washer','patio','grill','solar','generator','fireext','firstaid','co2'],
    useCases: ['luxury', 'family-trip'],
    featured: true,
  },
  {
    id: 'rv-007', name: 'Trailblazer Compact 17BHS', make: 'Keystone', model: 'Fuzion',
    year: 2024, ...BASE,
    pricePerDay: 125, sleeps: 4, sqft: 165,
    dryWeight: 5200, loadedWeight: 6100,
    powerDraw: '150W Solar + 1000W Inverter',
    amenities: ['ac','heating','kitchen','fridge','microwave','stove','tv','patio','fireext','firstaid'],
    useCases: ['weekend-camping', 'pet-friendly'],
  },
  {
    id: 'rv-008', name: 'Off-Grid Pro 42X', make: 'Thor', model: 'Four Winds',
    year: 2023, ...BASE,
    pricePerDay: 310, sleeps: 6, sqft: 340,
    dryWeight: 18500, loadedWeight: 21000,
    powerDraw: '600W Solar + 3000W Inverter',
    amenities: ['wifi','ac','heating','kitchen','fridge','microwave','stove','tv','patio','grill','solar','battery','generator','fireext','firstaid','co2'],
    useCases: ['off-grid', 'full-time'],
    featured: true,
  },
]

export function getRVById(id: string): RVListing | undefined {
  return RV_LISTINGS.find((rv) => rv.id === id)
}

export function getAllRVListings(): RVListing[] {
  return RV_LISTINGS
}
