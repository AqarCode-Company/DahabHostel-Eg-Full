# 🔎 SEO

What the site emits today, how to add a page that does not break it, and the four
things that are broken right now. Everything below was checked against a
production build served locally on 2026-12-08.

## The pieces

| Piece | File | What it does |
| --- | --- | --- |
| Metadata factory | `app/_lib/seo.ts` → `generateSEO` | title, description, keywords, canonical, Open Graph, Twitter card, robots |
| Structured data | `app/_lib/seo.ts` → `generateOrganizationSchema`, `generateBreadcrumbSchema` | plain objects, rendered by `app/_components/shared/json-ld.tsx` |
| Root metadata | `app/[locale]/layout.tsx` → `generateMetadata` | the fallback title and description for every route that has none |
| Sitemap | `app/sitemap.ts` | 15 routes × 4 locales |
| Robots | `app/robots.ts` | allow all, disallow `/api/`, `/admin/`, `/_next/` |
| Canonical origin | `NEXT_PUBLIC_BASE_URL`, defaulting to `https://dahabhostel.com` | used by the factory, the sitemap and robots |
| Locale list | `app/routing.ts` (`en`, `ar`, `fr`, `es`; default `en`; prefix always) | the single source for the four locales |

## What a page emits

`generateSEO` builds:

- `title`: `` `${title} | Dahab Hostel Cairo` ``
- `description`, `keywords` (site keywords merged with the page's own)
- `metadataBase` from `NEXT_PUBLIC_BASE_URL`
- `alternates.canonical`
- `openGraph` with `url`, `siteName`, a 1200×630 image, `locale`, `type: website`
- `twitter` as `summary_large_image`
- `robots: { index: true, follow: true }`

Verified on `/en`: `<title>Best Hostel in Egypt — Dahab Hostel Downtown Cairo |
Dahab Hostel Cairo</title>`, `og:locale en`, `og:site_name "Welcome to Dahab
Hostel in Cairo..."`, two JSON-LD blocks (the `Hostel` organization from the root
layout plus the `BreadcrumbList` from the home page).

## Broken, verified today

### 1. The canonical on every tour page points at the locale root

`generateSEO` defaults `canonical` to `` `${BASE_URL}/${locale}` ``, and the tour
page calls it without a canonical:

```tsx
// app/[locale]/our-tours/[slug]/page.tsx
return generateSEO({ title: tour.cardTitle, description: tour.description, locale });
```

Served output for `/en/our-tours/giza-pyramids`:

```html
<link rel="canonical" href="https://dahabhostel.com/en">
```

44 prerendered tour pages all claim to be the site root. Google will pick one and
drop the rest. Fix: pass an explicit `canonical` built from the base URL, the
locale and the slug, and consider removing the default so the factory fails loudly
instead of silently pointing at the root.

### 2. There is no `hreflang`

No page emits `<link rel="alternate" hreflang="...">` for any locale. The four
locales are separate URLs with identical content and no relationship declared, so
search engines treat them as four unrelated pages that duplicate each other. Fix:
add `alternates.languages` in `generateSEO`, built from `routing.locales`, plus an
`x-default` pointing at `en`. One place, every page.

### 3. Pages without `generateMetadata` inherit the home title

`/en/privacy`, `/en/terms`, `/en/cookies`, `/en/booking`, `/en/destinations` and
the `[...not-found]` catch-all all serve the home title
(`Best Hostel in Egypt — Dahab Hostel Downtown Cairo`) because the root layout's
`generateMetadata` is the only one that applies. Verified by request.

`/en/booking` is a live booking page with the home title; that is the one to fix
first.

### 4. The sitemap lists 60 URLs and the site has more

`app/sitemap.ts` lists 15 routes × 4 locales:

`""`, `/our-tours`, `/location`, `/photos`, `/book-now`, `/city-info`,
`/about-us`, `/contact-us`, `/services-brochure`, `/entrance-fees`, `/prices`,
`/tours-prices`, `/airport-pickup-service`, `/write-a-review`, `/blog`

Missing: the 44 tour detail URLs (`/our-tours/[slug]`), `/itinerary-generator`,
`/privacy`, `/terms`, `/cookies`, `/booking`, `/contact`, `/login`.

Also `lastModified: new Date()` is evaluated at build time (`sitemap.xml` is
prerendered as static), so after every deploy all 60 URLs claim to have changed on
the same day, whether or not the content did. Search engines learn to ignore
`lastmod` when it lies. Use a real date (a content module export, or the newest
row's `updated_at`), and set `changeFrequency` per route rather than `daily`
everywhere.

## Adding a page without breaking any of it

1. `generateMetadata` in the page file, through `generateSEO`, with an explicit
   `canonical` built from `NEXT_PUBLIC_BASE_URL`, the locale and the path.
2. Add the route to `app/sitemap.ts` (or to a `dynamicRoutes` list if it has
   parameters).
3. If the page has a structured type, add a schema factory next to the existing
   two rather than inlining a script tag.
4. Keep the copy in `messages/<locale>/pages.json` under the page's own key, and
   write `en` first.
5. Check the built output, not the source:

```bash
cd frontend/web
NEXT_PUBLIC_SUPABASE_URL=https://x.supabase.co \
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_x \
NEXT_PUBLIC_BASE_URL=https://dahabhostel.com pnpm build
npx next start -p 3100 &
curl -s localhost:3100/en/<route> | grep -o '<link rel="canonical"[^>]*>'
curl -s localhost:3100/en/<route> | grep -o 'hreflang="[a-z]*"'
```

The Supabase values are required for the server to start at all (see
[reliability](reliability.md#the-site-cannot-start-without-supabase-variables)).

## Structured data

Present: `Hostel` (name, address, phone, email, logo, `sameAs` to Facebook,
Instagram, YouTube and TripAdvisor) on every page from the root layout, and a
`BreadcrumbList` on the home page only.

Missing, and worth having on a site that sells tours and rooms:

- `TouristAttraction` or `Product` with `Offer` per tour page — price is not in the
  data modules, so the offer would need a price field first.
- `Hotel`/`LodgingBusiness` for the hostel itself is covered by `Hostel`.
- `Review`/`AggregateRating` only if real approved reviews exist; the `reviews`
  table is the place, and inventing a rating is a manual-action risk.
- `BreadcrumbList` on every page that is not the home page. The factory exists;
  only the home page calls it.

## Images and social cards

- `og:image` defaults to the WebP home banner while the layout uses
  `images.ogCover` (`/images/og-cover.jpg`, exactly 1200×630). Prefer the JPEG for
  social: some scrapers still refuse WebP.
- `og:site_name` is `"Welcome to Dahab Hostel in Cairo..."` (from
  `app/_data/site.ts`). That string is a tagline, not a site name; it shows up in
  link previews.
- `og:image` declares `width: 1200, height: 630` for whatever image is passed.
  Only the JPEG is actually that size.
- There is no dynamic OG image route. If a per-tour card is wanted, it is a new
  `opengraph-image.tsx` per route, not a screenshot.

## Things not to do

- Do not add a `<meta name="keywords">` per page. The factory already does it and
  it has no effect on ranking.
- Do not set `robots: noindex` on a page to hide it. Add it to `robots.ts` or
  remove it.
- Do not create an `/ar`-only canonical. One canonical per page, pointing at that
  page's own locale URL; the locale relationship belongs in `hreflang`.
