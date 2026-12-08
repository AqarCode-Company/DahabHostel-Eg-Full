# 🧰 Maintainability

What keeps this repository workable in a year: naming, size limits, dead code,
dependency policy, documentation discipline, and the review checklist that ties
them together. Counts were measured on 2026-12-08.

## The rules

### Naming

Covered in [organization-and-splitting](organization-and-splitting.md#naming).
The one addition here: **a name says what a thing is, not how it is built.**
`RequestInboxService`, not `RequestHandlerHelper`. `localized-data.ts`, not
`data-utils.ts`.

### File size

- Hand-written code: aim under 250 lines, split at ~350.
- Above that today: `app/_lib/localized-data.ts` (693), `header.tsx` (372),
  `ui/chart.tsx` (365, unused), `utils/supabase/types.ts` (357, generated —
  exempt).
- Generated or data files are exempt and should say so in a header comment.

### Comments

A comment explains why, not what. `DahabHostelDbContext` opens with why the table
names are mapped explicitly; that is the standard. A comment that repeats the code
is noise, and a comment that is now wrong is worse than none — three exist today
(see the drift table below).

### Deletion

Dead code is not free: it is read, reviewed, upgraded and reasoned about. When you
replace something, delete the thing it replaced in the same pull request. If you
cannot delete it yet, leave a dated `TODO` with the reason.

### Secrets

`.env`, `.env.local`, service-role keys and tokens never enter history. If one
lands, rotate it — deleting the file does not remove it from the history. The
`.gitignore` already covers the env files.

## Dead code, measured

| What | Lines | Status |
| --- | --- | --- |
| `app/_components/ui/*` (46 shadcn files) | 4,079 | no page imports any of them |
| `app/_components/shared/{empty-state,network-error,optimized-section,performance-optimizer,error-boundary}.tsx` | 236 | never rendered |
| `utils/supabase/queries.ts` | 145 | a complete server data layer nothing imports |
| `app/_config/navigation.ts` | 42 | duplicate of `_data/site.ts`'s nav, both unused |
| `app/_components/sidebar-nav-item.tsx` | 32 | not imported |
| `app/_lib/auth-options.ts` | 3 | `export default { providers: [] }` — a next-auth stub for a dependency nothing uses |

**13 dependencies ship nothing to a visitor:**

- Only the unused `ui/` folder imports them: `recharts`, `embla-carousel-react`,
  `cmdk`, `input-otp`, `react-day-picker`, `react-resizable-panels`, `vaul`,
  `sonner`.
- No file imports them at all: `@hookform/resolvers`, `zod`, `date-fns`,
  `lottie-react`, `next-auth`.

Each one is a Dependabot pull request, a lockfile diff and a security surface.
Two coherent options, one pull request each:

1. **Adopt**: fix `components.json`, move the site's buttons and inputs onto the
   `ui/` primitives, and use `zod` + `react-hook-form` in the forms.
2. **Delete**: remove the folder, the five unused shared components, the dead
   data layer, the duplicate nav config, and the 13 packages.

Option 2 is smaller and it is what the code actually uses today.

## Documentation drift

The repository documents itself well and that is exactly why drift is expensive:
a wrong document is trusted. Known drift, verified today:

| Document | Says | Reality |
| --- | --- | --- |
| `docs/development.md` | "`pnpm i18n:check` fails if any locale is missing a key" and lists it in the pre-PR sequence | the script fails on `main` because it expects `messages/*/admin.json`, which does not exist |
| `docs/development.md` | "The site runs without the database too … a missing `NEXT_PUBLIC_SUPABASE_URL` gives a working page with static data rather than a crash" | every route returns 500; `middleware.ts` throws |
| `docs/development.md`, `frontend/web/README.md` | "Server actions live in `app/actions/` and are the only place that writes" | there is no `app/actions/`; the forms write from client components |
| `docs/architecture.md`, `docs/decisions.md` §8 | the site "reads the catalogue" from the database | pages read `app/_data`; `queries.ts` is unused |
| `DahabHostelDbContext.cs` | the DDL "stays owned by ../db" | it is `frontend/web/supabase/` |
| `.github/dependabot.yml` | pnpm updates for `/frontend` | the lockfile is `frontend/web/pnpm-lock.yaml`, so the pnpm job finds nothing |

The rule that prevents the next row: **a pull request that makes a document wrong
fixes it in the same pull request**, and a document that describes behaviour gets
its commands run before it is written.

## Dependency policy

`frontend/web/pnpm-workspace.yaml` is the policy, and it is deliberate:

- `minimumReleaseAge: 1440` — a package version must be a day old before pnpm will
  install it. Do not disable it; an urgent exception goes in
  `minimumReleaseAgeExclude` temporarily.
- `allowBuilds` — only `@swc/core`, `@parcel/watcher`, `esbuild`, `sharp` and
  `unrs-resolver` may run install scripts. A new package that needs one has to be
  reviewed and added.
- `autoInstallPeers: false`, `strictPeerDependencies: false`.
- `packageManager: pnpm@12.14.0` — the lockfile is pnpm's; npm and yarn will
  rewrite it and CI's `--frozen-lockfile` will fail.

Backend: `Directory.Packages.props` is not used, so versions are pinned per
project (`Microsoft.AspNetCore.Authentication.JwtBearer` 10.0.15,
`Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.4, xUnit 2.9.2). Keep versions
identical across the four test projects; a split xUnit version produces confusing
restore errors.

## Tooling that is already drifting

- **`pnpm lint` is on a deprecated path.** Next 15's `next lint` prints
  "migrate to the ESLint CLI" and will be removed. The migration is
  `npx @codemod@canary next-lint-to-eslint-cli .` plus an `eslint.config.mjs`; do it
  before the upgrade that removes the command.
- **Two lint warnings today:** a raw `<img>` in `gallery.tsx:33` and an anonymous
  default export in `auth-options.ts`. Both are one-line fixes; neither should
  survive the next pull request that touches those files.
- **`.github/dependabot.yml`** points the pnpm ecosystem at `/frontend`. Fix to
  `/frontend/web`, and add the `frontend/dashboard` entry when the Angular project
  lands.
- **`CODEOWNERS`** assigns everything to `@instinct-bot` because no team has write
  access yet. When a team exists, switch the lines as the comment describes.

## The review checklist

For the author, before opening:

- [ ] `pnpm typecheck` and `pnpm build` pass in `frontend/web`.
- [ ] `dotnet build` and `dotnet test` pass in `backend` if the API changed.
- [ ] `pnpm lint` warnings: fixed, or explained in the pull request.
- [ ] `pnpm i18n:check` — currently red for a known reason; state which failure is
      yours and which is pre-existing.
- [ ] New strings exist in `en`, `ar`, `fr`, `es`.
- [ ] New images went through `pnpm images:optimize` and are under 300 KB.
- [ ] The documents this change invalidates are updated here, not later.
- [ ] No secrets, no `.env.local`, no service-role key.
- [ ] Screenshots for anything visual, light and dark, plus `ar` if layout moved.
- [ ] Mermaid blocks, if added, render on the pull request page.

For the reviewer:

- [ ] Does it change behaviour the tests do not cover? Ask for the test.
- [ ] Does it add a dependency, a file over 300 lines, or a fourth data source?
      Those are conversations, not nits.
- [ ] Does it leave a comment, doc or name that is now false?
- [ ] Is the scope one thing? Two features in one diff is how the `frontend` →
      `frontend/web` move became a Vercel incident.

## Merging

Merge commits, never squash — `CONTRIBUTING.md` says so and the history depends on
it. Delete the branch after merge. One subject per branch, one branch per pull
request.
