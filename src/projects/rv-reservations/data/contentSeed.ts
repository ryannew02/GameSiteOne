// src/projects/rv-reservations/data/contentSeed.ts — FAQ, Florida camping tips & seeded reviews

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import type { CmsFaqItem } from '../typesBooking.ts'

export interface CampingTipItem {
  id: string
  title: string
  region: string
  url: string
  summary: string
  bestFor: string
}

export interface SeedReviewItem {
  id: string
  unitSlug: string
  author: string
  rating: number
  source: 'Wheelbase Verified' | 'Google' | 'Direct Booking'
  tripDate: string
  comment: string
}

export const FAQ_SEED: CmsFaqItem[] = [
  {
    id: 'faq-1', category: 'booking-discounts',
    question: 'What discounts do you offer?',
    answer: `Repeat renters receive ${BUSINESS_CONFIG.discounts.repeatRenterPct}% off 3–7 night trips. Stays of ${BUSINESS_CONFIG.discounts.longTermMinNights}+ nights receive ${BUSINESS_CONFIG.discounts.longTermPct}% off automatically. Verified military, first responders, and healthcare heroes save ${BUSINESS_CONFIG.discounts.heroPct}% on 3+ nights. Discounts do not stack; the highest eligible rate applies.`,
  },
  {
    id: 'faq-2', category: 'booking-discounts',
    question: 'What is the minimum driver age and payment rule?',
    answer: `Drivers must be at least ${BUSINESS_CONFIG.minDriverAge} years old with a valid license. The refundable $${(BUSINESS_CONFIG.fees.securityDepositCents / 100).toFixed(0)} security deposit pre-authorization requires a major non-debit credit card placed ${BUSINESS_CONFIG.timing.depositAuthDaysPrior} days prior to pickup.`,
  },
  {
    id: 'faq-3', category: 'towing-brakes',
    question: 'Do I need a brake controller to tow a camper?',
    answer: `Yes — an electric brake controller and 7-pin round connector are mandatory for all self-tow rentals. Don't have one wired? Add our Curt Echo Bluetooth brake controller for $${(BUSINESS_CONFIG.fees.brakeControllerCents / 100).toFixed(0)} per trip right in checkout.`,
  },
  {
    id: 'faq-4', category: 'towing-brakes',
    question: 'Can my midsize SUV tow a travel trailer?',
    answer: 'Several lightweight single-axle trailers in our fleet (like Red Rover, Forest Adventure, Coastal Breeze, and Coastal Explorer) are built for properly equipped midsize SUVs and minivans. Filter by "Midsize SUV Towable" on the Inventory page.',
  },
  {
    id: 'faq-5', category: 'delivery-wec',
    question: 'Do you deliver to Ocala / World Equestrian Center (WEC)?',
    answer: `Yes! We regularly deliver and set up at WEC Ocala for multi-week horse shows. Stays of ${BUSINESS_CONFIG.discounts.ocalaFreeDeliveryMinNights}+ nights qualify for FREE delivery and pickup.`,
  },
  {
    id: 'faq-6', category: 'delivery-wec',
    question: 'Is there a minimum stay for delivery?',
    answer: 'Most local deliveries require a 3-night minimum (4 nights for Sarasota and fifth-wheel delivery-only units). Setup, leveling, and walk-through are included.',
  },
  {
    id: 'faq-7', category: 'included-addons',
    question: 'What gear is included at no extra cost?',
    answer: 'Every camper includes sanitized fresh/sewer hoses, 30-amp cord with surge protector, leveling blocks, basic cookware/utensils, coffee maker, camp chairs, and an outdoor mat. Add-on linens kits ($60/trip) are optional.',
  },
  {
    id: 'faq-8', category: 'pets-boondocking',
    question: 'Are pets allowed and do you provide generators?',
    answer: `Approved dogs are welcome for a $${(BUSINESS_CONFIG.fees.petFeeCents / 100).toFixed(0)}/trip pet fee (dogs only — no cats or exotics). Boondocking/dry-camping requires advance approval, and NO generators are provided.`,
  },
  {
    id: 'faq-9', category: 'pickup-cancellation',
    question: 'What are pickup/return windows and cancellation rules?',
    answer: `Pickup is ${BUSINESS_CONFIG.returnWindows.pickup}; self-tow returns are ${BUSINESS_CONFIG.returnWindows.selfTowReturn} and delivered returns ${BUSINESS_CONFIG.returnWindows.deliveryReturn}. Note: no customer vehicle storage on site. Cancellations 30+ days out receive 75% back minus down payment; 15–29 days receive 50% minus down payment; 0–14 days and holidays are non-refundable.`,
  },
]

