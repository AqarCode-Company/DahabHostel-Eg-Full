# 🛠️ Development

Setup, environment, commands and conventions for both applications. Everything
here is verified against the repository as it stands; if a command stops
working, fix this file in the same pull request.

## Prerequisites

| Tool | Version | Needed for |
| --- | --- | --- |
| Node.js | 22 (`.nvmrc`) | the site |
| pnpm | 12.14.0 (`package.json#packageManager`) | the site; do not use npm or yarn, the lockfile is pnpm's |
| .NET SDK | 10.0.x | the API |
| Git | any | |

No Docker is required for local work. The database is the hosted Supabase
project; there is no local Postgres in this repo.

## Set up the site

```bash
cd frontend/web
pnpm install
cp .env.example .env.local      # then fill in the two Supabase values
pnpm dev                        # http://localhost:3000 → redirects to /en
```

The site runs without the database too. Pages render from the typed content in
`app/_data/`, so with no `NEXT_PUBLIC_SUPABASE_*` values every page still
renders with static data instead of returning 500. Two things then stop working,
and both say so plainly rather than failing quietly:

- the middleware skips its Supabase session refresh (`utils/supabase/middleware.ts`),
  so nobody is signed in
- the forms and the sign-in pages throw `Supabase is not configured: ... is not
  set` (`utils/supabase/env.ts`), which is what the toast shows

That is the state of a Vercel preview deploy unless the two variables are set
for the Preview environment.

## Set up the API

```bash
cd backend
cp .env.example .env            # connection string, Supabase URL, CORS
dotnet run --project src/DahabHostel.Api    # http://localhost:5084
curl -s localhost:5084/health
```

In development the API reads `appsettings.Development.json` and the environment.
`dotnet user-secrets` works too, with `ConnectionStrings:Postgres` as the key.

## Environment variables

One table, both applications. The `.env.example` files carry the same list and
are the copy-paste source.

### Site — `frontend/web/.env.local`

| Variable | Required | What it is |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | for forms and sign-in | project URL, `https://<ref>.supabase.co`; without it the pages still render, see above |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | for forms and sign-in | the publishable (anon) key; safe in the browser because RLS guards every table |
| `NEXT_PUBLIC_BASE_URL` | no | canonical origin for `sitemap.xml` and Open Graph; defaults to `https://dahabhostel.com` |
| `DATABASE_URL` | no | Postgres connection string, used only by the `scripts/` maintenance jobs and Drizzle; the site never reads it at runtime |

Use the **session pooler** (port `5432`) for `DATABASE_URL`. The transaction
pooler (`6543`) does not support the session features the scripts and EF Core
need.

### API — `backend/.env` or environment

| Variable | Required | What it is |
| --- | --- | --- |
| `ConnectionStrings__Postgres` | yes | session-pooler connection string; add `;Maximum Pool Size=20;No Reset On Close=true` for pgbouncer |
| `Supabase__Url` | yes | project URL, used for the JWKS endpoint on newer projects |
| `Supabase__JwtSecret` | legacy only | project JWT secret; leave empty on projects with asymmetric signing keys |
| `Cors__AllowedOrigins__0` | yes | the dashboard origin, `http://localhost:4200` locally |
| `ASPNETCORE_URLS` | no | bind address; the launch profile uses `5084` |

Never commit either file. `.env.local` and `.env` are ignored; the examples are
not.

## Commands

### Site (`frontend/web`)

| Command | Does |
| --- | --- |
| `pnpm dev` | dev server on `3000` |
| `pnpm build` | production build; run it before pushing |
| `pnpm start` | serve the built app |
| `pnpm typecheck` | `tsc --noEmit`, zero errors expected |
| `pnpm lint` | ESLint via `next lint` |
| `pnpm i18n:check` | fails if any locale is missing a key present in `en` |
| `pnpm db:generate` / `db:push` / `db:migrate` / `db:studio` | Drizzle Kit against `DATABASE_URL` |
| `pnpm images:optimize` | WebP conversion for `public/images/` |

