# Target architecture - web, dashboard, API

This describes where the repository is going: one public web app, one separate
Angular dashboard, one ASP.NET Core API, one Supabase Postgres database. It is
the reference for the restructure in this branch.

## 1. Shape

```text
                    ┌───────────────────────────────┐
   visitors ───────►│  frontend/web  (Next.js 15)   │  public site, 4 locales
                    │  marketing, tours, forms      │  no admin, no dashboard
                    └───────────┬───────────────────┘
                                │ fetch (server or browser)
                    ┌───────────▼───────────────────┐
   staff ──────────►│  DahabHostel.Api (ASP.NET 10) │  /api/v1 public + /api/v1/admin
   (Angular app)    └───────────┬───────────────────┘
                                │ Npgsql / EF Core
                    ┌───────────▼───────────────────┐
                    │  Supabase Postgres + Storage  │  schema, RLS, auth, media
                    └───────────────────────────────┘
```

Three deployables, one database, one identity provider.

| Piece | Repo / location | Runs on |
| --- | --- | --- |
| Public web | `frontend/web/` | Vercel (or any Node host) |
| Dashboard | `frontend/dashboard/` (Angular) | static hosting, calls the API |
| API | `backend/` | any .NET 10 host (see §6) |
| Database + storage + auth | Supabase project | Supabase free tier |
| Schema DDL | `db/` (today `frontend/web/supabase/`) | applied by hand / CI |

## 2. What moved where

The first restructure took the admin screens out of the web app and added the
API. The second put the two front-end apps side by side under `frontend/`.

| Before | After | Why |
| --- | --- | --- |
| `frontend/` (Next.js + admin) | `frontend/web/` (public site only) | the web app stops carrying the dashboard |
| `frontend/app/[locale]/admin/**` | deleted, rebuilt in the Angular app | one dashboard, not two |
| `frontend/utils/supabase/admin-queries.ts` | deleted | admin reads move behind the API |
| `frontend/messages/*/admin.json` | deleted | only the retired dashboard used them |
| `frontend/supabase/*.sql` | still there, moving to `db/` is open | schema is shared by the web app and the API, not owned by the web app |
| `frontend/drizzle/` | still there, moving to `db/` is open | EF Core is the API's model; Drizzle stays useful for scripts |
| `backend/` (README only) | `backend/` (real solution) | the first restructure |
| `apps/dashboard/` (placeholder) | `frontend/dashboard/` | both apps under one folder, as he asked |

`frontend/web` is the Next.js app, unchanged apart from the removals above and
the navigation entry that pointed at the old dashboard.

## 3. ORM: EF Core 9/10 + Npgsql

**Chosen: Entity Framework Core with the Npgsql provider.**

- First-class in ASP.NET Core: DI, configuration, logging and `dotnet ef` all
  come from the same stack, so there is no second toolchain to keep alive.
- It maps the *existing* schema without a rewrite: the entity classes here use
  explicit `[Table]` / `[Column]` attributes so EF reads the snake_case tables
  the Next.js app already created. `dotnet ef dbcontext scaffold` can regenerate
  them from the live database whenever the SQL changes.
- LINQ over `ILike`, `text[]`, `jsonb`, `date` and `timestamptz` works out of the
  box with Npgsql, which matters because `site_settings.value` is jsonb and
  `rooms.amenities` is `text[]`.
- Change tracking plus `ExecuteDelete`/`ExecuteUpdate` covers both the CRUD
  screens and the bulk deletes the dashboard does.

Where EF Core is the wrong tool: the reporting queries (bookings per day over a
range, request totals by type). Those will move to Dapper or raw SQL when the
volume justifies it - one file, not a second data layer.

**DDL ownership.** EF Core is *not* the migration owner. The schema stays in
`db/*.sql` and is applied to Supabase directly. EF migrations would fight the
SQL files and the RLS policies. If schema-as-code is wanted later, move the DDL
into EF migrations in one deliberate step, RLS included.

**Connection string.** Use the Supabase *session* pooler (port 5432) with
`Maximum Pool Size=20;No Reset On Close=true`. The transaction pooler (6543)
breaks the session state EF Core relies on.

**RLS.** EF Core connects as the database owner, and Postgres does not apply RLS
to the table owner. That is intentional: the API is the only writer, and it
authorises every request itself (see §4). Supabase RLS keeps protecting the
paths the browser still talks to directly. If we ever want defence in depth,
create a dedicated `app_user` role with RLS enforced and connect as that.

