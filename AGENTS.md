# AGENTS.md — read this before you touch anything

Written for whoever works here next, human or agent. Every command below was run
against this repository on 2026-12-08 and the output is what the file says. If
something here stops being true, fix it in the same pull request that broke it.

## What this repository is

One repository, three deployables, one database.

| Piece | Path | Runs on |
| --- | --- | --- |
| Public site, Next.js 15, four locales | `frontend/web/` | Vercel, project `dahab-hostel`, **Root Directory `frontend/web`** |
| API, ASP.NET Core 10 over the same Postgres | `backend/` | any .NET 10 host (MonsterASP.NET, Render, Docker) |
| Angular admin dashboard | `frontend/dashboard/` | static host, calls the API with a Supabase JWT |

## Two sources of truth, and they are not the same one

- **Code**: this repository. Nothing else is.
- **Data**: the live `dahabhostel.com`. It is a **separate Vite SPA on PocketBase**,
  not this Next.js app, so the rows, the prices and the tour copy that visitors
  see today come from PocketBase, not from the Supabase tables in
  `frontend/web/supabase/`. When a question is about live content, read the live
  site. When it is about how the code works, read the repository.

The Next.js app renders the tours, rooms and prices from typed modules in
`frontend/web/app/_data/` (plus `app/_lib/localized-data.ts` for the four
languages). It does not read those tables at request time. See
[architecture](docs/standards/architecture.md).

## Commands that actually work

The working directory matters more than the command. There is no root
`package.json` and no workspace at the repository root.

```bash
# Site — always from frontend/web
cd frontend/web
pnpm install --frozen-lockfile     # Node 22 (.nvmrc), pnpm 12.14.0 (packageManager)
pnpm typecheck                     # tsc --noEmit, clean today
pnpm build                         # next build, ~25 s, clean today
pnpm lint                          # runs, prints a "next lint is deprecated" notice, 2 warnings
pnpm dev                           # http://localhost:3000, redirects to /en
pnpm i18n:check                    # FAILS on main today, see the trap list below
```

```bash
# API — always from backend
cd backend
dotnet build DahabHostel.sln       # 0 warnings, 0 errors
dotnet test DahabHostel.sln        # 47 tests: 16 domain, 23 application, 8 api, no database needed
dotnet run --project src/DahabHostel.Api   # http://localhost:5084, GET /health
```

CI (`.github/workflows/ci.yml`) runs `pnpm install --frozen-lockfile`,
`pnpm typecheck`, `pnpm build` in `frontend/web`, `dotnet restore`, `build
-c Release`, `test --no-build -c Release` in `backend`, and `npm ci`, `npm run
build` in `frontend/dashboard`. It does **not** run `pnpm lint` or any frontend
test.

The dashboard job exists because that app deploys straight from `main` on
Vercel: a type error in it is a failed deploy, and before this job nothing else
noticed. It caught the December 2026 break where `frontend/dashboard` stopped
compiling on `main` while CI stayed green.

## The traps, in the order they will bite you

1. **The site 500s without Supabase environment variables.** `middleware.ts`
   builds a Supabase client on every request, so a missing
   `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` turns
   every route into a 500 with "Your project's URL and Key are required". The
   build still passes without them, which is why this looks like a deploy
   problem. Copy `.env.example` to `.env.local` first.
2. **Vercel Root Directory must stay `frontend/web`.** It moved there when the
   apps were split out of a single `frontend/` app. A fresh project, a fork or a
   re-import that guesses `frontend` or the repository root fails at install.
3. **`pnpm i18n:check` is red on `main`.** `scripts/check-locales.mjs` expects
   eight namespaces including `admin`, and no `messages/*/admin.json` exists
   (the admin screens moved to Angular). CI does not run the script, so the
   branch stays green while the documented gate fails. Fix the namespace list,
   do not add empty `admin.json` files.
4. **Pushing needs a token minted with the right resource owner.** A fine-grained
   PAT created with resource owner `instinct-bot` shows an empty repository
   picker, because the org does not grant that identity anything. Mint it with
   resource owner **AqarCode-Company** and repository access to
   `DahabHostel-Eg-Full` (Contents: read and write, Pull requests: read and
   write), use it as the HTTPS password for `git push`, and let it expire.
   The repository is public, so `git clone` and `git fetch` work with no token
   at all — that is not evidence that push will work.
