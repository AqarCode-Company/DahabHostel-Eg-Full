# 📈 Scalability

What breaks first as traffic and data grow, in the order it will break, and what
to do about each one. The free-tier facts come from `docs/decisions.md` §6 and
`docs/deployment.md`; the code facts were read on 2026-12-08.

## What the current shape costs per request

| Path | Per-request work |
| --- | --- |
| Any site page | middleware → `supabase.auth.getUser()` (a network call to Supabase Auth, on **every** request), then a server render that reads `app/_data` and `messages/` from the bundle |
| A form submission | one PostgREST insert from the browser with the anon key, under RLS |
| `GET /api/v1/*` | one Postgres query through EF Core, no caching |
| `GET /api/v1/admin/overview` | several counts plus the latest rows, per dashboard load |
| `/sitemap.xml`, `/robots.txt` | static, prerendered |

The middleware call is the one to know about: an anonymous visitor who only wants
the home page still triggers a Supabase Auth round-trip before any HTML is
produced. It exists to refresh the session cookie for the login flow, which only
matters for signed-in users.

## What breaks first

### 1. The API's connection pool, then the host's memory

`ConnectionStrings__Postgres` is documented with `Maximum Pool Size=20` for
pgbouncer compatibility, and `docs/deployment.md` recommends the free
MonsterASP.NET plan: **256 MB RAM, one site**. EF Core with `EnableRetryOnFailure(3,
5s)` and a 30 s command timeout will happily queue requests behind a saturated
pool, so the symptom is latency climbing, then 500s, not a clean refusal.

- Keep every query `AsNoTracking()` for reads (the `Ef*Store` files do).
- Never page in memory. `PageAsync` takes `page`/`pageSize` and `Paging.Normalize`
  caps the size — keep that cap when adding an endpoint.
- If concurrency grows, the pool is the knob: raise `Maximum Pool Size` only with
  the Supabase plan's own connection limit in view, and prefer a paid host with
  more RAM before raising it.

### 2. The Supabase free tier

- 500 MB database, 1 GB storage, and **the project pauses after about a week of
  inactivity**. The first request after a pause is slow, which reads as "the site
  is broken" to a visitor and to a monitor.
- No automatic backups. A schema change without an export is unrecoverable.
- Every write is a direct insert from the browser, so abuse is limited only by the
  RLS insert policy and the honeypot. There is no rate limit, no captcha and no
  queue. A scripted loop of `POST /rest/v1/booking_requests` fills the table.

### 3. Vercel Hobby

`docs/decisions.md` §6 already names this: the Hobby plan is for personal,
non-commercial use, and `dahabhostel.com` is a commercial site. That is a
compliance risk that grows with traffic, and it is a plan decision, not a code
change.

### 4. Reads that should be cached and are not

- `GET /api/v1/tours`, `/rooms`, `/gallery`, `/fees`, `/reviews` change when staff
  edit the catalogue — not per request. A 60 s `Cache-Control: public,
  max-age=60, stale-while-revalidate=300` plus an ETag would remove almost all of
  the API's database load for free.
- The dashboard's `/overview` and `/analytics?days=30` re-query on every visit.
  The analytics series is a candidate for a short in-memory cache keyed by
  `(days, minute)`.

### 5. The admin inbox queries

`EfRequestStore.PageAsync` runs one `SELECT` with `ILIKE '%term%'` on `name` and
`email`. `ILIKE` with a leading wildcard cannot use a btree index, so search cost
grows linearly with the table. At a few thousand rows it is invisible; at a few
hundred thousand it is the slowest screen in the dashboard. When that day comes,
the fix is a trigram index (`pg_trgm` on `name` and `email`) or full-text search,
not a bigger host.

### 6. Data model growth

Fifteen tables, none partitioned, all with `bigint` or `uuid` keys. The four
request tables are append-only and will be the first to grow. Two cheap
preparations when it matters:

- An index on `created_at DESC` per request table (the inbox always orders by it).
- An archive policy: requests older than N years move to a `*_archive` table, so
  the inbox stays fast and the free-tier 500 MB stays comfortable.

## What scales fine as-is

- Public pages: static content modules in the bundle, no database read, served by
  Vercel's CDN once they are prerendered (see [performance](performance.md) — they
  are not yet).
- Images: served from the app origin with a one-year immutable cache; the CDN does
  the work.
- The sitemap and robots: static.
- The API's read surface: stateless, horizontally scalable behind any host.

## The order of work, when growth actually arrives

1. Prerender the static routes (removes the render, keeps the middleware call).
2. Stop calling `supabase.auth.getUser()` for visitors without a session cookie —
   skip the refresh when no `sb-*` cookie is present. This is the single largest
   per-request saving on the site.
3. Add `Cache-Control` and ETags to the public API reads.
4. Move the four form writes from the browser to the API, with rate limiting and
   idempotency (see [reliability](reliability.md)).
5. Add the `created_at` indexes and a retention policy for request tables.
6. Only then: a bigger host, a bigger Supabase plan, or Dapper for the reporting
   queries that `docs/decisions.md` §3 already earmarks.

## What not to do

- Do not add a Redis cache, a message queue or a second database before step 5.
  The current bottleneck is per-request work that a header would remove.
- Do not shard or partition the request tables. They are small.
- Do not cache the admin surface. It is a handful of users and correctness matters
  more than latency.
