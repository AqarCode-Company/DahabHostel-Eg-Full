# Deploying the API to MonsterASP.NET

The API is a plain ASP.NET Core app on `net10.0`. MonsterASP runs Windows/IIS and
lists .NET 10 LTS as a supported runtime on both Free and Premium plans, so the
project needs no retargeting.

## How it deploys now

`.github/workflows/deploy-api.yml` does it, on every push to `main` that touches
`backend/`, and on demand from the Actions tab. It builds and tests the solution
on a Windows runner, publishes, writes the runtime variables into the generated
`web.config`, and syncs the output to the site with `msdeploy`. The site is
`http://api-dahabhostel.runasp.net`, website `site115524`.

Six repository secrets drive it. Five are the host login from the panel's Deploy
page; the sixth is the database:

| Secret | What it holds |
| --- | --- |
| `MONSTERASP_WEBSITE_NAME` | `site115524` |
| `MONSTERASP_SERVER` | `https://site115524.siteasp.net:8172` |
| `MONSTERASP_USERNAME` | `site115524` |
| `MONSTERASP_PASSWORD` | the Web Deploy password from the Deploy page |
| `API_POSTGRES` | the Supabase session-pooler URI, port 5432, `postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres` |

`DATABASE_URL` is the older name for the same value and is used only when
`API_POSTGRES` is absent. Check that it really holds a connection string: a
project URL there is the mistake that leaves the deployed API answering `503` on
`/health/ready`.

The workflow fails on purpose, before deploying, if the Postgres secret is not a
connection string. A deploy that would ship an API that cannot reach its database
is not a deploy worth finishing.

The variables it writes into `web.config` are `ASPNETCORE_ENVIRONMENT`,
`ConnectionStrings__Postgres`, `Supabase__Url`, the three `Cors__AllowedOrigins`
entries and `Swagger__Enabled`. They are environment variables to the app, and
their values come from secrets, so nothing is committed. The tradeoff: the
connection string then sits in `wwwroot/web.config`, readable by anyone with file
access to the site. That is the same trust boundary as a panel variable. If you
would rather keep it only in the panel, set the same names under Scripting →
Environment variables and delete the `environmentVariables` block from the
workflow.

The rest of this page is the manual route, which is what you need when the
workflow is not the thing deploying, or when you are setting up a new site.

## What the host gives you

Checked against the host's own documentation in December 2026:

