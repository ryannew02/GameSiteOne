// src/projects/rv-reservations/data/photoBank.ts — Curated, web-optimized local photo bank (zero external CDNs)

import heroSunset from '../assets/photos/hero-sunset.jpg'
import storyFleetLawn from '../assets/photos/story-fleet-lawn.jpg'
import storyFlagLot from '../assets/photos/story-flag-lot.jpg'
import storyCampfire from '../assets/photos/story-campfire.jpg'
import storyWaterfront from '../assets/photos/story-waterfront.jpg'
import storyNightCamp from '../assets/photos/story-night-camp.jpg'
import storyTwilightColeman from '../assets/photos/story-twilight-coleman.jpg'
import storyOutdoorKitchen from '../assets/photos/story-outdoor-kitchen.jpg'
import storyPalmHideaway from '../assets/photos/story-palm-hideaway.jpg'
import storyEveningRow from '../assets/photos/story-evening-row.jpg'
import storyPondCamp from '../assets/photos/story-pond-camp.jpg'
import storyJeepOak from '../assets/photos/story-jeep-oak.jpg'
import brandCard from '../assets/photos/brand-card.jpg'
import interiorLiving from '../assets/photos/interior-living.jpg'
import interiorLounge from '../assets/photos/interior-lounge.jpg'
import interiorBunks from '../assets/photos/interior-bunks.jpg'
import unitSalem from '../assets/photos/unit-salem.jpg'
import unitJayco from '../assets/photos/unit-jayco.jpg'
import unitCherokee from '../assets/photos/unit-cherokee.jpg'
import unitWildwood from '../assets/photos/unit-wildwood.jpg'
import unitSabre from '../assets/photos/unit-sabre.jpg'
import unitColeman from '../assets/photos/unit-coleman.jpg'
import unitPassport from '../assets/photos/unit-passport.jpg'
import unitGeopro from '../assets/photos/unit-geopro.jpg'
import unitAvenger from '../assets/photos/unit-avenger.jpg'
import unitVibe from '../assets/photos/unit-vibe.jpg'
import unitViking from '../assets/photos/unit-viking.jpg'
import fleetColemanSlide from '../assets/photos/fleet-coleman-slide.jpg'
import fleetAspen from '../assets/photos/fleet-aspen.jpg'
import fleetGeoproPalms from '../assets/photos/fleet-geopro-palms.jpg'
import fleetColemanWoods from '../assets/photos/fleet-coleman-woods.jpg'
import fleetCruiselite from '../assets/photos/fleet-cruiselite.jpg'
import fleetKingsport from '../assets/photos/fleet-kingsport.jpg'
import fleetSandpiper from '../assets/photos/fleet-sandpiper.jpg'
import fleetKeystone5th from '../assets/photos/fleet-keystone-5th.jpg'
import fleetMotorhome from '../assets/photos/fleet-motorhome.jpg'
import fleetColemanDusk from '../assets/photos/fleet-coleman-dusk.jpg'
import fleetJaycoFlag from '../assets/photos/fleet-jayco-flag.jpg'

export const SITE_PHOTOS = {
  heroSunset,
  storyFleetLawn,
  storyFlagLot,
  storyCampfire,
  storyWaterfront,
  storyNightCamp,
  storyTwilightColeman,
  storyOutdoorKitchen,
  storyPalmHideaway,
  storyEveningRow,
  storyPondCamp,
  storyJeepOak,
  brandCard,
  interiorLiving,
  interiorLounge,
  interiorBunks,
} as const

export interface UnitPhotoSet {
  primary: string
  primaryAlt: string
  secondary: string
  secondaryAlt: string
  extra?: ReadonlyArray<{ url: string; caption: string; alt: string }>
}

