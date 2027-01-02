// src/projects/rv-reservations/types.ts — All domain types for the RV reservation platform

export type UseCase =
  | 'family-trip'
  | 'off-grid'
  | 'luxury'
  | 'pet-friendly'
  | 'full-time'
  | 'weekend-camping'

export type RVCondition = 'new' | 'like-new' | 'excellent' | 'good'

export interface Amenity {
  id: string
  label: string
  icon: string
  category: 'comfort' | 'kitchen' | 'outdoor' | 'power' | 'safety'
}

export interface Room {
  id: string
  name: string
  width: number
  depth: number
  features: string[]
  isBathroom?: boolean
  isKitchen?: boolean
}

export interface FloorPlan {
  id: string
  name: string
  length: number
  width: number
  bathrooms: number
  bedrooms: number
  beds: string
  rooms: Room[]
}

export interface RVListing {
  id: string
  name: string
  make: string
  model: string
  year: number
  condition: RVCondition
  pricePerDay: number
  useCases: UseCase[]
  sleeps: number
  sqft: number
  dryWeight: number
  loadedWeight: number
  powerDraw: string
  amenities: string[]
  rating: number
  reviewCount: number
  galleryColors: string[]
  floorPlans: FloorPlan[]
  description: string
  featured: boolean
}

export interface Reservation {
  id: string
  rvId: string
  rvName: string
  guestName: string
  guestEmail: string
  guestPhone: string
  guestCount: number
  checkIn: string
  checkOut: string
  totalPrice: number
  status: 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled'
  createdAt: string
}

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: 'guest' | 'admin'
  createdAt: string
}

export interface Review {
  id: string
  rvId: string
  userId: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}

export interface FilterState {
  search: string
  useCases: UseCase[]
  sleeps: number
  sqftRange: [number, number]
  priceRange: [number, number]
  amenities: string[]
  sortBy: 'price-asc' | 'price-desc' | 'rating' | 'newest'
}

export type RouteName =
  | 'home'
  | 'search'
  | 'detail'
  | 'floorplan'
  | 'gallery'
  | 'booking'
  | 'checkin'
  | 'faq'
  | 'camping-tips'
  | 'gallery-hub'
  | 'blog'
  | 'blog-post'
  | 'reviews'
  | 'about'
  | 'contact'
  | 'terms'
  | 'privacy'
  | 'account'
  | 'admin'
  | 'admin-listings'
  | 'admin-reservations'
  | 'admin-users'
  | 'admin-reviews'
  | 'admin-calendar'
  | 'admin-dispatch'
  | 'admin-maintenance'
  | 'admin-payments'
  | 'admin-cms'
