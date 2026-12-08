# Database admin scripts

These are operator scripts for the Supabase database: they change roles, re-apply
RLS policies, run a migration file and check the connection. They are not part of
the web app's build, which is why they live next to the SQL they operate on
(`supabase/migration.sql`, `supabase/seed.sql`) rather than in `frontend/web/scripts`,
which holds the app's own content and image tooling.

They read `.env.local` / `.env` from the current working directory, so run them from
`frontend/web`:

```bash
cd frontend/web
node supabase/scripts/test-db-connection.mjs
node supabase/scripts/assign-admin.mjs you@example.com --confirm-admin-provisioning
node supabase/scripts/apply-full-migration.mjs supabase/migration.sql
node supabase/scripts/fix-rls.mjs
```

`assign-admin.mjs` refuses to run without `--confirm-admin-provisioning`, and needs
`ADMIN_USER_EMAIL` (or the email argument) plus `DATABASE_URL`.
