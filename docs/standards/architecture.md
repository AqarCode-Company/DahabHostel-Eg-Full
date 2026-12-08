# 🏗️ Architecture and boundaries

What the system is made of, what may depend on what, and where a new piece
belongs. Read this before adding a page, an endpoint or a data source.

Companion files: [structure](structure.md) for where files live,
[design-patterns](design-patterns.md) for how the pieces talk, and the older
`docs/architecture.md` for the request-flow diagrams.

## The three deployables

```mermaid
flowchart LR
    visitor["Visitor"] --> web["Next.js site<br/>frontend/web<br/>Vercel"]
    staff["Staff"] --> dash["Angular dashboard<br/>frontend/dashboard<br/>static host"]
    web -->|"anon INSERT for the four forms"| db[("Supabase Postgres<br/>15 tables, RLS")]
    web -->|"public/images"| media[("Static files<br/>app origin")]
    dash -->|"Bearer JWT"| api["ASP.NET Core API<br/>backend"]
    api -->|"EF Core / Npgsql"| db
```

Three things deploy on their own schedule. The database is the only shared
state. Nothing in this list calls another deployable except through the two
edges drawn above.

## What each piece owns

| Piece | Owns | Does not own |
| --- | --- | --- |
| `frontend/web` | every public page, the four locales, the four public forms, static content modules, images in `public/images/` | admin screens (they moved to Angular), the API's validation rules |
| `backend` | the admin surface (`/api/v1/admin/*`), the public read surface (`/api/v1/*`), the validation rules for the four forms, the admin authorisation policy | the public site's rendering, the database DDL |
| `frontend/dashboard` | the admin UI | any rule the API already enforces; hiding a screen in the client is convenience, not security |
| `frontend/web/supabase/*.sql` | the schema, the RLS policies, the seed | migrations run by EF Core |

## The backend layers

`Api → Infrastructure → Application → Domain`, and no arrow points the other way.

```mermaid
flowchart TB
    api["DahabHostel.Api<br/>endpoints, auth policy, CORS, ResultMapping"]
    infra["DahabHostel.Infrastructure<br/>EF Core, DbContext, Ef*Store, SystemClock"]
    app["DahabHostel.Application<br/>services, DTOs, store interfaces, Result/AppError"]
    dom["DahabHostel.Domain<br/>entities, ProfileRolePolicy, BookingPeriod"]
    api --> infra
    infra --> app
    app --> dom
```

The project files enforce most of it: `DahabHostel.Domain.csproj` has no package
references at all, `DahabHostel.Application.csproj` references only Domain, and
`Microsoft.EntityFrameworkCore` appears only in Infrastructure. A `using
Microsoft.EntityFrameworkCore` inside `DahabHostel.Application` compiles only
because Infrastructure is in the same build graph — the project file will not
stop you, so the rule is a review rule.

Where a new endpoint belongs, in order:

1. A use case in `backend/src/DahabHostel.Application/<Area>/` — one class per
   screen group, `sealed`, constructor-injected store interfaces.
2. If it needs a query or a write that does not exist, a method on the matching
   interface in `Application/Abstractions/`, implemented in
   `Infrastructure/Persistence/Ef*Store.cs`.
3. The route in `backend/src/DahabHostel.Api/Endpoints/PublicEndpoints.cs` or
   `AdminEndpoints.cs`. The public group is `api.MapGroup("/api/v1")`, the admin
   group is `/api/v1/admin` with `.RequireAuthorization("Admin")`.
4. Failure goes through `Application/Common/AppError` and is turned into a status
   code by `Api/Http/ResultMapping.cs`, which is the only place that knows the
   mapping. Do not return `Results.BadRequest` from an endpoint that already has
   a `Result`.
5. A test in `tests/DahabHostel.Api.Tests` for the status code and one in
   `tests/DahabHostel.Application.Tests` for the rule.

Endpoints are thin on purpose: `AdminEndpoints.cs` has no business logic, only
route, call, map. Keep it that way.

## The web app's boundaries

| Concern | Where | Rule |
| --- | --- | --- |
| Routing | `app/[locale]/<route>/page.tsx` | every page lives under a locale; there is no unlocalised page |
| Locale detection | `middleware.ts` + `app/routing.ts` | `routing.ts` is the single source for the locale list; `en` is default, prefix is always present |
| Content | `app/_data/*.ts` | typed modules, the runtime source of tours, rooms, fees, gallery, blog |
| Four-language copy for that content | `app/_lib/localized-data.ts` | per-slug translations for `en/ar/fr/es` held in code |
| UI copy | `messages/<locale>/<namespace>.json` | seven namespaces: `nav`, `footer`, `legal`, `common`, `pages`, `auth`, `confirmation` |
| Supabase access | `utils/supabase/` | browser client for the forms, server client for auth, `queries.ts` unused today |
| Images | `public/images/` | served by the app origin, never by Supabase at runtime |

**Where the repo breaks this:** `utils/supabase/queries.ts` is a complete
server-side data layer (`getTours`, `getTourBySlug`, `getRooms`, …) that nothing
imports. The pages read `app/_data` instead. `docs/architecture.md` and
`docs/decisions.md` still describe the site as reading the catalogue from the
database. Both are wrong today; the file that says so is this one.

## Where a new page belongs

`frontend/web/app/[locale]/<route>/page.tsx`, plus:

- `generateMetadata` in the same file, through `generateSEO` from
  `app/_lib/seo.ts` with an explicit `canonical` (see [seo](seo.md)).
- `<Header />` and `<Footer />` — the root layout does not render them.
- Any new string in `messages/en/<namespace>.json` first, then `ar`, `fr`, `es`.
- A route that should be indexed added to `app/sitemap.ts`.

## Where a new data source belongs

Today the public site has three, and adding a fourth is a decision, not a chore:

1. A typed module in `app/_data/` when the content changes with a deploy. This is
   what tours, rooms, fees, gallery and blog do.
2. A Supabase write from a client component when a visitor submits something.
   This is what the four forms do, under RLS with an anon key.
3. The API when the caller is the dashboard, or when validation has to live on a
   server. This is what `/api/v1/admin/*` does.

Reads from the database in a server component are possible — the client exists —
but they are not the pattern in use, and `docs/decisions.md` §8 explains why the
migration is ordered writes first, reads second.

## What the API may assume about the database

- The DDL is owned by `frontend/web/supabase/*.sql`, applied by hand. EF Core is
  the query layer, not the migration owner. `dotnet ef migrations` is not used.
- Entities map snake_case tables explicitly with `[Table]` and `[Column]`
  attributes; the model has to run against the database the Next.js app created.
- `profiles.role` is the authorisation column for both the API policy and the RLS
  policies. Changing one without the other is a security bug.

## Deviations worth fixing, in order

1. `docs/architecture.md`, `docs/decisions.md` §8 and `frontend/web/README.md`
   describe reads from the database and a `app/actions/` folder that do not
   exist.
2. `DahabHostelDbContext.cs` says the DDL lives in `../db`; it lives in
   `frontend/web/supabase/`.
3. The site and the API both accept the four forms, with two different validation
   implementations (RLS plus client-side `required` on one side, `RequestValidation`
   on the other). One of them will drift.
