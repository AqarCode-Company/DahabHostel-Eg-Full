# Backend - ASP.NET Core API

The API behind the public site and the Angular dashboard. This folder used to
be a design note; it now contains a working solution that builds and starts.

```text
backend/
├── DahabHostel.sln
├── Dockerfile                      # multi-stage build, runs on any container host
├── .env.example                    # the three settings it needs
├── src/
│   ├── DahabHostel.Domain/         # entities + rules, no framework references
│   │   ├── Entities/{Catalog,Content,Requests}.cs
│   │   ├── Profiles/ProfileRolePolicy.cs
│   │   └── Requests/BookingPeriod.cs
│   ├── DahabHostel.Application/    # use cases, DTOs, store interfaces
│   │   ├── Abstractions/           # ICatalogStore, IRequestStore, IProfileStore,
│   │   │                           # IReviewStore, ISettingsStore, IClock
│   │   ├── Catalog/                # public reads + admin catalog
│   │   ├── Dashboard/              # overview + analytics
│   │   ├── Profiles/               # role changes
│   │   ├── Requests/               # the four forms + the admin inbox
│   │   ├── Reviews/                # moderation
│   │   ├── Settings/               # jsonb settings
│   │   └── Common/                 # Result, AppError, PagedResult
│   ├── DahabHostel.Infrastructure/ # EF Core + Npgsql, the store implementations
│   │   ├── DahabHostelDbContext.cs
│   │   └── Persistence/            # Ef*Store, SystemClock
│   └── DahabHostel.Api/            # the HTTP host: endpoints, auth, CORS
│       ├── Program.cs
│       ├── Auth/AdminAuthorization.cs
│       ├── Http/ResultMapping.cs   # AppError -> status code
│       └── Endpoints/{Public,Admin}Endpoints.cs
└── tests/
    ├── DahabHostel.TestSupport/    # in-memory stores, fixed clock
    ├── DahabHostel.Domain.Tests/   # role rules, booking period
    ├── DahabHostel.Application.Tests/ # use cases against the fakes
    └── DahabHostel.Api.Tests/      # WebApplicationFactory over the real pipeline
```

### How the layers depend on each other

`Api -> Infrastructure -> Application -> Domain`. Nothing points outward: Domain
has no package references, Application has no EF Core or ASP.NET types, and the
API never touches `DbContext` directly. The store interfaces live in Application
and are implemented in Infrastructure, which is what lets the tests run without a
database.

## Stack

