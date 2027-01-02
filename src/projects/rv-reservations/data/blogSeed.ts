// src/projects/rv-reservations/data/blogSeed.ts — 10 clean-slug blog post stubs for Coastal Campers

import type { CmsBlogPost } from '../typesBooking.ts'

// TODO(review): migrate full post bodies from GoDaddy and replace placeholder paragraphs
export const BLOG_SEED: CmsBlogPost[] = [
  {
    id: 'blog-1', slug: 'cheeseburger-in-auburndale', title: 'Cheeseburger in Auburndale (Margaritaville Campout)',
    category: 'Trip Notes', publishedAt: '2026-11-12', readMinutes: 4,
    legacyPath: '/blog/f/cheeseburger-in-auberndale',
    excerpt: 'Weekend rally tips, nearby lakeside campsites, and family-friendly stops near Auburndale.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy (fixed Auburndale & Margaritaville spelling).'],
  },
  {
    id: 'blog-2', slug: 'ocala-world-equestrian-center-rv-guide', title: 'Staying at World Equestrian Center (Ocala) by RV',
    category: 'Ocala / WEC', publishedAt: '2026-10-28', readMinutes: 5,
    excerpt: 'How multi-week delivery works, what hookups to reserve, and qualifying for free 14+ night delivery.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
  {
    id: 'blog-3', slug: 'snowbird-camping-nov-to-apr', title: 'Florida Snowbird Season: Booking Nov–Apr Early',
    category: 'Seasonal', publishedAt: '2026-10-05', readMinutes: 4,
    excerpt: 'Why Florida state parks fill up 11 months out and how long-term rental discounts save money.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
  {
    id: 'blog-4', slug: 'midsize-suv-tow-checklist', title: 'Can My Midsize SUV Tow a Camper? 7-Pin & Brake Guide',
    category: 'Towing', publishedAt: '2026-09-14', readMinutes: 6,
    excerpt: 'Verify frame hitch, payload limits, 7-pin wiring, and how the Curt Echo Bluetooth controller works.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
  {
    id: 'blog-5', slug: 'fort-desoto-camping-tips', title: 'How to Snag a Waterfront Site at Fort DeSoto',
    category: 'Campgrounds', publishedAt: '2026-08-22', readMinutes: 4,
    excerpt: 'Best loops for families, dog-friendly beach rules, and setting up cancellation alerts.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
  {
    id: 'blog-6', slug: 'hillsborough-river-weekend', title: 'A First-Timer Weekend at Hillsborough River State Park',
    category: 'Campgrounds', publishedAt: '2026-07-30', readMinutes: 4,
    excerpt: 'Just 16 miles from Zephyrhills — shaded pads, suspension bridge walks, and easy setup.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
  {
    id: 'blog-7', slug: 'sun-n-fun-lakeland-rv-planning', title: "Sun 'n Fun Aerospace Expo: RV Lodging Tips",
    category: 'Events', publishedAt: '2026-06-18', readMinutes: 5,
    excerpt: 'Plan ahead for Lakeland airshow week — minimum stays, generator rules, and cooling tips.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
  {
    id: 'blog-8', slug: 'dog-friendly-campgrounds-tampa', title: 'Best Dog-Friendly Campgrounds Near Tampa Bay',
    category: 'Pets', publishedAt: '2026-05-11', readMinutes: 4,
    excerpt: 'Bring your pup along safely with our $75 dog-friendly trip add-on and shaded park picks.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
  {
    id: 'blog-9', slug: 'what-to-pack-travel-trailer', title: 'What We Stock vs. What You Should Pack',
    category: 'Checklist', publishedAt: '2026-04-02', readMinutes: 3,
    excerpt: 'Skip hauling hoses and cookware — check our included gear list and optional linens kit.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
  {
    id: 'blog-10', slug: 'florida-winterization-advisory', title: 'Cold-Snap Advisory: Camping Oct–Mar in Florida',
    category: 'Maintenance', publishedAt: '2026-02-20', readMinutes: 3,
    excerpt: 'What renters need to know during occasional North/Central Florida overnight freezes.',
    bodyParagraphs: ['TODO(review): migrate full post body from GoDaddy.'],
  },
]
