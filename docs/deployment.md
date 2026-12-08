# 🚀 Deployment

## Topology

```mermaid
flowchart TB
    dev["git push / pull request"] --> ci["GitHub Actions<br/>typecheck, build, dotnet test"]
    ci -->|"merge to main"| main["main branch"]
    main --> vercel["Vercel<br/>Root Directory frontend/web"]
    main --> apihost["API host<br/>MonsterASP.NET / Render / container"]
    vercel --> domain["dahabhostel.com"]
    apihost --> apiurl["api.dahabhostel.com"]
    vercel -.->|"reads and writes"| supa[("Supabase<br/>Postgres, Storage, Auth")]
    apihost -.->|"EF Core"| supa
    angular["Angular dashboard<br/>static host"] -.->|"Bearer JWT"| apiurl
```

Three things deploy independently. The database is the shared state; nothing
else is.

## CI

`.github/workflows/ci.yml` runs on every push and pull request to `main`, with
concurrency cancellation so a new push stops the previous run.

| Job | Working directory | Steps |
| --- | --- | --- |
| `typecheck & build` | `frontend/web` | pnpm install (frozen), `pnpm typecheck`, `pnpm build` |
| `dotnet build` | `backend` | restore, build Release, `dotnet test` |

The build job reads `NEXT_PUBLIC_SUPABASE_*` from repository secrets and falls
back to the public anon values, so pull requests from forks still build.

## The site on Vercel

| Setting | Value |
| --- | --- |
| Project | `dahab-hostel` |
| Framework preset | Next.js (auto-detected) |
| **Root Directory** | **`frontend/web`** |
| Install command | `pnpm install --frozen-lockfile` |
| Build command | `pnpm build` |
| Output | `.next` (default) |
| Node version | from `.nvmrc` |
| Domain | `dahabhostel.com`, `www` redirected |

Environment variables in Vercel, Production and Preview: `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_BASE_URL`.

The Root Directory moved from `frontend` to `frontend/web` when the apps were
split. A fresh project, or a fork, needs that value set by hand; without it the
build fails at install.

**No Ignored Build Step is configured**, so a backend-only merge still rebuilds
the site. If the noise matters, set an Ignored Build Step of
`git diff --quiet HEAD^ HEAD -- frontend/web`.

## The API

It is a plain ASP.NET Core app; pick a host.

### MonsterASP.NET (free)

1. Publish: `dotnet publish backend/src/DahabHostel.Api -c Release -o publish`.
2. Upload `publish/` through the panel's file manager or WebDeploy.
3. Set the four configuration values from
   [development.md](development.md#environment-variables) as application
   settings, with `ASPNETCORE_ENVIRONMENT=Production`.
4. Point the domain at it and set `Cors__AllowedOrigins__0` to the dashboard
   origin.

Free plan: 256 MB RAM, one site. Enough for this API; the connection string must
keep `Maximum Pool Size` low.

### Render, Docker

`backend/Dockerfile` builds the API and serves it on `8080`.

```bash
docker build -t dahabhostel-api backend
docker run -p 8080:8080 --env-file backend/.env dahabhostel-api
```

On Render: new Web Service → Docker → root `backend`, health check `/health`.
The free instance sleeps after idle and takes about 50 seconds to wake, which
the dashboard should show as a loading state rather than an error.

### Any container host

The image is self-contained; the only requirements are the four environment
values, outbound HTTPS to Supabase, and a `/health` probe.

## The dashboard

Static Angular build, hosted anywhere that serves files (Vercel, Netlify, Cloudflare Pages).
Build with the API base URL and Supabase public values baked in, then add the
host to `Cors__AllowedOrigins__0`. Details in
[`../frontend/dashboard/README.md`](../frontend/dashboard/README.md).

## Database and storage

| Task | How |
| --- | --- |
| Fresh project | run `frontend/web/supabase/complete-setup.sql` in the SQL editor |
| Schema change | add a file under `frontend/web/supabase/`, apply it, then update the Drizzle mirror and the EF entities |
| Seed the catalogue | run `seed.sql` |
| Grant an admin | `node scripts/assign-admin.mjs <email>` |
| Media | `node scripts/upload-images-to-supabase.mjs` |

Free-tier reality: the project pauses after about a week without activity (the
first request after that is slow), the database is 500 MB and storage 1 GB.
Backups are not automatic on the free plan; export the catalogue before a
schema change.

## Release checklist

1. CI green on the branch.
2. `pnpm build` locally if the change touches the site's data layer.
3. Merge with a merge commit (the repository does not squash).
4. Watch the Vercel deployment for `main` reach **Ready**.
5. If the change touches the API, confirm the host redeployed and
   `GET /health` returns `200`.
6. Smoke test: home page in `ar` and `en`, one tour page, one form submission.

## Rollback

| Layer | How |
| --- | --- |
| Site | Vercel → Deployments → the last good one → **Promote to Production**; instant, no rebuild |
| Code | `git revert -m 1 <merge-commit>` and merge the revert |
| API | redeploy the previous build, or revert and let CI rebuild |
| Database | there is no automatic restore on the free plan; undo a schema change with a hand-written reversal, and keep the data export |

## Monitoring

- Vercel: deployment status and function logs.
- Supabase: the dashboard's database and auth logs.
- API: `/health` for an uptime check; application logs go to stdout.
- There is no error tracker wired up. Adding one (Sentry free tier) is an open
  improvement, not a current feature.