// Note: Exact brand/model matches for Salem (001), Cherokee (003), Coleman (006), Passport (007), Viking (011).
// Remaining seed units use representative Zephyrhills fleet photos pending owner confirmation.
export const SEED_UNIT_PHOTOS: Readonly<Record<string, UnitPhotoSet>> = {
  'unit-001': {
    primary: unitSalem,
    primaryAlt: 'Forest River Salem bunkhouse trailer parked under Spanish-moss oaks with slide-out extended',
    secondary: interiorLiving,
    secondaryAlt: 'Warm wood-toned kitchen galley, dinette, and lounge sofa inside a family camper',
    extra: [{ url: interiorBunks, caption: 'Cozy Wood Bunkhouse', alt: 'Built-in bunk beds with ladder and privacy curtains' }],
  },
  'unit-002': {
    primary: unitJayco,
    primaryAlt: 'Jayco travel trailer parked on shaded Florida lawn under oak trees',
    secondary: interiorLounge,
    secondaryAlt: 'Leather sofa, booth dinette, and bright camper windows overlooking trees',
  },
  'unit-003': {
    primary: unitCherokee,
    primaryAlt: 'Forest River Cherokee travel trailer set up under a lush green Florida canopy',
    secondary: storyOutdoorKitchen,
    secondaryAlt: 'Open outdoor camp kitchen under trailer awning at a shaded site',
  },
  'unit-004': {
    primary: unitWildwood,
    primaryAlt: 'Compact single-axle Forest River Wildwood FSX camper ready to hitch',
    secondary: interiorBunks,
    secondaryAlt: 'Bunkhouse corner with wood trim, ladder, and booth dinette seating',
  },
  'unit-005': {
    primary: unitSabre,
    primaryAlt: 'Forest River Sabre Cobalt fifth wheel prepared for an extended resort stay',
    secondary: interiorLounge,
    secondaryAlt: 'Plush leather sofa and oversized residential windows inside the lounge',
    extra: [{ url: fleetKeystone5th, caption: 'Luxury Evening Setup', alt: 'Fifth-wheel trailer leveled at golden hour' }],
  },
  'unit-006': {
    primary: unitColeman,
    primaryAlt: 'Coleman bunkhouse travel trailer under tall oak trees with awning deployed',
    secondary: interiorBunks,
    secondaryAlt: 'Stacked twin bunk beds with privacy curtains for family trips',
    extra: [{ url: fleetColemanDusk, caption: 'Evening Awning Lights', alt: 'Coleman camper lit warmly at dusk' }],
  },
  'unit-007': {
    primary: unitPassport,
    primaryAlt: 'Keystone Passport Ultra Lite trailer marked Rent Me 813-713-4508 on green lawn',
    secondary: interiorLiving,
    secondaryAlt: 'Bright galley kitchen, booth dinette, and warm wood cabinetry',
  },
  'unit-008': {
    primary: unitGeopro,
    primaryAlt: 'Forest River Geo Pro compact off-road style travel trailer with step-in stairs',
    secondary: fleetGeoproPalms,
    secondaryAlt: 'Geo Pro tucked under Florida palms beside a wooden picnic table',
  },
  'unit-009': {
    primary: unitAvenger,
    primaryAlt: 'Prime Time Avenger ATI travel trailer ready on our Zephyrhills lawn',
    secondary: interiorBunks,
    secondaryAlt: 'Cozy wood-panel bunkhouse sleeping nook with ladder',
  },
  'unit-010': {
    primary: unitVibe,
    primaryAlt: 'Forest River Vibe travel trailer on grassy Florida setup lot',
    secondary: interiorLiving,
    secondaryAlt: 'Open galley kitchen, microwave, stove, and convertible dinette',
  },
  'unit-011': {
    primary: fleetColemanWoods,
    primaryAlt: 'Lightweight travel trailer nestled beneath shady oak trees beside a picnic table and fire pit',
    secondary: interiorLounge,
    secondaryAlt: 'Warm camper interior with convertible booth dinette and sofa',
    extra: [{ url: unitViking, caption: '2024 Viking 262BHS Promo', alt: '2024 Forest River Viking 262BHS offered by Zephyrhills RV Rentals' }],
  },
}

export const SCAFFOLD_FLEET_PHOTOS: ReadonlyArray<{ url: string; alt: string }> = [
  { url: fleetColemanSlide, alt: 'Coleman slide-out trailer under Florida sky' },
  { url: fleetAspen, alt: 'Keystone Aspen Trail travel trailer shaded by oaks' },
  { url: fleetGeoproPalms, alt: 'Geo Pro trailer nestled among Florida palm trees' },
  { url: fleetColemanWoods, alt: 'Coleman camper parked by fire pit and picnic table in the woods' },
  { url: fleetCruiselite, alt: 'Forest River Cruise Lite trailer at sunny deck campsite' },
  { url: fleetKingsport, alt: 'Kingsport travel trailer beneath live oak trees' },
  { url: fleetSandpiper, alt: 'Forest River Sandpiper destination trailer beside Florida water' },
  { url: fleetKeystone5th, alt: 'Keystone fifth wheel leveled at golden dusk' },
  { url: fleetMotorhome, alt: 'Class C motorhome illuminated under twilight sky' },
  { url: fleetColemanDusk, alt: 'Coleman trailer with LED awning lights glowing at dusk' },
  { url: fleetJaycoFlag, alt: 'Jayco camper parked beneath a waving American flag' },
  { url: unitSalem, alt: 'Forest River Salem bunkhouse under mossy oaks' },
  { url: unitAvenger, alt: 'Prime Time Avenger ATI travel trailer' },
  { url: unitVibe, alt: 'Forest River Vibe camp-anywhere travel trailer' },
  { url: unitPassport, alt: 'Keystone Passport Ultra Lite trailer' },
  { url: unitCherokee, alt: 'Forest River Cherokee trailer in green canopy' },
]

export type GalleryCategory = 'all' | 'life' | 'evenings' | 'interiors' | 'fleet'

export interface GalleryPhotoItem {
  id: string
  url: string
  title: string
  caption: string
  category: Exclude<GalleryCategory, 'all'>
  unitSlug?: string
}

