# 🖥️ Web — Next.js site

The public site: four locales, tours, rooms and the booking forms. It is the
Vercel project `dahab-hostel`, with **Root Directory `frontend/web`**.

## Run it

```bash
cd frontend/web
pnpm install
cp .env.example .env.local     # Supabase URL and publishable key
pnpm dev                       # http://localhost:3000 → /en
```

Node 22 and pnpm 12.14.0; both are pinned in `.nvmrc` and `package.json`.
Without `.env.local` the site still runs, on the typed content in `app/_data/`.

## Commands

| Command | Does |
| --- | --- |
| `pnpm dev` / `build` / `start` | the Next.js loop |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm i18n:check` | every locale has every key |
| `pnpm db:*` | Drizzle Kit against `DATABASE_URL` |
| `pnpm images:optimize` | WebP pipeline for `public/images/` |

Environment variables, the script inventory and the conventions:
[../../docs/development.md](../../docs/development.md).

## Structure

```text
frontend/web/
├── app/
│   ├── [locale]/          # en, ar, fr, es — every page lives under a locale
│   ├── _components/       # dahab/ feature components, ui/ Radix primitives
│   ├── _data/             # typed content modules: tours, rooms, fees, gallery
│   ├── actions/           # server actions — the only writers
│   └── api/               # /api/contact-info
├── drizzle/               # schema mirror + client for the maintenance scripts
├── messages/<locale>/     # nav, footer, legal, common, auth, confirmation, pages
├── public/images/         # WebP assets
├── scripts/               # migration, diagnostics, image pipeline
├── supabase/              # schema.sql, complete-setup.sql, migration.sql, seed.sql
├── utils/supabase/        # browser, server and middleware clients
└── middleware.ts          # locale detection and the NEXT_LOCALE cookie
```

## How it fits

The page structure, the request flow and the security model are in
[../../docs/architecture.md](../../docs/architecture.md). The tables behind the
content are in [../../docs/data-model.md](../../docs/data-model.md). The site's
four forms currently write to Supabase directly, not through the API; that
trade-off is in [../../docs/decisions.md](../../docs/decisions.md).

## Translations

`messages/en/` is the source of truth; `ar`, `fr` and `es` mirror it key for
key. Arabic is RTL. `frontend/web/docs/localization-audit.md` records the audit
that established parity.
