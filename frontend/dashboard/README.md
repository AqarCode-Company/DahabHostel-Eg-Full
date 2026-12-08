# 📊 Dashboard (Angular)

Where the Angular admin app lives. It replaces the admin screens that used to sit
inside the Next.js app at `frontend/web/app/[locale]/admin`.

**Drop the project in here**: copy its contents into this folder so that
`frontend/dashboard/package.json`, `frontend/dashboard/src/` and
`frontend/dashboard/angular.json` sit at this level, then delete this README once
the project's own README is in place.

## What it talks to

| | |
| --- | --- |
| API base | `https://<api-host>/api/v1` (local: `http://localhost:5084/api/v1`) |
| Health | `GET /health` |
| Routes and auth | [`../../docs/api.md`](../../docs/api.md) |
| What to build | [`../../docs/dashboard-spec.md`](../../docs/dashboard-spec.md) |

The spec is screen by screen: what each one reads and writes, the guards, the
validation rules, the nine bugs in the old dashboard that are not worth porting,
and a suggested Angular feature layout.

## Auth

1. Sign in with Supabase Auth (email and password) through `supabase-js`,
   against the same project the site uses.
2. Send the access token on every call: `Authorization: Bearer <access_token>`.
3. The API validates the token and checks `profiles.role = 'admin'` itself.
   Hiding screens in the client is convenience, not security; the API is the
   gate.

`401` means the token is missing or expired; `403` means it is valid but the
profile is not an admin.

## Environment

```env
API_BASE_URL=https://<api-host>/api/v1
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<publishable key>     # never the service-role key
```

Angular bakes environment files at build time. Either generate
`src/environments/environment.prod.ts` during the build, or ship an
`assets/runtime-config.json` the app fetches on startup, which changes without a
rebuild.

## CORS

The API accepts only the origins in `Cors__AllowedOrigins__0`, `__1`, and so on.
Add the deployed dashboard origin, and `http://localhost:4200` for local work,
or every request fails at the preflight.

## Don't commit

`node_modules/`, `dist/`, `.angular/`, `.env` files, and any service-role key.
The dashboard holds the publishable key and nothing more.

## Deploy

Any static host. Vercel works, with the same caveat as the site: the Hobby plan
is limited to personal, non-commercial use in Vercel's terms, and this is a
commercial product. See [`../../docs/deployment.md`](../../docs/deployment.md).