| Fact | Source |
| --- | --- |
| Windows/IIS hosting, one application per website, custom `web.config`, environment variables | [Supported technologies](https://help.monsterasp.net/getting-started/first-steps/supported-technologies) |
| .NET 10 LTS hosting, IIS in-process or out-of-process | [.NET 10 hosting](https://www.monsterasp.net/.NET10-Hosting/) |
| Free plan: 1 website, 5 GB disk, 256 MB RAM, EU datacenter, free `*.runasp.net` subdomain, HTTPS switched on by support on request, no AlwaysRunning, site archived after 6 months idle | [Free vs Premium](https://help.monsterasp.net/getting-started/first-steps/free-vs-premium) |
| Configuration lives in Control Panel → website → Scripting → Environment variables, `__` maps to `:`, restart the application after a change | [Environment variables](https://help.monsterasp.net/websites/configuration/environment-variables) |
| Deploy by Web Deploy, FTP/SFTP into `wwwroot`, or a ZIP through the File manager | [Deploy](https://help.monsterasp.net/websites/deploy) |

The 256 MB RAM on Free is the number that shapes the configuration: keep the
Postgres pool small (see the connection string below) and do not run the app
self-contained with a second runtime copy in memory.

## Manual route

### 1. Publish

```bash
cd backend
dotnet publish src/DahabHostel.Api/DahabHostel.Api.csproj -c Release -o publish
```

`publish/` ends up with the assemblies, `appsettings*.json` and a `web.config`
that points IIS at `DahabHostel.Api.dll` with `hostingModel="inprocess"`. Publish
framework-dependent: the host already has the .NET 10 runtime, and a
self-contained build only adds ~70 MB to the upload.

### 2. Upload

Panel → your website → **File manager** → `wwwroot` → upload a ZIP of the
*contents* of `publish/` (not the folder itself) → **Extract here**.

Web Deploy and FTP/SFTP work too and are faster for a repeat deploy. If you want
a clean stop instead of a file-by-file overwrite, drop an `app_offline.htm` in
`wwwroot`, replace the files, then delete it.

### 3. Environment variables

Panel → website → **Scripting** → **Environment variables**. `__` is the nesting
separator, so `ConnectionStrings__Postgres` sets `ConnectionStrings:Postgres`.

| Name | Example value | Required |
| --- | --- | --- |
| `ASPNETCORE_ENVIRONMENT` | `Production` | yes |
| `ConnectionStrings__Postgres` | `Host=aws-0-eu-central-1.pooler.supabase.com;Port=5432;Database=postgres;Username=postgres.<project-ref>;Password=<secret>;SSL Mode=Require;Maximum Pool Size=5` | yes |
| `Supabase__Url` | `https://<project-ref>.supabase.co` | yes |
| `Supabase__JwtSecret` | `<project JWT secret>` | only for a legacy HS256 project |
| `Cors__AllowedOrigins__0` | `https://dahabhostel.com` | yes |
| `Cors__AllowedOrigins__1` | `https://dashboard-dahab.vercel.app` | yes |
| `Cors__AllowedOrigins__2` | `https://www.dahabhostel.com` | if `www` serves the site |
| `Swagger__Enabled` | `true` | no, defaults to `true` |

Notes on the values:

- **`ASPNETCORE_ENVIRONMENT`** must not be `Development`. `Production` loads
  `appsettings.Production.json`, which ships with empty placeholders on purpose.
- **`ConnectionStrings__Postgres`** should be the Supabase pooler host, not the
  direct database host, and needs `SSL Mode=Require`. `Maximum Pool Size=5` fits
  the Free plan's memory; raise it only if the dashboard starts queueing.
- **`Supabase__JwtSecret`** is only for projects that still sign access tokens
  symmetrically. If your project publishes signing keys at
  `/auth/v1/.well-known/jwks.json`, leave it empty and the API validates tokens
  against `Supabase__Url` instead.
- **Origins** are matched exactly: scheme, host and port, no trailing slash, no
  `*`. A wildcard is rejected at startup.
- Adding `__2`, `__3`, … adds more origins; there is no wildcard and no
  credentials mode, because the SPAs send a bearer token, not a cookie.

No secret belongs in `appsettings.json` or `appsettings.Production.json`. Those
files are committed and stay empty.

The API checks these before it builds the host. If one is missing it stops and
prints the list, for example:

```
The API cannot start because required configuration is missing:
  - ConnectionStrings__Postgres is missing (the PostgreSQL connection string).
  - Cors__AllowedOrigins__0 is missing: at least one frontend origin is required.
On MonsterASP set these under Scripting -> Environment variables, then restart the application.
See docs/DEPLOY-MONSTERASP.md.
```

### 4. Restart

Panel → **Restart** (or Stop then Start). Environment variables only take effect
after a restart. On the Free plan the app unloads when idle, so the first request
after a quiet spell takes a few seconds.

### 5. Verify

Run these in order against the site's own URL:

| Check | Expected |
| --- | --- |
| `GET https://<site>/health` | `200` `{"status":"ok","service":"dahabhostel-api"}`. Does not touch the database. |
| `GET https://<site>/health/ready` | `200` `{"status":"ready","database":"reachable"}`. A `503` with `"database":"unreachable"` means the connection string is wrong. |
| `GET https://<site>/openapi/v1.json` | The OpenAPI document: 31 paths, a `Bearer` security scheme, padlocks only on the `/api/v1/admin/*` operations. |
| Open `https://<site>/swagger` | The Swagger UI. **Authorize** takes a Supabase access token; admin routes also need `profiles.role = 'admin'`. |
| `curl -i -H "Origin: https://dahabhostel.com" https://<site>/api/v1/tours` | `200` plus `Access-Control-Allow-Origin: https://dahabhostel.com` |
| `curl -i https://<site>/api/v1/admin/overview` | `401` with no token, `403` with a non-admin token |

Point the panel's health check at `/health`, not `/health/ready`: liveness should
not flap because Postgres blinked.

Over http only, a browser on an https page cannot call this API: the request is
blocked as mixed content before it leaves the page. Until HTTPS is switched on
for the site (support request on the Free plan), the Next site and the dashboard
have to reach the API from their server side.

Swagger and the OpenAPI document are public in production on purpose. The API is
a public catalogue and the dashboard calls the same routes, so a hidden document
protects nothing. Set `Swagger__Enabled=false` and restart to remove both
`/swagger` and `/openapi/v1.json`.

## The database schema has to be current

The API maps columns itself and runs no migrations at startup, so the database must already
carry the schema in `frontend/web/supabase/complete-setup.sql`. When it does not, the app still
starts and `/health` stays 200, but every data route answers 500 and the host log shows the
missing column, for example `42703: column t.details_title does not exist`. `/health/ready`
is not enough on its own: it only runs `select 1`.

Check the target database before the first deploy:

```bash
psql "$API_POSTGRES" -c "\d public.tours"           # intro, details_title, extras, offer, meta_*
psql "$API_POSTGRES" -c "\d public.tour_variants"
```

If either is behind, run the missing part of `complete-setup.sql`. Its `create table if not
exists` and `add column if not exists` statements are idempotent. Applied to project
`gckokgjotdwfhfxplbwj` on 2026-12-08: the seven `tours` columns and the `tour_variants` table.

The deploy workflow now fails when `/health/ready` or `/api/v1/tours` does not answer 200, so
this shows up in the run instead of on the site.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Blank page, HTTP 500.30 | The app failed to start, usually a missing or malformed variable. Enable the stdout log (below), restart, read `logs\stdout_*.log`: the first lines name the variable. |
| HTTP 500.31 | No .NET 10 runtime selected for the site. Panel → website → .NET version → ASP.NET Core 10. |
| `/health` 200 but `/health/ready` 503 | Database. Check the Supabase project is not paused, the pooler host and port, the password, and that `SSL Mode=Require` is in the string. |
| Admin route 401 with a fresh token | The token was signed with a different secret than `Supabase__JwtSecret` (or the project moved to asymmetric keys, so that variable should be empty). |
| Admin route 403 with a valid token | The profile has no admin role: `node supabase/scripts/assign-admin.mjs <email>` from `frontend/web`. |
| Browser CORS error | The origin does not match exactly, or the app was not restarted after adding it. |
| `/swagger` 404 | `Swagger__Enabled=false`, or the upload did not replace `DahabHostel.Api.dll`. |

To turn on the stdout log, edit `web.config` in `wwwroot` and set
`stdoutLogEnabled="true"` on the `<aspNetCore>` element, then restart. Turn it
back off afterwards: the file grows without limit.

## What not to do

- Do not commit a connection string or JWT secret into `appsettings*.json`, and
  do not paste one into a build log.
- Do not set `Cors__AllowedOrigins` to `*`; the app refuses to start.
- Do not expect AlwaysRunning behaviour on Free, and do not add a keep-alive
  ping to work around it; the SPAs already show a loading state.
- Do not upload `publish/` itself into `wwwroot`; the `web.config` must sit at
  the site root.
