# ⚙️ Backend — ASP.NET Core API

The API behind the public site and the Angular dashboard. It reads and writes
the same Supabase Postgres the Next.js app uses.

```text
backend/
├── DahabHostel.sln
├── Dockerfile                       # multi-stage, runs on any container host
├── .env.example                     # the settings it needs
├── src/
│   ├── DahabHostel.Domain/          # entities + rules, no package references
│   │   ├── Entities/{Catalog,Content,Requests}.cs
│   │   ├── Profiles/ProfileRolePolicy.cs
│   │   └── Requests/BookingPeriod.cs
│   ├── DahabHostel.Application/     # use cases, DTOs, store interfaces
│   │   ├── Abstractions/            # ICatalogStore, IRequestStore, IProfileStore,
│   │   │                            # IReviewStore, ISettingsStore, IClock
│   │   ├── Catalog/  Dashboard/  Profiles/  Requests/  Reviews/  Settings/
│   │   └── Common/                  # Result, AppError, PagedResult
│   ├── DahabHostel.Infrastructure/  # EF Core + Npgsql, the store implementations
│   │   ├── DahabHostelDbContext.cs
│   │   └── Persistence/             # Ef*Store, SystemClock
│   └── DahabHostel.Api/             # the HTTP host
│       ├── Program.cs
│       ├── Auth/AdminAuthorization.cs
│       ├── Http/ResultMapping.cs    # AppError -> status code
│       └── Endpoints/{Public,Admin}Endpoints.cs
└── tests/
    ├── DahabHostel.TestSupport/         # in-memory stores, fixed clock
    ├── DahabHostel.Domain.Tests/        # role rules, booking period
    ├── DahabHostel.Application.Tests/   # use cases against the fakes
    └── DahabHostel.Api.Tests/           # WebApplicationFactory over the pipeline
```

## Layers

`Api → Infrastructure → Application → Domain`, and nothing points outward.

- **Domain** has no package references and holds the two rules worth naming:
  `ProfileRolePolicy` (who may change a role, and never the last admin) and
  `BookingPeriod` (check-out after check-in).
- **Application** holds a service per screen group, the DTOs and the store
  interfaces. No EF Core or ASP.NET type crosses into it, which is what lets the
  tests run without a database.
- **Infrastructure** implements the stores with EF Core and owns the `DbContext`.
- **Api** maps routes to use cases; `Http/ResultMapping` is the single place an
  application error becomes a status code.

The reasoning behind these choices is in
[../docs/decisions.md](../docs/decisions.md).

## Stack

| Concern | Choice |
| --- | --- |
| Runtime | .NET 10 |
| Framework | ASP.NET Core minimal APIs |
| ORM | EF Core + Npgsql (`Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.4) |
| Auth | Supabase Auth JWT, `Microsoft.AspNetCore.Authentication.JwtBearer` |
| Database | the existing Supabase Postgres project; no schema rewrite |
| Docs | OpenAPI 3.1 at `/openapi/v1.json` in Development |

## Run it

```bash
cd backend
cp .env.example .env
dotnet run --project src/DahabHostel.Api    # http://localhost:5084
curl -s localhost:5084/health
```

Configuration, environment variables and the full command list:
[../docs/development.md](../docs/development.md#environment-variables).

## Routes

[../docs/api.md](../docs/api.md) owns the route table, the auth rules and the
error conventions. In short: public reads and form posts under `/api/v1`, the
admin surface under `/api/v1/admin` behind the `Admin` policy.

## Tests

```bash
dotnet test DahabHostel.sln
```

47 tests: 16 domain, 23 application, 8 api. No database needed.

## Known gaps

- Reporting queries (bookings per day, totals by type) are LINQ today; Dapper
  earns its place there if volume grows.
- `staff` exists as a role but grants nothing; see
  [../docs/decisions.md](../docs/decisions.md).
- No rate limiting on the four public `POST` routes yet.
- No integration test against a real Postgres instance; the stores are faked.
