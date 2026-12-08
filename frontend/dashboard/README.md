# Dahab Hostel admin console

Angular 18 console for running dahabhostel.com: the request inbox, rooms, tours,
reviews, blog, gallery, fees, accounts and site settings. It reads and writes the
hostel API in `backend/` (ASP.NET, `/api/v1`) and signs in with the same Supabase
accounts the website uses.

## Screens

| Route | What it does |
| --- | --- |
| `/overview` | Live counts, booking trend, latest requests |
| `/analytics` | Demand over 7/14/30/90 days from the API's own aggregation |
| `/requests/bookings`, `/requests/tour-requests`, `/requests/pickups`, `/requests/contacts` | Request inbox, search, paging, delete |
| `/reviews` | Approve, unpublish or delete guest reviews |
| `/rooms`, `/tours` | What the website shows, with a hide/show switch |
| `/blog`, `/gallery`, `/fees` | Published content and the price tables |
| `/users` | Accounts and roles (guest, staff, admin) |
| `/settings` | The JSON documents the website reads |

## How it talks to the API

- `apiBaseUrl` comes from `runtime-config.json`, falling back to the value
  compiled from `src/environments/environment.ts`. Editing the deployed
  `runtime-config.json` re-points a build without rebuilding it.
- The Supabase access token is sent as `Authorization: Bearer` on API requests
  only, and never to the website's image host.
- The API decides who is an admin from `profiles.role`; the console never
  guesses. A 401 returns to sign-in, a 403 shows a banner saying the account is
  not an admin, and API refusals are shown with the reason the API gave.
- Image paths from the database are website-relative, so they are resolved
  against `mediaBaseUrl` (the website host).

## Sign in

Supabase Auth, password grant (`POST /auth/v1/token?grant_type=password`) with
the project's public anon key. The account needs `role = 'admin'` in
`profiles`; `staff` accounts can sign in but the API refuses admin routes.

## Local development

```bash
npm ci
npm start                 # http://localhost:4200
```

The API needs to be running and listed in `Cors:AllowedOrigins` (the default
there is `http://localhost:4200`). Point `apiBaseUrl` in
`src/assets/runtime-config.json` at it; `http://localhost:5084/api/v1` is the
usual local address.

```bash
npm run build             # production build into dist/dahab-admin
npm run test:ci           # unit tests, headless Chrome
```

## Layout

```
src/app/
  core/        config, API client and wire types, Supabase auth, error messages
  shared/      shell (header, sidebar, footer), page header, data table
  features/    one folder per screen
  guards/      the sign-in guard
  interceptors/auth token and API error handling
```

`docs/` in the repository root covers the API contract (`docs/dashboard-spec.md`)
and the rest of the platform.

## Deployment

This app is deployed by Vercel from the project `dashboard-dahab`
(team `real`, Hobby plan).

- Root Directory: `frontend/dashboard`
- Framework preset: Angular
- Build command: `npm run build` (output `dist/dahab-admin/browser`)
- Production branch: `main`
- Production URL: https://dashboard-dahab.vercel.app

Any push to `main` that changes files under `frontend/dashboard` triggers a
production deployment. Deployments are skipped when a commit changes nothing
inside the Root Directory.