## 4. Auth and permissions

One identity provider, two consumers:

1. The Angular dashboard signs in with Supabase Auth (`supabase-js`), gets a JWT,
   and sends it as `Authorization: Bearer …` to the API.
2. The API validates the JWT with `Microsoft.AspNetCore.Authentication.JwtBearer`
   - HS256 against the project JWT secret for legacy projects, or the JWKS at
   `/auth/v1/.well-known/jwks.json` for projects on asymmetric keys.
3. The `Admin` policy then checks `profiles.role = 'admin'` for the token's
   `sub`. Supabase proves *who*, the profiles table decides *what* - the same
   rule the RLS policies use, so the two cannot drift.

Public write endpoints (contact, tour request, booking, airport pickup) stay
anonymous but are validated server-side and carry a honeypot field. Rate
limiting is the next thing to add there (`AddRateLimiter`, per IP, per route).

## 5. Frontend split

- **Web** keeps: locale routing, the marketing pages, the four public forms, SEO,
  images, `next-intl` dictionaries, theme.
- **Web loses**: everything under `/[locale]/admin`, the admin queries, the
  admin dictionary, and the header link to the dashboard.
- **Dashboard** (Angular) owns: overview, requests inbox, catalog, content,
  reviews, users, analytics, settings. `docs/dashboard-spec.md` is the rebuild
  spec, screen by screen, including the guards and the validation rules.

The web app can keep talking to Supabase directly for reads (catalogue, forms)
while the API grows. The order matters: move the *writes* first (they need
validation and rate limiting), then the reads when the API has them.

## 6. Hosting on free tiers

He does not want to pay, so this is the constraint that shapes the deployment.

| Piece | Free option | Caveat |
| --- | --- | --- |
| Web (Next.js) | Vercel Hobby | Vercel's ToS §4 limits Hobby to "personal or non-commercial use", and dahabhostel.com is a commercial business site. It runs today, but it is a compliance risk that grows with traffic; the alternative is a Node host or Cloudflare Pages. Worth deciding deliberately, not by default. |
| API (ASP.NET) | MonsterASP.NET free plan | .NET 9/10, 1 website, 5 GB, 256 MB RAM, PostgreSQL included, GitHub deploy, no credit card. Small but real; 256 MB is enough for this API. |
| API alternative | Render free web service (Docker) | free instance sleeps after inactivity, ~50 s cold start. Fine for a dashboard used in bursts. |
| API alternative | Azure App Service F1 | 60 CPU-minutes per day, then the site stops. Too tight for a dashboard. |
| Database, storage, auth | Supabase free tier | 500 MB database, 1 GB storage, project pauses after a week of inactivity. |

The `backend/Dockerfile` works on any container host; the same publish output
runs on MonsterASP.NET via GitHub deploy.

## 7. Order of work

1. **This PR** - retire the in-app dashboard from the web, add the ASP.NET
   solution (public + admin read/write endpoints), add the dashboard spec, add
   the backend CI job. Nothing merged into production behaviour except the
   dashboard disappearing from the web app.
2. Done: the Next.js app sits at `frontend/web/` and the dashboard placeholder at
   `frontend/dashboard/`, with the Vercel root directory and the CI paths updated.
   Still open here: move `frontend/web/supabase/` → `db/`.
3. Wire the Angular dashboard to `/api/v1/admin/*`, screen by screen, starting
   with the requests inbox (highest daily use).
4. Move the four public forms from direct Supabase inserts to the API, add rate
   limiting, then turn off `anon` INSERT in RLS.
5. Add the missing CRUD (room/tour editors, blog write, gallery upload, fee
   editing) to the API and the dashboard.
6. Audit trail: one `admin_audit_log` table written by the API on every mutation.

## 8. Open decisions

- ~~Does the dashboard live in this repo or stay in `Dashboard-EstateFlow-F`?~~
  Decided: it moves into this repo at `frontend/dashboard/`. The folder is created
  with a README describing the API base URL, the auth flow and the environment
  variables; his Angular project is copied into it, and the tree is tidied once
  it is in. `Dashboard-EstateFlow-F` can stay as the source he copies from.
- Who signs in first on the Angular side: reuse the existing Supabase users, or
  invite staff with the `staff` role and give that role read-only access? The
  API currently treats `staff` as non-admin, mirroring today's behaviour.
- Vercel Hobby vs a commercial-tier host for the public site.
