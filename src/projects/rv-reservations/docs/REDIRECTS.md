# Legacy GoDaddy 301 Redirect Map — Coastal Campers (R17)

Configure these permanent `301` redirects on the standalone host (CDN / Nginx / Next.js `redirects()` / Cloudflare Rules) before DNS cutover to preserve SEO equity and backlinks.

## 1. Core Content & Legal Routes

| Legacy GoDaddy URL | New Canonical URL | Status |
|---|---|---:|
| `/reviews-3` | `/reviews` | 301 |
| `/florida-rv-camping-tips` | `/camping-tips` | 301 |
| `/terms-and-conditions` | `/terms` | 301 |
| `/contact-us` | `/contact` | 301 |
| `/frequently-asked-questions` | `/faq` | 301 |
| `/luxury-collection` | `/inventory?luxuryOnly=true` | 301 |

## 2. All 11 Legacy Trailer Slugs (`/<slug>` → `/trailers/<slug>`)

| Legacy URL | New Canonical URL |
|---|---|
| `/coastal-comfort` | `/trailers/coastal-comfort` |
| `/coastal-oasis` | `/trailers/coastal-oasis` |
| `/wandering-wolf` | `/trailers/wandering-wolf` |
| `/red-rover` | `/trailers/red-rover` |
| `/coastal-luxury` | `/trailers/coastal-luxury` |
| `/three-tons-of-fun` | `/trailers/three-tons-of-fun` |
| `/passport-to-paradise` | `/trailers/passport-to-paradise` |
| `/forest-adventure` | `/trailers/forest-adventure` |
| `/adventure-awaits` | `/trailers/adventure-awaits` |
| `/coastal-breeze` | `/trailers/coastal-breeze` |
| `/coastal-explorer` | `/trailers/coastal-explorer` |

## 3. Legacy Blog URLs (`/blog/f/<slug>` → `/blog/<slug>`)

| Legacy URL | New Canonical URL |
|---|---|
| `/blog/f/cheeseburger-in-auberndale` | `/blog/cheeseburger-in-auburndale` |
| `/blog/f/:slug` | `/blog/:slug` |

> Verify every redirect returns HTTP `301` with zero redirect chains, and crawl the staged sitemap in Google Search Console immediately after cutover.