### API (`backend`)

| Command | Does |
| --- | --- |
| `dotnet build DahabHostel.sln` | must stay at zero warnings |
| `dotnet test DahabHostel.sln` | 47 tests: 16 domain, 23 application, 8 api |
| `dotnet run --project src/DahabHostel.Api` | start the API |
| `dotnet ef dbcontext scaffold` | regenerate entities from the live database if a table changes |

The tests need no database: `DahabHostel.TestSupport` supplies in-memory stores.

### Maintenance scripts (`frontend/web/scripts`)

Run with `node`, not through pnpm, because they read `DATABASE_URL` directly.

| Script | Does |
| --- | --- |
| `supabase/scripts/apply-full-migration.mjs` | applies a `.sql` file to the project |
| `supabase/scripts/test-db-connection.mjs` | prints whether the connection string works |
| `supabase/scripts/assign-admin.mjs` | sets `profiles.role = 'admin'` for one user |
| `supabase/scripts/fix-rls.mjs` | re-applies the RLS policies |
| `check-dups.mjs`, `check-data-dups.mjs` | report duplicate catalogue rows |
| `check-locales.mjs` | the same check as `pnpm i18n:check` |
| `upload-images-to-supabase.mjs` | pushes local images to the `media` bucket |
| `optimize-images.mjs` | resizes and converts to WebP |

## Conventions

**Files and code**

- Server components by default; `'use client'` only where state or an event
  handler needs it.
- Imports use the `@/` alias, never `../../..`.
- Files `kebab-case`, components `PascalCase`, one component per file.
- No `any`. Types come from `app/_data/` modules or `utils/supabase/`.
- Server actions live in `app/actions/` and are the only place that writes.

**Styling**

- Tailwind utilities with the tokens in `tailwind.config.ts`; no new hex values
  in components.
- `cn()` from `lib/utils` for conditional classes.
- Radix primitives in `app/_components/ui/` stay unstyled wrappers.

**Text and translation**

- Every user-visible string goes through `next-intl`, never inline.
- Namespaces: `nav`, `footer`, `legal`, `common`, `auth`, `confirmation`,
  `pages` — one file per namespace per locale in `messages/<locale>/`.
- Write the English string first, then `ar`, `fr`, `es`; `pnpm i18n:check` must
  pass.
- Arabic is RTL. Test any layout change in `ar` before opening a pull request.

**Images**

- WebP, in `public/images/`, named `kebab-case`.
- Always `next/image` with explicit `width`/`height` or `fill`.
- Descriptive `alt` from the translation file, never the file name.

## Tests and gates

Before a pull request, in this order:

```bash
cd frontend/web && pnpm typecheck && pnpm i18n:check && pnpm build
cd backend && dotnet build DahabHostel.sln && dotnet test DahabHostel.sln
```

CI runs the same set on every push and pull request (`.github/workflows/ci.yml`).
A backend change also rebuilds the site, because the Vercel project has no
Ignored Build Step; that is wasted minutes, not a failure.

## Troubleshooting

| Symptom | Cause |
| --- | --- |
| `pnpm install` rewrites the lockfile | wrong pnpm version; check `packageManager` |
| Pages render with static content only | `.env.local` missing or the Supabase URL is wrong; this is normal for a preview deploy without the two variables |
| A form or the sign-in page reports `Supabase is not configured` | the two `NEXT_PUBLIC_SUPABASE_*` values are missing, which is the same cause |
| `42P01 relation does not exist` from a script | the SQL was never applied to that project |
| API returns `401` with a fresh token | `Supabase__JwtSecret` set on a project that signs with JWKS, or the reverse |
| API returns `403` | the token is valid but `profiles.role` is not `admin` |
| Drizzle Kit hangs | `DATABASE_URL` points at the transaction pooler; use `5432` |
