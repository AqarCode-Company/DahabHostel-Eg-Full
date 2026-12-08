# 🏗️ Architecture

How the system is put together. For the reasoning behind it, see
[decisions.md](decisions.md); for the tables, see [data-model.md](data-model.md).

## The three pieces

```mermaid
flowchart TB
    subgraph public["Public site"]
        web["Next.js 15 · frontend/web<br/>4 locales, tours, rooms, forms"]
    end
    subgraph admin["Admin"]
        dash["Angular dashboard · frontend/dashboard"]
    end
    subgraph api["API"]
        host["ASP.NET Core 10 · backend<br/>/api/v1 and /api/v1/admin"]
    end
    db[("Supabase Postgres<br/>15 tables, RLS")]
    media[("Supabase Storage<br/>media bucket")]

    web -->|"anon INSERT for forms"| db
    web --> media
    dash -->|"Bearer JWT"| host
    host -->|"EF Core / Npgsql"| db
```

- **Web** renders every public page. It reads typed content modules and the
  database, and writes the four forms straight to Supabase under RLS.
- **API** serves the same catalogue for the dashboard and owns the admin
  surface. It is the only writer that needs authorisation rules beyond RLS.
- **Dashboard** is a separate Angular app that talks to the API only.

## Request flow

```mermaid
sequenceDiagram
    autonumber
    participant V as Visitor
    participant W as Next.js site
    participant S as Supabase
    V->>W: GET /ar/tours
    W->>W: middleware: locale + session cookie
    W->>S: read catalogue and content
    S-->>W: rows under RLS
    W-->>V: server-rendered page
    V->>W: submit booking form
    W->>S: INSERT booking_requests (anon)
    S-->>V: 201 created
```

```mermaid
sequenceDiagram
    autonumber
    participant D as Angular dashboard
    participant A as ASP.NET API
    participant P as Postgres
    D->>A: POST /api/v1/... with Bearer token
    A->>A: JwtBearer validates the token
    A->>A: Admin policy: profiles.role = admin
    A->>P: EF Core query or write
    P-->>A: rows
    A-->>D: JSON
```

## The web app

| Concern | Where | Notes |
| --- | --- | --- |
| Routing | `frontend/web/app/[locale]/` | one folder per page, `en · ar · fr · es`, always prefixed |
| Locale detection | `frontend/web/middleware.ts` | `next-intl`, `NEXT_LOCALE` cookie, `307` from `/` |
| UI | `app/_components/` | `dahab/` for feature components, `ui/` for Radix primitives |
| Content | `app/_data/` | typed modules: tours, rooms, fees, gallery, site settings |
| Copy | `messages/<locale>/*.json` | namespaces `nav`, `footer`, `legal`, `common`, `auth`, `confirmation`, `pages` |
| Data access | `utils/supabase/` | browser client, server client, cookie middleware, typed queries |
| Images | `public/images/` | WebP produced by `scripts/optimize-images.mjs` |
| API routes | `app/api/contact-info/` | one static JSON handler |

Arabic is RTL; direction is set per locale on `<html>`. Styling is Tailwind with
the tokens in `tailwind.config.ts`, dark mode via `next-themes`.

## The API

`Api → Infrastructure → Application → Domain`, and nothing points outward.

```text
backend/
├── src/
│   ├── DahabHostel.Domain/          entities + rules, no package references
│   ├── DahabHostel.Application/     use cases, DTOs, store interfaces
│   ├── DahabHostel.Infrastructure/  EF Core + Npgsql, store implementations
│   └── DahabHostel.Api/             endpoints, auth policy, CORS
└── tests/                           4 projects, 47 tests, no database needed
```

- **Domain** holds the entities that map the existing tables plus the two rules
  worth naming: `ProfileRolePolicy` (who may change a role) and `BookingPeriod`
  (check-out after check-in).
- **Application** holds one service per screen group (catalog, dashboard,
  requests, reviews, profiles, settings), the DTOs, and the store interfaces it
  needs. It references no EF Core or ASP.NET type.
- **Infrastructure** implements those interfaces with EF Core and owns the
  `DbContext`.
- **Api** maps routes to use cases. `Http/ResultMapping` is the single place an
  application error becomes a status code.

Route surface: [api.md](api.md). Layer reasoning: [decisions.md](decisions.md).

## Security model

- **Identity**: Supabase Auth. The dashboard signs in and sends the access
  token as a bearer token; the API validates it (HS256 secret, or the project
  JWKS for newer projects).
- **Authorisation**: the API's `Admin` policy loads the caller's `profiles` row
  and requires `role = 'admin'`, the same rule the RLS policies use, so the two
  cannot drift. `staff` is treated as non-admin today.
- **RLS**: the anon role may `INSERT` the four request tables and read the
  published catalogue. It has no update or delete grants. Service-role keys
  never reach the browser.
- **Headers**: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy` on every response, set in `frontend/web/next.config.js`.
- **Supply chain**: pnpm `minimumReleaseAge: 1440` and an explicit `allowBuilds`
  list in `frontend/web/pnpm-workspace.yaml`.

## Extension points

| Need | Where |
| --- | --- |
| New page | `frontend/web/app/[locale]/<route>/page.tsx` plus `generateMetadata` |
| New tour or room | the typed modules in `frontend/web/app/_data/` and the matching table |
| New string | `messages/en/<ns>.json` first, then `ar`, `fr`, `es`; `pnpm i18n:check` |
| New API route | a use case in `DahabHostel.Application`, a store method, then the endpoint |
| New admin screen | `docs/dashboard-spec.md` first, then the Angular app |
