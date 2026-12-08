# 🗄️ Data model

The database is one Supabase Postgres project, sixteen tables, one `media`
storage bucket. `frontend/web/supabase/complete-setup.sql` is the single source of
truth for the schema; see Files, in the order you apply them, below.

## Tables at a glance

| Group | Tables |
| --- | --- |
| Catalogue | `rooms`, `tours`, `tour_variants`, `tour_itinerary`, `tour_gallery`, `fee_groups`, `fee_items`, `gallery`, `blog_posts`, `site_settings` |
| People | `profiles` |
| Requests | `contact_messages`, `tour_requests`, `booking_requests`, `airport_pickups` |
| Feedback | `reviews` |

## Relationships

```mermaid
erDiagram
    tours ||--o{ tour_itinerary : "day by day"
    tours ||--o{ tour_gallery : "photos"
    fee_groups ||--o{ fee_items : "priced rows"
    profiles ||--o{ reviews : "writes"
    profiles ||--o{ blog_posts : "authors"

    tours {
        bigint id PK
        text slug UK
        numeric price
        boolean active
    }
    tour_itinerary {
        bigint id PK
        bigint tour_id FK
        int day
        text title
    }
    tour_gallery {
        bigint id PK
        bigint tour_id FK
        text url
    }
    fee_groups {
        bigint id PK
        text title
    }
    fee_items {
        bigint id PK
        bigint group_id FK
        text label
        numeric amount
    }
    profiles {
        uuid id PK
        text role
        text name
    }
    reviews {
        bigint id PK
        uuid user_id FK
        int rating
        boolean approved
    }
    blog_posts {
        bigint id PK
        uuid author_id FK
        text slug
    }
```

`rooms`, `gallery` and `site_settings` stand alone too, as do the four request
tables: a form submission must never depend on a catalogue row still existing.

## Files, in the order you apply them

`complete-setup.sql` is the one supported setup path. It is idempotent: every statement is
`create ... if not exists`, `add column if not exists` or `on conflict do nothing`, so
running it again on an existing project applies only what is missing.

| File | What it does | Run it? |
| --- | --- | --- |
| `frontend/web/supabase/complete-setup.sql` | every table, index, trigger, RLS policy and the seed data, in one pass | yes, always |
| `frontend/web/supabase/seed.sql` | the catalogue on its own: rooms, tours, itineraries, fees, gallery, settings | only when you want to re-seed content |
| `frontend/web/supabase/migration.sql` | the historical first migration; `complete-setup.sql` already contains everything in it | no, kept for the record |
| `frontend/web/supabase/schema.sql` | the four public form tables only, from before the site had a catalogue | no, kept for the record |

A schema change is one edit in `complete-setup.sql`, plus the Drizzle column that mirrors
it, in the same pull request. For a column added to a table that already exists, add both
the column inside `create table if not exists` and an `alter table ... add column if not
exists` line, so a fresh project and a live one end up identical.

### Keeping Drizzle in step

`frontend/web/drizzle/schema.ts` is the typed mirror the web app imports. It is not the
source of truth and it is not generated from the SQL, so it drifts when a column lands in
one and not the other. `frontend/web/scripts/check-schema-drift.mjs` compares the two by
table and column and exits non-zero on any difference; CI runs it as `pnpm check:schema`
before the typecheck, so a drifted model fails the pull request instead of the runtime.

```bash
cd frontend/web && pnpm check:schema
```

`supabase/scripts/apply-full-migration.mjs` runs a file against the project over the
session pooler when you have the database password; `supabase/scripts/test-db-connection.mjs`
just checks reachability.

## Conventions

- `bigint` identity primary keys, except `profiles.id` and `site_settings.key`.
- `snake_case` everywhere; C# entities map it with explicit `[Table]`/`[Column]`
  attributes rather than a naming convention.
- Money is `numeric(10,2)`, never a float.
- Timestamps are `timestamptz`, stored UTC, formatted per locale in the UI.
- Nothing is hard-deleted from the catalogue: `active` hides a row.

## Row level security

| Table | anon | authenticated |
| --- | --- | --- |
| catalogue + `site_settings` | `SELECT` where `active` (settings: public keys only) | same |
| `reviews` | `SELECT` where `approved` | `INSERT` own row, unapproved |
| the four request tables | `INSERT` only | `INSERT` only |
| `profiles` | nothing | `SELECT`/`UPDATE` own row |
| everything else | nothing | admin only, via `profiles.role = 'admin'` |

The service-role key bypasses all of it and exists only in the API's
configuration, never in the browser bundle.

## Two views of the same schema

| Consumer | Model | Where |
| --- | --- | --- |
| Next.js app | Drizzle schema mirror, used by the `scripts/` maintenance jobs | `frontend/web/drizzle/schema.ts` |
| API | EF Core entities | `backend/src/DahabHostel.Domain/Entities/` |

Neither owns the schema. When the SQL changes, both follow.
