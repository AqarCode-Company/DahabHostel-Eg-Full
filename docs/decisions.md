# 🧭 Decisions

The choices that shaped the repository, and what each one costs. New decisions
belong here, dated, with the alternative that lost.

## 1. Three deployables, one database

The public site, the API and the dashboard deploy separately but share one
Supabase Postgres.

- **Why**: the site is a Vercel deployment that changes weekly; the dashboard is
  a private tool with a different release rhythm; the API needs a host that can
  hold a JWT policy and a connection pool.
- **Cost**: two deploy targets to watch instead of one.

## 2. The dashboard lives in this repository

`frontend/dashboard/` is the home for the Angular app, next to the site.

- **Why**: one place to read the data contract, one pull request to change both
  sides, and the spec travels with the code.
- **Alternative rejected**: keeping `Dashboard-EstateFlow-F` as the live home
  and referencing it from here; the two would drift.
- **Status**: the folder holds a README until the project is copied in.

## 3. EF Core with Npgsql

- **Why**: DI, configuration, LINQ, change tracking and `dotnet ef` all come
  from one stack, and the entities map the *existing* snake_case tables with
  explicit `[Table]` / `[Column]` attributes, so no data migration is needed.
  `dotnet ef dbcontext scaffold` can regenerate the model from the live database.
- **Cost**: reporting queries (bookings per day, totals by type) are easier in
  SQL. Those move to Dapper one file at a time if volume ever justifies it.

## 4. The schema stays SQL-owned

The DDL lives in `frontend/web/supabase/*.sql` and is applied by hand; EF Core
is the query layer, not the migration owner.

- **Why**: EF migrations would fight the SQL files and the RLS policies, and the
  Next.js app still writes through Supabase directly.
- **Open**: move the SQL to `db/` once the API owns the writes.

## 5. Supabase Auth proves who, `profiles.role` decides what

The API validates the Supabase JWT and then checks `profiles.role = 'admin'`.

- **Why**: the RLS policies already use that column, so the API and the database
  cannot disagree about who is an admin.

## 6. Free tiers, and what they cost

The project runs on free plans on purpose.

| Piece | Plan | Caveat |
| --- | --- | --- |
| Site | Vercel Hobby | the Hobby plan is limited to personal, non-commercial use in Vercel's terms; dahabhostel.com is a commercial site, so this is a compliance risk that grows with traffic |
| API | MonsterASP.NET free, or Render free with Docker | 256 MB RAM, or a ~50 s cold start after idle |
| Database, storage, auth | Supabase free | 500 MB database, 1 GB storage, the project pauses after a week of inactivity |

The API ships a `Dockerfile`, so moving hosts is a build, not a rewrite.

## 7. `staff` stays non-admin for now

The database allows the role, the retired dashboard never granted it anything,
and the API mirrors that. Giving staff read-only access is a separate decision
that needs a policy, not just a code change.

## 8. The web app keeps talking to Supabase directly

The site reads the catalogue and inserts the four forms under RLS while the API
grows the same surface.

- **Why**: no big-bang migration, and the site keeps working if the API is down.
- **Order**: writes move first (they need validation and rate limiting), reads
  follow when the API serves them all.