export const GALLERY_STORY_PHOTOS: ReadonlyArray<GalleryPhotoItem> = [
  { id: 'gal-1', url: heroSunset, title: 'Florida Sunset Pull-In', caption: 'Golden-amber dusk settling behind Spanish-moss oaks on a pasture lane.', category: 'evenings' },
  { id: 'gal-2', url: storyCampfire, title: 'Around the Campfire', caption: 'Warm evening fire beside the awning lights — just bring s’mores.', category: 'evenings' },
  { id: 'gal-3', url: storyWaterfront, title: 'Palms & Waterfront Views', caption: 'Parked right beneath swaying Florida palms with water just steps away.', category: 'life' },
  { id: 'gal-4', url: storyNightCamp, title: 'String Lights After Dark', caption: 'Cozy chairs, outdoor rugs, and glowing string lights on a family weekend.', category: 'evenings' },
  { id: 'gal-5', url: storyOutdoorKitchen, title: 'Outdoor Camp Kitchen', caption: 'Cook breakfast under the awning while listening to the morning birds.', category: 'life' },
  { id: 'gal-6', url: storyPalmHideaway, title: 'Shaded Palm Hideaway', caption: 'Quiet Florida hammock site with room for a tent alongside the camper.', category: 'life' },
  { id: 'gal-7', url: storyPondCamp, title: 'Lakeside Afternoon', caption: 'Relaxed pond-side setup with camp chairs and shade awning.', category: 'life' },
  { id: 'gal-8', url: storyJeepOak, title: 'Easy Hitch & Go', caption: 'Headed out from beneath the live oaks with a clean, level hitch.', category: 'life' },
  { id: 'gal-9', url: storyFleetLawn, title: 'Zephyrhills Lot Lineup', caption: 'Clean, inspected campers lined up and ready for weekend pickup.', category: 'fleet' },
  { id: 'gal-10', url: storyFlagLot, title: 'Hometown Hospitality', caption: 'Proudly serving Zephyrhills, Tampa Bay & Ocala WEC families.', category: 'fleet' },
  { id: 'gal-11', url: storyTwilightColeman, title: 'Under the Florida Stars', caption: 'A quiet starry night outside a warmly lit Coleman trailer.', category: 'evenings' },
  { id: 'gal-12', url: storyEveningRow, title: 'Group Rally Nights', caption: 'Multiple trailers rolled out together for a memorable campout.', category: 'evenings' },
  { id: 'gal-13', url: interiorLiving, title: 'Full Galley & Dinette', caption: 'Stove, microwave, fridge, and sunlit booth seating that feels like home.', category: 'interiors' },
  { id: 'gal-14', url: interiorLounge, title: 'Cozy Living Lounge', caption: 'Plush sofa and big picture windows overlooking the campsite trees.', category: 'interiors' },
  { id: 'gal-15', url: interiorBunks, title: 'Kid-Favorite Bunkhouse', caption: 'Warm wood bunks with a built-in ladder and privacy curtains.', category: 'interiors' },
  { id: 'gal-16', url: unitPassport, title: 'Passport to Paradise', caption: 'Keystone Passport Ultra Lite — rent direct at (813) 713-4508.', category: 'fleet', unitSlug: 'passport-to-paradise' },
  { id: 'gal-17', url: unitSalem, title: 'Coastal Comfort (Salem)', caption: 'Forest River Salem bunkhouse with slide-out under mossy oaks.', category: 'fleet', unitSlug: 'coastal-comfort' },
  { id: 'gal-18', url: unitViking, title: '2024 Viking 262BHS', caption: 'Fresh family-ready Viking bunkhouse in our Zephyrhills fleet.', category: 'fleet', unitSlug: 'coastal-explorer' },
  { id: 'gal-19', url: fleetGeoproPalms, title: 'Tucked Under the Palms', caption: 'Compact Geo Pro resting beside a wooden picnic table.', category: 'life', unitSlug: 'forest-adventure' },
  { id: 'gal-20', url: fleetColemanDusk, title: 'Awning Glow at Dusk', caption: 'Ready for board games and late-night porch talk.', category: 'evenings', unitSlug: 'three-tons-of-fun' },
  { id: 'gal-21', url: unitSabre, title: 'Sabre Fifth Wheel', caption: 'Spacious multi-slide luxury comfort for Ocala WEC & snowbird stays.', category: 'fleet', unitSlug: 'coastal-luxury' },
  { id: 'gal-22', url: fleetColemanWoods, title: 'Shaded Fire-Pit Site', caption: 'Classic Florida woods site with campfire ring and picnic table.', category: 'life' },
  { id: 'gal-23', url: fleetSandpiper, title: 'Waterfront Retreat', caption: 'Extended-stay trailer set up with sweeping water views.', category: 'fleet' },
  { id: 'gal-24', url: fleetMotorhome, title: 'Nighttime Ready', caption: 'Warm porch lights greeting campers after sunset.', category: 'evenings' },
]
