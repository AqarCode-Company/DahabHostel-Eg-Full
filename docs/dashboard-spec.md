# Admin dashboard - behaviour spec (for the Angular rebuild)

This is a capture of the admin dashboard that currently lives inside the Next.js
app at `frontend/web/app/[locale]/admin/**`, written so it can be rebuilt in the
separate Angular dashboard (`Dashboard-EstateFlow-F`) and served by the ASP.NET
API in `backend/`. It records what the dashboard does today, not what it should
ideally do; gaps and bugs are listed at the end so they are not copied over by
accident.

Source of truth: the code in this repo at commit `94f1f7c`, read file by file.
Every screen below is live today at `https://dahabhostel.com/en/admin/overview`.

---

## 1. Who can use it

| Rule | Today |
| --- | --- |
| Identity | Supabase Auth, email + password (the same `/login` page also allows sign-up) |
| Session | `@supabase/ssr` cookies, refreshed in `middleware.ts` on every request |
| Authorisation | `profiles.role = 'admin'`. The layout calls `getProfile()` and redirects anonymous visitors to `/login?next=…`; a signed-in non-admin sees a "forbidden" card |
| Staff role | `profiles.role` allows `guest | admin | staff`, but the layout only lets `admin` through, so `staff` cannot open the dashboard at all |
| Database | Row-level security: every admin policy is `exists (select 1 from profiles where id = auth.uid() and role = 'admin')` |
| Session actions | Every server action calls `requireAdmin()` before touching the database |

The dashboard is bilingual and RTL-aware: it follows the site locale
(`en · ar · fr · es`) and mirrors its whole layout in Arabic.

## 2. Shell and navigation

- Fixed left sidebar, collapsible to an icon rail, becomes an overlay drawer
  under `lg`. RTL mirrors the side.
- Brand link at the top, four nav groups, profile block and sign-out at the
  bottom, `LangSwitcher` + `ThemeToggle` in the top bar, page title derived from
  the active route.
- Nav groups and routes:

| Group | Item | Route |
| --- | --- | --- |
| Overview | Overview | `/admin/overview` |
| Requests | Management (combined inbox) | `/admin/management` |
| | Bookings | `/admin/bookings` |
| | Tour requests | `/admin/tour-requests` |
| | Airport pickups | `/admin/airport-pickups` |
| | Contact messages | `/admin/contacts` |
| Content | Content (blog / gallery / fees / settings) | `/admin/content` |
| | Rooms | `/admin/rooms` |
| | Tours | `/admin/tours` |
| | Entrance fees | `/admin/entrance-fees` |
| | Gallery | `/admin/gallery` |
| | Blog | `/admin/blog` |
| | Reviews | `/admin/reviews` |
| Management | Users | `/admin/users` |
| | Analytics | `/admin/analytics` |
| | Settings | `/admin/settings` |

`/admin` itself only redirects to `/admin/overview`.

Note the duplication: `/admin/management` repeats the five request screens as
tabs, `/admin/content` repeats blog + gallery + fees + settings as tabs, and the
same screens also exist as standalone routes. In the rebuild, pick one: a
section with tabs, and drop the standalone duplicates.

## 3. Screen by screen

### 3.1 Overview (`/admin/overview`)

Two KPI rows and three panels.

- Row 1: booking requests, tour requests, airport pickups, contact messages,
  pending reviews.
- Row 2: active rooms (with "of N total"), active tours (with "of N total"),
  published posts, total users.
- Panel: bookings per day for the last 30 days (bar chart, zero-filled days).
- Panel: request totals by type (pie: bookings, tour requests, pickups, contacts).
- Panel: recent activity, the 10 newest rows across the five request tables,
  merged and sorted by `created_at` descending, each with a type icon, the
  person's name, an email and a one-line detail (room / destinations / airport /
  subject / review title).
- Every panel has a load-error state with a retry link.

Reads: `getDashboardCounts`, `getRecentActivity(10)`, `getBookingRequestsByDate(30)`,
`getRequestsByType` - all twelve counts plus five small list queries, in parallel.

### 3.2 Requests inbox (`/admin/management`, plus the four standalone routes)

One table per request type, 20 rows per page, newest first, with a free-text
search over name and email (contact messages also search subject).