| Concern | Choice |
| --- | --- |
| Runtime | .NET 10 (LTS) |
| Framework | ASP.NET Core minimal APIs |
| ORM | EF Core + Npgsql (`Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.4) |
| Auth | Supabase Auth JWT validated with `Microsoft.AspNetCore.Authentication.JwtBearer` |
| Database | the existing Supabase Postgres project - no schema rewrite |
| Docs | OpenAPI at `/openapi/v1.json` in Development |

## Why EF Core

It is the ASP.NET default for a reason: DI, configuration, LINQ, change tracking
and tooling all come from one stack. The entities here map the *existing*
snake_case tables with explicit `[Table]`/`[Column]` attributes, so the API runs
against the database the Next.js app already created, and
`dotnet ef dbcontext scaffold` can regenerate the model from the live database
whenever the SQL changes.

The schema itself stays in `../frontend/web/supabase/*.sql` (moving to `../db/` in
the follow-up rename). EF Core is the query layer, not the migration owner: EF
migrations would fight the SQL files and the RLS policies.

Reporting queries (bookings per day, totals by type) are the one place a
micro-ORM earns its keep; when volume justifies it they move to Dapper, one file
at a time.

## Endpoints

Public (`/api/v1`):

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/tours`, `/tours/{slug}` | catalogue, with itinerary and gallery |
| GET | `/rooms`, `/gallery`, `/fees`, `/reviews` | catalogue reads |
| POST | `/contact` | contact message |
| POST | `/tour-requests` | tour enquiry |
| POST | `/bookings` | room booking request |
| POST | `/airport-pickups` | airport transfer request |

Admin (`/api/v1/admin`, requires a Supabase JWT whose profile role is `admin`):

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/overview` | counts, recent activity, 30-day bookings series, totals by type |
| GET | `/analytics?days=7\|30\|90` | same numbers over a window |
| GET/DELETE | `/requests/{kind}` | paged request tables (`bookings`, `tour-requests`, `pickups`, `contacts`) |
| GET | `/reviews` + `POST /reviews/{id}/approve\|unapprove` + `DELETE` | moderation |
| GET/PATCH | `/rooms`, `/rooms/{id}/active` | room list, activate/deactivate |
| GET/PATCH | `/tours`, `/tours/{id}/active` | tour list, activate/deactivate |
| GET | `/blog-posts`, `/gallery`, `/fees` | content lists |
| GET/PUT | `/settings`, `/settings/{key}` | `site_settings` jsonb key/value |
| GET/PUT | `/profiles`, `/profiles/{id}/role` | users and roles, with the last-admin guard |

`GET /health` is anonymous and returns `{"status":"ok"}`.

## Configuration

Three settings, all from environment variables in production:

```env
ConnectionStrings__Postgres=postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
Supabase__Url=https://<ref>.supabase.co
Supabase__JwtSecret=            # only for legacy HS256 projects; empty uses the JWKS
Cors__AllowedOrigins__0=http://localhost:4200
```

Use the **session pooler** (port 5432). The transaction pooler (6543) drops the
session state EF Core needs. Add `Maximum Pool Size=20;No Reset On Close=true`
if the pooler complains.

## Run it

```bash
cd backend
dotnet restore
dotnet build
dotnet run --project src/DahabHostel.Api      # http://localhost:5084, OpenAPI in Development
```

Docker:

```bash
docker build -t dahabhostel-api backend
docker run -p 8080:8080 -e ConnectionStrings__Postgres=... -e Supabase__Url=... dahabhostel-api
```

## Auth model

1. The Angular dashboard signs in with Supabase Auth and gets an access token.
2. It sends `Authorization: Bearer <token>` to the API.
3. `JwtBearer` validates the token (HS256 secret, or the JWKS when the project
   uses asymmetric signing keys).
4. The `Admin` policy loads the caller's `profiles` row and requires
   `role = 'admin'` - the same rule the RLS policies use, so API and database
   cannot drift apart.

`staff` is currently treated as non-admin, matching the dashboard that is being
retired. Giving staff read-only access is a deliberate later step.

## Tests

```bash
dotnet test DahabHostel.sln
```

- `DahabHostel.Domain.Tests` covers the role rules and the booking period rule.
- `DahabHostel.Application.Tests` covers the use cases against in-memory stores:
  validation, the honeypot, paging, role changes, settings.
- `DahabHostel.Api.Tests` hosts the real pipeline with `WebApplicationFactory`
  and swaps the stores for fakes, so it needs no Postgres: routing, the 401 on
  admin routes, the public reads and the four form posts.

The API tests replace the persistence layer, so they prove the HTTP contract and
the auth wiring, not the SQL. A Postgres-backed suite against a throwaway schema
is the next step once the API owns the writes.

## Still to do

- Room and tour create/update, blog write, gallery upload, fee editing.
- Rate limiting on the four public POST routes (honeypot is in place).
- An `admin_audit_log` table written on every mutation.
- A Postgres-backed integration suite against a throwaway schema.
- Migrate the public forms from direct Supabase inserts to these endpoints, then
  turn off `anon` INSERT in RLS.

## Verified

`dotnet build` is clean (0 warnings, 0 errors) on .NET SDK 10.0.404,
`dotnet test` is green (47 tests: 16 domain, 23 application, 8 api), the app
starts, `/health` returns 200, `/openapi/v1.json` returns 200, and
`/api/v1/admin/overview` returns 401 without a token.
