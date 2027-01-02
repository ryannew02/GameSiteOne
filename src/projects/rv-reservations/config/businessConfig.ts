// src/projects/rv-reservations/config/businessConfig.ts — Single source of truth for policies, fees & NAP

export interface CancellationTier {
  id: string
  label: string
  minDaysPrior: number
  refundPercent: number
  notes: string
}

export interface HolidayBlackout {
  id: string
  label: string
  startDate: string
  endDate: string
  minNights: number
}

export interface BusinessConfig {
  brandName: string
  tagline: string
  canonicalPhone: string
  canonicalPhoneHref: string
  secondaryPhone: string
  canonicalEmail: string
  baseCity: string
  serviceAreaSummary: string
  serviceAreas: readonly string[]
  pickupHours: string
  returnWindows: {
    pickup: string
    selfTowReturn: string
    deliveryReturn: string
  }
  minDriverAge: number
  fleetCountTarget: number
  fees: {
    serviceFeeCents: number
    linensCents: number
    brakeControllerCents: number
    petFeeCents: number
    extraDriverCents: number
    unapprovedPetPenaltyCents: number
    smokingPenaltyCents: number
    lateReturnPerHourCents: number
    lateReturnMaxPerDayCents: number
    changeFeeCents: number
    securityDepositCents: number
  }
  timing: {
    balanceDueDaysPrior: number
    depositAuthDaysPrior: number
    maxDepositAuthStayNights: number
    addonCutoffHoursPrior: number
    minPickupNoticeHours: number
    holdMinutes: number
    winterizationMonths: readonly number[]
  }
  discounts: {
    repeatRenterPct: number
    repeatRenterMinNights: number
    repeatRenterMaxNights: number
    longTermMinNights: number
    longTermPct: number
    heroMinNights: number
    heroPct: number
    ocalaFreeDeliveryMinNights: number
  }
  pricing: {
    downPaymentPct: number
    taxRateBps: number
  }
  cancellationTiers: readonly CancellationTier[]
  holidayBlackouts: readonly HolidayBlackout[]
  social: {
    facebookUrl: string
    instagramUrl: string
    googleReviewsUrl: string
    outdoorsyUrl: string
  }
  paymentProvider: 'square-sandbox-mock' | 'square-live'
}

export const BUSINESS_CONFIG: BusinessConfig = {
  brandName: 'Coastal Campers',
  tagline: 'Clean, family-ready travel trailers across Tampa Bay & Central Florida',
  // TODO(review): confirm canonical value with owner (813-713-4508 vs 813-538-4298)
  canonicalPhone: '(813) 538-4298',
  canonicalPhoneHref: 'tel:+18135384298',
  secondaryPhone: '(813) 713-4508',
  // TODO(review): confirm canonical value with owner (jamesbailey4@me.com vs coastalcampersfl@gmail.com)
  canonicalEmail: 'coastalcampersfl@gmail.com',
  // TODO(review): confirm canonical value with owner (Zephyrhills vs Thonotosassa; no customer vehicle storage)
  baseCity: 'Zephyrhills, FL',
  serviceAreaSummary: 'Serving Zephyrhills, Tampa, St. Petersburg, Sarasota & Ocala / WEC',
  serviceAreas: [
    'Zephyrhills',
    'Tampa',
    'St. Petersburg',
    'Sarasota',
    'Ocala',
    'World Equestrian Center (Ocala)',
  ],
  pickupHours: 'Daily by appointment · 10:00 AM – 1:30 PM EST',
  returnWindows: {
    pickup: '10:00 AM – 1:30 PM EST',
    selfTowReturn: '9:00 AM – 12:00 PM EST',
    deliveryReturn: '8:00 AM – 10:00 AM EST',
  },
  // TODO(review): confirm canonical value with owner (Wheelbase checkout says 21+, Terms PDF says 25+)
  minDriverAge: 25,
  fleetCountTarget: 45,
  fees: {
    // TODO(review): confirm canonical value with owner (flat $25 Terms PDF vs percentage service fee)
    serviceFeeCents: 2500,
    linensCents: 6000,
    brakeControllerCents: 4000,
    petFeeCents: 7500,
    extraDriverCents: 2500,
    unapprovedPetPenaltyCents: 25000,
    smokingPenaltyCents: 25000,
    lateReturnPerHourCents: 5000,
    lateReturnMaxPerDayCents: 50000,
    changeFeeCents: 5000,
    securityDepositCents: 100000,
  },
  timing: {
    balanceDueDaysPrior: 14,
    depositAuthDaysPrior: 3,
    maxDepositAuthStayNights: 7,
    addonCutoffHoursPrior: 24,
    minPickupNoticeHours: 48,
    holdMinutes: 15,
    winterizationMonths: [10, 11, 12, 1, 2, 3],
  },
  discounts: {
    repeatRenterPct: 5,
    repeatRenterMinNights: 3,
    repeatRenterMaxNights: 7,
    longTermMinNights: 8,
    longTermPct: 10,
    heroMinNights: 3,
    heroPct: 10,
    ocalaFreeDeliveryMinNights: 14,
  },
  pricing: {
    // TODO(review): confirm deposit/down-payment percentage and FL county discretionary surtax
    downPaymentPct: 25,
    taxRateBps: 750,
  },
  cancellationTiers: [
    {
      id: 'tier-30-plus',
      label: '30+ days before pickup',
      minDaysPrior: 30,
      refundPercent: 75,
      notes: '75% refund minus the non-refundable down payment.',
    },
    {
      id: 'tier-15-29',
      label: '15–29 days before pickup',
      minDaysPrior: 15,
      refundPercent: 50,
      notes: '50% refund minus the non-refundable down payment.',
    },
    {
      id: 'tier-0-14',
      label: '0–14 days before pickup',
      minDaysPrior: 0,
      refundPercent: 0,
      notes: 'Non-refundable within 14 days of departure.',
    },
  ],
  // TODO(review): confirm exact annual holiday & special-event blackout dates with owner
  holidayBlackouts: [
    {
      id: 'sun-n-fun-2027',
      label: "Sun 'n Fun Aerospace Expo",
      startDate: '2027-04-06',
      endDate: '2027-04-12',
      minNights: 4,
    },
    {
      id: 'memorial-day-2027',
      label: 'Memorial Day Weekend',
      startDate: '2027-05-28',
      endDate: '2027-06-01',
      minNights: 4,
    },
    {
      id: 'july-4th-2027',
      label: 'Independence Day Week',
      startDate: '2027-07-01',
      endDate: '2027-07-06',
      minNights: 4,
    },
    {
      id: 'thanksgiving-2027',
      label: 'Thanksgiving Week',
      startDate: '2027-11-23',
      endDate: '2027-11-28',
      minNights: 4,
    },
  ],
  social: {
    // TODO(review): replace with verified live Coastal Campers profile URLs
    facebookUrl: 'https://www.facebook.com/',
    instagramUrl: 'https://www.instagram.com/',
    googleReviewsUrl: 'https://www.google.com/maps',
    outdoorsyUrl: 'https://www.outdoorsy.com/',
  },
  paymentProvider: 'square-sandbox-mock',
}