| Table | Columns |
| --- | --- |
| `booking_requests` | name, email, room, check-in, check-out, guests, created |
| `tour_requests` | name, email, guests, period, destinations, created |
| `airport_pickups` | name, email, phone, airport, flight no, arrival date, arrival time, persons, created |
| `contact_messages` | name, email, subject, message (2-line clamp), created |
| `profiles` | full name, email, phone, role badge, created |

Each table has paging (previous/next + page count), an empty state and a
load-error state. Request rows are read-only: there is no status field, no
assignment, no reply and no delete button wired to the UI, even though the
delete server actions exist for all four request types.

### 3.3 Rooms (`/admin/rooms`)

Table of all rooms including inactive ones: name, slug, category, price (EGP),
capacity, active badge.

- Create and edit through a modal form (`RoomEditor`): name, slug, price EGP,
  price label, description, category (`dorm` | `private`), capacity, amenities
  (comma separated), image URL, sort order, active.
- Row actions: edit, activate/deactivate, delete (with confirm).
- Validation (server): slug `^[a-z0-9]+(-[a-z0-9]+)*$` and unique in the DB,
  price ≥ 0, name 1–120 chars, amenities up to 50 items.

Images are URLs, not uploads - media is uploaded to Supabase Storage by a script
(`frontend/web/scripts/upload-images-to-supabase.mjs`), never from the dashboard.

### 3.4 Tours (`/admin/tours`)

Table of all tours: title, slug, category, duration, active badge.

- Row actions: activate/deactivate, delete (cascades itinerary + gallery).
- There is **no** create or edit UI, even though `upsertTour` exists with a full
  validation schema (slug, title, card title, category `history | adventure |
  leisure`, duration, description, image, highlights, inclusions, exclusions,
  notes, sort order, active).

### 3.5 Reviews (`/admin/reviews`)

Table: author, rating (star + N/5), title, body (2-line clamp), status badge,
created. Filters: all / pending / approved, plus search over author and body.
Row actions: approve, unapprove, delete.

Only approved reviews are visible on the public site (`is_approved = true`).

### 3.6 Blog (`/admin/blog`)

Table: title, slug, published/draft badge, created. Row actions: publish /
unpublish (sets `is_published` and `published_at`), delete. No editor: posts
cannot be written or edited from the dashboard.

### 3.7 Gallery (`/admin/gallery`)

Read-only grid of every gallery row: image, caption, group tag
(`room | terrace | tour | general`). No upload, no caption edit, no delete
button, although `deleteGalleryItem` exists.

### 3.8 Entrance fees (`/admin/entrance-fees`)

Read-only two-column card layout: each fee group with its tagline, its items
(site name, price, "add-on" badge) and a footnote. Delete actions exist on the
server but are not wired to the UI.

### 3.9 Users (`/admin/users`)

Table: name, email, phone, role badge, created, with search and paging.
Row action: a role select (`guest` → `admin`, `staff` shown disabled).

Guardrails in `updateProfileRole`:
- an admin cannot demote themselves;
- the last remaining admin cannot be demoted;
- the target profile must exist.

### 3.10 Analytics (`/admin/analytics`)

Range selector: 7 / 30 / 90 days (`?days=`), default 30.

- Four KPI cards: rooms (count + active guest capacity = sum of `capacity` of
  active rooms), tours (count + active count), review rating (average + total),
  incoming requests (sum of the four request tables).
- Bookings-per-day bar chart for the selected window.
- Requests-by-type pie.

### 3.11 Settings (`/admin/settings`, also a tab under `/admin/content`)

Key/value editor over `site_settings` (`key` text PK, `value` jsonb). Lists every
key with its JSON value, edits it in a textarea, validates it parses as JSON,
adds new keys, refuses duplicate keys. This is where contact numbers, address
and TripAdvisor details live.

### 3.12 Sign out

`adminSignOut()` calls `supabase.auth.signOut()` then hard-navigates to `/{locale}/login`.

## 4. Data the dashboard touches

| Table | Read | Written by |
| --- | --- | --- |
| `booking_requests` | list, count, series | public form only |
| `tour_requests` | list, count | public form only |
| `airport_pickups` | list, count | public form only |
| `contact_messages` | list, count | public form only |
| `profiles` | list, count | role updates |
| `rooms` | list (all), count | create, update, activate, delete |
| `tours` | list (all), count | activate, delete |
| `reviews` | list, count, average | approve, unapprove, delete |
| `blog_posts` | list, count | publish/unpublish, delete |
| `gallery` | list | nothing |
| `fee_groups` / `fee_items` | list | nothing |
| `site_settings` | list | upsert |