5. **Images are served by the site, not by Supabase.** Rows and data modules
   store root-relative paths like `/images/tours--giza.webp`; the files live in
   `frontend/web/public/images/` and the browser fetches them from the app
   origin. A copy also sits in the Supabase `media` bucket, uploaded by
   `scripts/upload-images-to-supabase.mjs`, and `next.config.js` does not list
   the Supabase host in `images.remotePatterns` — so a full Supabase URL pasted
   into a row breaks `next/image` at render time.
6. **The canonical URL on a tour page points at the locale root.** `generateSEO`
   defaults `canonical` to `${BASE_URL}/${locale}` and the tour page never passes
   one. Verified: `/en/our-tours/giza-pyramids` serves
   `<link rel="canonical" href="https://dahabhostel.com/en">`. See
   [seo](docs/standards/seo.md) before adding a page.
7. **Pages that render `Header` and `Footer` themselves.** The root layout does
   not include them; 21 page files do. A new page that forgets them renders bare.

## Mistakes already made here

Recorded so they are not repeated. Each one cost time today or is verifiable in
the repository right now.

| Mistake | What it looked like | What to do instead |
| --- | --- | --- |
| Documented gates that were never run | `docs/development.md` lists `pnpm i18n:check` in the pre-PR sequence; it fails on `main` | Run the command you are documenting before you document it |
| Documented behaviour that the code does not have | `docs/development.md` says a missing Supabase URL gives a working page with static data; it gives a 500 on every route | Read `middleware.ts` before describing startup behaviour |
| A Vercel root directory set to the old app path | Build failed at install after the split | Root Directory `frontend/web`, set by hand on any new project |
| A fine-grained token minted under the wrong resource owner | The repository picker found nothing, which reads as "no access" | Resource owner `AqarCode-Company` |
| A test and lint surface assumed to exist on the frontend | There is no test runner in `frontend/web/package.json` at all | Backend tests only; see [testing](docs/standards/testing.md) |
| Trusting a green CI badge as the full gate | CI runs typecheck, build, dotnet build and dotnet test, and nothing else | Run `pnpm lint` and the locale check by hand |
| Dependabot configured for the wrong directory | `.github/dependabot.yml` points pnpm at `/frontend`; the lockfile is in `frontend/web` | Fix the directory when you touch the file |

## Read this much, then the file that owns the subject

`AGENTS.md` is the index. Depth lives in `docs/standards/`, one subject per file,
each readable on its own.

| Read | When |
| --- | --- |
| [architecture](docs/standards/architecture.md) | you are adding a page, an endpoint or a data source, or you need to know what may depend on what |
| [structure](docs/standards/structure.md) | you are deciding where a new file goes |
| [organization-and-splitting](docs/standards/organization-and-splitting.md) | a file, component or folder is getting too big, or you are naming something |
| [design-patterns](docs/standards/design-patterns.md) | you are writing a use case, a store, a form or a data read |
| [styling-and-design-tokens](docs/standards/styling-and-design-tokens.md) | you are touching colour, spacing, radius, shadow, dark mode or RTL |
| [components](docs/standards/components.md) | you are building or changing UI |
| [seo](docs/standards/seo.md) | you are adding a public page, a route or metadata |
| [accessibility](docs/standards/accessibility.md) | you are shipping any user-facing markup |
| [performance](docs/standards/performance.md) | you are adding a dependency, an image or a client component |
| [scalability](docs/standards/scalability.md) | traffic or data is growing, or you are adding a query |
| [reliability](docs/standards/reliability.md) | you are handling errors, retries, health, logging or a deploy |
| [maintainability](docs/standards/maintainability.md) | you are reviewing, renaming, deleting or upgrading |
| [testing](docs/standards/testing.md) | you are adding a test, or you need to know what is already covered |

Existing documentation, which owns its own subjects: `docs/architecture.md`,
`docs/decisions.md`, `docs/data-model.md`, `docs/api.md`, `docs/development.md`,
`docs/deployment.md`, `docs/dashboard-spec.md`. The standards files describe how
work should be done; those describe what exists. Where the two disagree, the code
wins and both files get fixed.

## The loop

1. Branch from `main`: `feat/`, `fix/`, `docs/`, `perf/`, `refactor/` or `chore/`.
2. Make the change, and the documentation it invalidates, in one commit series.
3. Run the gates from the directories above.
4. Open a pull request, do not merge it. Merges are merge commits; this
   repository does not squash.
