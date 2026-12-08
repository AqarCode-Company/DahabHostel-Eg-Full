# 🗄️ Data model

The database is one Supabase Postgres project, fifteen tables, one `media`
storage bucket. The DDL in `frontend/web/supabase/` is the source of truth.

## Tables at a glance

| Group | Tables |
| --- | --- |
| Catalogue | `rooms`, `tours`, `tour_itinerary`, `tour_gallery`, `fee_groups`, `fee_items`, `gallery`, `blog_posts`, `site_settings` |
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
    rooms {
        bigint id PK
        text name
        numeric price
        boolean active
    }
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
    booking_requests {
        bigint id PK
        text name
        date check_in
        date check_out
        text status
    }
    contact_messages {
        bigint id PK
        text name
        text message
    }
    tour_requests {
        bigint id PK
        text tour_name
        date preferred_date
    }
    airport_pickups {
        bigint id PK
        text flight_number
        timestamptz pickup_at
    }
    gallery {
        bigint id PK
        text url
        text category
    }
    site_settings {
        text key PK
        jsonb value
    }
```

The four request tables are deliberately standalone: a form submission must
never depend on a catalogue row still existing.

## Files, in the order you apply them

| File | What it does |
| --- | --- |
| `frontend/web/supabase/schema.sql` | the fifteen tables, indexes, triggers |
| `frontend/web/supabase/complete-setup.sql` | schema + RLS + policies in one pass, for a fresh project |
| `frontend/web/supabase/migration.sql` | the incremental fixes applied to the live project after the first setup |
| `frontend/web/supabase/seed.sql` | the catalogue: rooms, 11 tours with itineraries, fees, gallery, settings |

`scripts/apply-full-migration.mjs` runs a file against the project over the
session pooler when you have the database password; `scripts/test-db-connection.mjs`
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
