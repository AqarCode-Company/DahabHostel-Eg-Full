# ⚡ Performance

The numbers this build actually produces, where the weight comes from, and the
budgets to hold a change to. Every figure below is from `pnpm build` in
`frontend/web` on 2026-12-08 (Next.js 15.5.19, Node 22).

## The build, measured

- Compiled in 4.9 s; 51 static pages generated; total wall time about 25 s.
- Shared First Load JS: **102 kB**.
- `/[locale]` (home): **298 kB** First Load JS.
- Most content routes (`/about-us`, `/our-tours`, `/photos`, `/prices`,
  `/blog`, `/location`, `/contact-us`, `/entrance-fees`, `/tours-prices`,
  `/services-brochure`, `/airport-pickup-service`, `/city-info`,
  `/itinerary-generator`, `/write-a-review`): **253 kB**.
- Legal pages (`/privacy`, `/terms`, `/cookies`): **295 kB** — the heaviest after
  the home page, for pages that are pure text.
- `/login` 185 kB, `/booking` and `/contact` 102 kB.
- Middleware bundle: **107 kB**, executed on every request that is not a static
  asset.
- `public/images/`: 9.7 MB across 84 files; largest single file 280 kB; none over
  300 kB, so the `CONTRIBUTING.md` rule holds.

## Static or dynamic

Only one route is prerendered: `/[locale]/our-tours/[slug]` (`●`, 44 paths from
`generateStaticParams`). Everything else is `ƒ`, server-rendered on demand,
including `/privacy`, `/terms`, `/cookies`, `/about-us` and `/photos`, which have
no per-request data at all — they read `app/_data` and `messages/`.

That is the single biggest win available: those pages could be `○` static or
`●` prerendered per locale, cutting TTFB to a CDN hit and removing a server
invocation per visit. They are dynamic because the root layout and the page
components use `getTranslations` and the theme script, and because nothing forces
prerendering. Adding `export const dynamic = 'force-static'` (or
`generateStaticParams` for the locale segment) is a per-route change worth doing
deliberately, one route per pull request, with a check that the locale switcher
still lands on the right URL.

## Where the weight is

1. **The home page is 298 kB.** It renders the header, the hero, six tour cards,
a gallery grid and the CTA band, and the shared 102 kB already carries
`next-intl`, `next-themes` and `react-hot-toast`.
2. **The legal pages are 295 kB because they are client components.**
`/privacy`, `/terms` and `/cookies` each start with `"use client"` and import
`motion` from `framer-motion` for one fade-in wrapper. Three text pages pay
roughly 190 kB over the 102 kB baseline for that. Removing `framer-motion` from
them (the CSS `animate-fade-up` keyframe already exists) is a one-line change per
page and the largest easy win in the repo.
3. **`framer-motion` is imported by nine files**: the three legal pages,
`loading.tsx`, `cookie-consent.tsx`, `recovery-screen.tsx`, `empty-state.tsx`,
`network-error.tsx` and `optimized-section.tsx`. The last three of those are not
rendered anywhere (see [components](components.md)).
4. **`recharts` is imported only by `app/_components/ui/chart.tsx`**, which nothing
imports. The dependency and the 365-line file can both go; until they do, they
cost nothing at runtime but they cost a review every time Dependabot bumps them.

## Images

`next.config.js` is configured properly: `formats: ['image/avif', 'image/webp']`,
`deviceSizes` 640–1920, `imageSizes` 16–384, `minimumCacheTTL` one year, and an
immutable `Cache-Control` for `/_next/static` and image extensions.

Two gaps:

- **`PageHero` renders the hero as a CSS background** (`style={{ backgroundImage }}`
  over a `bg-cover` div), so the LCP image on most pages bypasses `next/image`
  entirely: no AVIF/WebP negotiation, no `srcset`, no `priority` preload. The same
  pattern is used for the "what we provide" band on the home page. Converting
  `PageHero` to `<Image fill priority sizes="100vw" />` behind the shade overlay is
  the highest-value image change in the repo.
- **`gallery.tsx:33` uses a raw `<img>`** (`pnpm lint` warns about it). No
  optimization, no dimensions, so it can shift layout.

Images are served from the app origin (`/images/...`), not from Supabase. See
`AGENTS.md` for why that matters before you "fix" a path.

## Fonts

No font is loaded (no `next/font`, no `@font-face`, no Google Fonts link), so the
three families named in `globals.css` never arrive and the fallback renders. That
costs zero bytes today and costs a wrong typeface on every page. When you add
them, self-host with `next/font/local` and `display: 'swap'`; do not add a
render-blocking `<link>` to `fonts.googleapis.com`, which the comment in
`globals.css` was written to avoid.

## Caching and headers

- Immutable one-year cache on `/_next/static/*` and on image files.
- `X-DNS-Prefetch-Control`, `X-Content-Type-Options`, `Referrer-Policy`,
  `Permissions-Policy`, `X-Frame-Options` on every response; `poweredByHeader`
  off, `compress` on.
- No `Cache-Control` on HTML. A page that becomes static gets the CDN default;
  a dynamic page is not cached at all.
- The API sets no cache headers and has no response caching; `GET /api/v1/tours`
  hits Postgres every time.

## Budgets to hold

| Metric | Budget | Today |
| --- | --- | --- |
| First Load JS, any page | 300 kB | 298 kB home — at the line |
| Shared JS | 110 kB | 102 kB |
| Largest image in `public/images` | 300 kB | 280 kB |
| New dependency | justify the kB in the pull request | — |
| Home page LCP (mobile, 4G) | 2.5 s | not measured; hero is an unoptimized background |
| Build time | 60 s | ~25 s |

Exceeding a budget is a conversation in the pull request, not a silent merge.

## What to do first, in order

1. Make the static-content routes static (`/privacy`, `/terms`, `/cookies`,
   `/about-us`, `/photos`, `/location`, `/contact-us`).
2. Convert `PageHero` to `next/image` with `priority`.
3. Fix the raw `<img>` in `gallery.tsx`.
4. Drop `framer-motion` from the three legal pages, and delete `chart.tsx` plus the
   `recharts` dependency if nothing adopts them.
5. Re-measure. Do not optimize anything below this list before these five are done.
