# Dashboard (Angular) - placeholder

This folder is where the Angular admin dashboard lives. It replaces the admin
screens that used to sit inside the Next.js app at `frontend/app/[locale]/admin`.

**Drop the Angular project in here**: copy its contents into this folder so that
`apps/dashboard/package.json`, `apps/dashboard/src/` and
`apps/dashboard/angular.json` sit at this level, and delete this README once the
project's own README is in place.

The web app is still at `frontend/` today. The next step renames it to
`apps/web/` so the two apps sit side by side; see
[`../../docs/target-architecture.md`](../../docs/target-architecture.md).

## What it talks to

| | |
| --- | --- |
| API base | `https://<api-host>/api/v1` (local: `http://localhost:5084/api/v1`) |
| Public routes | `GET /tours`, `/tours/{slug}`, `/rooms`, `/gallery`, `/fees`, `/reviews`, `POST /contact`, `/tour-requests`, `/bookings`, `/airport-pickups` |
| Admin routes | everything under `/admin/*`: `overview`, `analytics`, `requests/{kind}`, `reviews`, `rooms`, `tours`, `blog-posts`, `gallery`, `fees`, `settings`, `profiles` |
| Health | `GET /health` returns `{"status":"ok"}` |

The full endpoint list, with the guard rules, is in
[`../../backend/README.md`](../../backend/README.md).

## Auth

1. Sign in with Supabase Auth (email + password) using `supabase-js`, against the
   same Supabase project the web app uses.
2. Send the access token on every API call: `Authorization: Bearer <access_token>`.
3. The API validates the token and then checks `profiles.role = 'admin'` itself.
   Do not re-implement the admin check in the client; hide screens for
   convenience if you like, but the API is the gate.

A 401 means the token is missing or expired; a 403 means the token is fine but
the profile is not an admin.

## Environment variables

```env
API_BASE_URL=https://<api-host>/api/v1
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<publishable key>     # never the service role key
```

Angular bakes environment files at build time. Either generate
`src/environments/environment.prod.ts` from these variables during the build, or
ship an `assets/runtime-config.json` that the app fetches on startup, which is
easier to change without a rebuild.

## CORS

The API only accepts the origins listed in `Cors__AllowedOrigins__0`,
`Cors__AllowedOrigins__1`, and so on. Add the dashboard's deployed origin (and
`http://localhost:4200` for local work) to the API's environment variables, or
every request fails at the preflight.

## What not to commit

`node_modules/`, `dist/`, `.angular/`, `.env` files, and any service role key.
The dashboard only ever holds the publishable key.

## What to build

[`../../docs/dashboard-spec.md`](../../docs/dashboard-spec.md) is the
screen-by-screen spec: what each screen reads and writes, the guards, the
validation rules, the nine known bugs in the old dashboard that are not worth
porting, and a suggested Angular feature layout.

## Deploy

Any static host. Vercel works, with the same caveat as the web app: the Hobby
plan is limited to personal or non-commercial use in section 4 of Vercel's Terms,
and this is a commercial site.