## 5. Server actions (the write surface to reimplement)

`approveReview`, `unapproveReview`, `deleteReview`, `toggleRoomActive`,
`deleteRoom`, `upsertRoom`, `toggleTourActive`, `deleteTour`, `upsertTour`,
`toggleBlogPublished`, `deleteBlogPost`, `deleteGalleryItem`, `deleteFeeGroup`,
`deleteFeeItem`, `deleteContactMessage`, `deleteBookingRequest`,
`deleteTourRequest`, `deleteAirportPickup`, `updateProfileRole`,
`upsertSiteSetting`, `adminSignOut`.

Six of these (`deleteGalleryItem`, `deleteFeeGroup`, `deleteFeeItem`, and the
three request deletes) have no UI today; the API exposes them anyway so the
Angular build can wire buttons without waiting for backend work.

## 6. Known gaps in the current implementation

Worth fixing while rebuilding rather than porting:

1. `avgRating` on Analytics averages over up to 100 recent reviews and counts
   `null` ratings as 0, so the number is understated.
2. `/admin/management` loads all five datasets on every tab, even when only one
   tab is visible: five count queries plus five page queries per visit.
3. Several search forms render no submit button (`tour-requests`,
   `airport-pickups`, `contacts`, `users`), so search only works with Enter.
4. The bookings search button picks its label by comparing a translation string
   to `"الاسم"`.
5. Every admin page is `force-dynamic` and uses `count: exact` on every list, so
   each navigation is several Supabase round trips.
6. No audit trail: nothing records who changed a price, a role or a review.
7. Images can only be set by URL; there is no upload in the dashboard.
8. `staff` is a dead role: allowed by the DB, unusable in the UI.
9. `frontend/web/app/_components/sidebar-nav-item.tsx` and
   `frontend/web/app/_components/ui/chart.tsx` are already unreferenced.

## 7. How this maps onto the Angular dashboard

Suggested feature layout inside `Dashboard-EstateFlow-F` (keep its existing
shell, Tailwind tokens and routing style):

```text
src/app/
├── core/
│   ├── auth/            supabase client, session store, adminGuard
│   ├── http/            auth interceptor (Bearer token), error interceptor
│   └── api/             OverviewApi, RequestsApi, CatalogApi, ContentApi, UsersApi
└── features/
    ├── overview/        KPIs, bookings series, requests by type, recent activity
    ├── requests/        one table component reused for the four request kinds
    ├── catalog/         rooms (full CRUD), tours (activate/delete, editor later)
    ├── content/         blog, gallery, fees, settings
    ├── reviews/         moderation queue
    ├── users/           profile list + role select
    └── analytics/       range switch, KPI cards, two charts
```

- One reusable data-table component replaces `AdminDataTable` (paging, search,
  empty state, error state, row actions slot).
- Charts: whatever the EstateFlow dashboard already uses; the API returns plain
  `{ date, count }` and `{ name, value }` arrays so any chart library works.
- Auth: sign in with `supabase-js` against the same project, keep the access
  token in memory, attach it as `Authorization: Bearer …`, and let the API
  decide admin rights from `profiles.role`. Do not re-implement the role check
  in the client.
- Every screen above maps to one API route group in `backend/src/DahabHostel.Api/Endpoints/AdminEndpoints.cs`.

## 8. What the API already covers

Implemented and compiling in this PR (see `backend/`):

`GET /api/v1/admin/overview`, `GET /api/v1/admin/analytics`,
`GET|DELETE /api/v1/admin/requests/{kind}` (`bookings`, `tour-requests`,
`pickups`, `contacts`), `GET /api/v1/admin/reviews` + approve/unapprove/delete,
`GET|PATCH /api/v1/admin/rooms`, `GET|PATCH /api/v1/admin/tours`,
`GET /api/v1/admin/blog-posts`, `GET /api/v1/admin/gallery`,
`GET /api/v1/admin/fees`, `GET|PUT /api/v1/admin/settings`,
`GET /api/v1/admin/profiles` + `PUT /api/v1/admin/profiles/{id}/role`.

Not yet implemented: room create/update, tour create/update, blog write,
gallery upload/delete, fee editing. They are the next slice.