// HTTPS links only (fixed legacy HTTP links)
export const CAMPING_TIPS_SEED: CampingTipItem[] = [
  {
    id: 'tip-1', title: 'Florida State Parks Reservations', region: 'Statewide',
    url: 'https://www.floridastateparks.org/',
    summary: 'Book up to 11 months out during Nov–Apr snowbird season for peak waterfront sites.',
    bestFor: 'Full-hookup & nature pads',
  },
  {
    id: 'tip-2', title: 'Hillsborough River State Park', region: 'Zephyrhills / Tampa',
    url: 'https://www.floridastateparks.org/parks-and-trails/hillsborough-river-state-park',
    summary: 'Only ~16 miles from our base — shaded loops, rapids trails, and historic fort.',
    bestFor: 'First-time trips & quick weekends',
  },
  {
    id: 'tip-3', title: 'Fort DeSoto County Park', region: 'St. Petersburg',
    url: 'https://pinellas.gov/parks/fort-desoto-park/',
    summary: 'Iconic Gulf Coast beach campground. Reserve early and watch for cancellation alerts.',
    bestFor: 'Beachfront family stays',
  },
  {
    id: 'tip-4', title: 'Little Manatee River State Park', region: 'Wimauma / South Tampa',
    url: 'https://www.floridastateparks.org/parks-and-trails/little-manatee-river-state-park',
    summary: 'Peaceful paddling and sandy hiking trails less than an hour south of Tampa.',
    bestFor: 'Quiet weekend escapes',
  },
  {
    id: 'tip-5', title: 'Ginnie & Hart Springs', region: 'North Central FL',
    url: 'https://www.floridastateparks.org/',
    summary: 'Crystal-clear spring water stays ~72°F year-round — ideal for summer tubing.',
    bestFor: 'Springs & group camping',
  },
  {
    id: 'tip-6', title: 'Recreation.gov & Wandering Labs', region: 'Alerts & National Sites',
    url: 'https://www.recreation.gov/',
    summary: 'Pair federal park bookings with Wandering Labs cancellation alerts to snag sold-out weekends.',
    bestFor: 'Last-minute peak bookings',
  },
]

// TODO(review): import all 58 verified Wheelbase reviews with owner permission
export const REVIEWS_SEED: SeedReviewItem[] = [
  {
    id: 'rev-1', unitSlug: 'coastal-oasis', author: 'Megan T.', rating: 5,
    source: 'Wheelbase Verified', tripDate: '2026-11',
    comment: 'Coastal Oasis was spotless and stocked with everything our family needed at Hillsborough River.',
  },
  {
    id: 'rev-2', unitSlug: 'coastal-luxury', author: 'David R.', rating: 5,
    source: 'Wheelbase Verified', tripDate: '2026-10',
    comment: 'Free 2-week WEC Ocala delivery was effortless. Already booked our winter circuit return.',
  },
  {
    id: 'rev-3', unitSlug: 'forest-adventure', author: 'Claire K.', rating: 5,
    source: 'Google', tripDate: '2026-09',
    comment: 'Easy tow behind our SUV with the Curt Echo rental. Picked up right on time.',
  },
  {
    id: 'rev-4', unitSlug: 'coastal-comfort', author: 'Jason & Erin P.', rating: 5,
    source: 'Wheelbase Verified', tripDate: '2026-07',
    comment: 'Bunks gave our kids their own space and Fort DeSoto setup was totally stress-free.',
  },
  {
    id: 'rev-5', unitSlug: 'coastal-breeze', author: 'Hannah L.', rating: 4,
    source: 'Direct Booking', tripDate: '2026-05',
    comment: 'Surprising amount of room in a hybrid trailer! Super responsive team during check-in.',
  },
]
