# 📂 Structure

Where a file goes, and how the pieces are allowed to import each other. For when
to split something, see [organization-and-splitting](organization-and-splitting.md).

## The repository

```text
DahabHostel-Eg-Full/
├── AGENTS.md                 # the index every agent reads first
├── frontend/
│   ├── web/                  # Next.js 15 site — the only pnpm project
│   └── dashboard/            # Angular app drop-in, README only today
├── backend/                  # ASP.NET Core solution: src/ (4), tests/ (4)
├── docs/                     # architecture, api, data-model, decisions, deployment, development, dashboard-spec
│   └── standards/            # this folder: how work is done
├── .github/                  # CI, Dependabot, issue and PR templates, CODEOWNERS
├── CONTRIBUTING.md
├── SECURITY.md
└── README.md
```

There is **no root `package.json`, no pnpm workspace at the root and no task
runner**. Every `pnpm` command runs in `frontend/web`, every `dotnet` command in
`backend`. Adding a root workspace is a decision that needs its own file in
`docs/decisions.md`.

## `frontend/web`

```text
frontend/web/
├── app/
│   ├── [locale]/             # every page, one folder per route
│   ├── _components/
│   │   ├── dahab/            # feature components used by the site
│   │   ├── shared/           # cross-cutting: JsonLd, CookieConsent, error screens
│   │   ├── providers/        # theme provider
│   │   └── ui/               # shadcn/Radix primitives — imported by nothing today
│   ├── _config/              # siteConfig, navigation constants
│   ├── _data/                # typed content: site, tours, rooms, fees, gallery, blog
│   ├── _hooks/               # client hooks
│   ├── _lib/                 # seo, localized-data, utils, constants, storage
│   ├── _types/
│   ├── api/contact-info/     # one static JSON route
│   ├── auth/callback/        # Supabase auth callback
│   ├── i18n.ts               # next-intl request config, loads seven namespaces
│   ├── routing.ts            # locale list and prefix policy — single source
│   ├── sitemap.ts, robots.ts
├── messages/<locale>/        # en, ar, fr, es × 7 namespaces
├── public/images/            # WebP assets served from the app origin
├── scripts/                  # node maintenance scripts (not pnpm scripts)
├── supabase/                 # schema.sql, complete-setup.sql, migration.sql, seed.sql
├── drizzle/                  # schema mirror + client for the scripts
├── utils/supabase/           # browser, server, middleware clients, types
├── middleware.ts             # locale routing + session refresh
└── next.config.js, tailwind.config.ts, tsconfig.json
```

### Import rules

- `@/*` maps to `frontend/web/*` (`tsconfig.json`). Use it; no `../../..`.
- `app/_*` folders are private by convention (the underscore keeps them out of
  routing). A page imports from them; they never import a page.
- `app/_components/dahab/*` may import `_lib`, `_data`, `_types` and `ui`.
  `app/_components/ui/*` may import `_lib/utils` only — a primitive that knows
  about a tour is no longer a primitive.
- `messages/*.json` is data, not code: nothing imports it except `app/i18n.ts`.
- `utils/supabase/*` is infrastructure. Pages and components call it; it never
  imports a component.

### Two folders that exist and are not used

- `app/_components/ui/` holds 46 shadcn components and no page imports any of
  them. `components.json` also points its aliases at `@/components` and
  `@/lib/utils`, which do not exist (the real paths are `app/_components` and
  `app/_lib/utils`), so `npx shadcn@latest add …` writes to the wrong place.
  Either adopt the folder and fix the aliases, or delete it.
- `app/_config/navigation.ts` and `app/_data/site.ts` both export `mainNav` and
  `footerNav`. The header builds its own menu from `messages/<locale>/nav.json`.
  Neither config is read. Keep one, delete the other.

## `backend`

```text
backend/
├── DahabHostel.sln
├── Dockerfile                # multi-stage, serves on 8080
├── .env.example
├── src/
│   ├── DahabHostel.Domain/           # entities + two rules, no package references
│   ├── DahabHostel.Application/      # one service per area, DTOs, Abstractions/, Common/
│   ├── DahabHostel.Infrastructure/   # DbContext, Persistence/Ef*Store, SystemClock
│   └── DahabHostel.Api/              # Program.cs, Endpoints/, Auth/, Http/
└── tests/
    ├── DahabHostel.TestSupport/      # in-memory stores, fixed clock
    ├── DahabHostel.Domain.Tests/     # 16 tests
    ├── DahabHostel.Application.Tests/# 23 tests
    └── DahabHostel.Api.Tests/        # 8 tests, WebApplicationFactory
```

One file per class, one namespace per folder, folder name equals the feature
(`Catalog`, `Requests`, `Reviews`, `Profiles`, `Settings`, `Dashboard`). A new
area is a new folder in `Application/` plus, if it needs persistence, one
interface in `Abstractions/` and one `Ef*Store` in `Infrastructure/Persistence/`.

## `frontend/dashboard`

Empty except for `README.md`. When the Angular project is copied in, its
`package.json`, `src/` and `angular.json` sit at `frontend/dashboard/` level —
not nested one folder deeper — and the README is deleted. Until then, do not
create placeholder source files there; an empty shell that builds nothing is
worse than a documented empty folder.

## Naming at a glance

| Kind | Convention | Example |
| --- | --- | --- |
| React component file | kebab-case, one component per file | `request-form.tsx` |
| React component | PascalCase export | `RequestForm` |
| Hook | `use-` prefix, camelCase export | `use-local-storage.ts` → `useLocalStorage` |
| Content module | domain noun | `tours-a.ts`, `rooms.ts`, `fees.ts` |
| Translation namespace | lowercase, one word | `nav.json`, `pages.json` |
| Route folder | kebab-case, matches the public URL | `airport-pickup-service/` |
| C# class | one per file, file name equals class | `RequestSubmissionService.cs` |
| C# store interface | `I<Thing>Store` | `IRequestStore` |
| C# implementation | `Ef<Thing>Store` | `EfRequestStore` |
| SQL file | what it does | `complete-setup.sql`, `seed.sql` |

Files that are not kebab-case today: the C# side is fine, the TypeScript side is
fine, but `app/_data/tours-a.ts` through `tours-d.ts` plus `tours-more.ts` are
split by volume rather than by subject. See
[organization-and-splitting](organization-and-splitting.md#content-modules).
