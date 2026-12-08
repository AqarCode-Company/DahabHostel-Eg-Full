# 🔌 API

Two HTTP surfaces exist: the ASP.NET Core API under `/api/v1`, and one static
route in the Next.js app. The four public forms still write to Supabase
directly; that is listed at the end.

## The API

Base URL: `http://localhost:5084` in development, `/api/v1` on any host.

### Conventions

- JSON in, JSON out, `camelCase` properties.
- Auth is a Supabase access token in `Authorization: Bearer <jwt>`. The `Admin`
  group additionally requires `profiles.role = 'admin'`.
- Errors: `400` with a validation problem body, `401` missing or invalid token,
  `403` authenticated but not an admin, `404` unknown id or slug, `409` a
  conflict the domain refused (for example a role change that would remove the
  last admin).
- Paging: `?page=1&pageSize=20` on list endpoints, capped at 100.
- `GET /health` sits outside the version prefix and returns
  `{"status":"ok","service":"dahabhostel-api"}` without touching the database.
  `GET /health/ready` also checks the connection and answers `503`
  `{"status":"not-ready","database":"unreachable"}` when Postgres cannot be
  reached.

### Public routes

| Method | Route | Returns |
| --- | --- | --- |
| `GET` | `/api/v1/tours` | active tours |
| `GET` | `/api/v1/tours/{slug}` | one tour with itinerary and gallery |
| `GET` | `/api/v1/rooms` | active rooms |
| `GET` | `/api/v1/gallery` | gallery images |
| `GET` | `/api/v1/fees` | fee groups with their items |
| `GET` | `/api/v1/reviews` | approved reviews |
| `POST` | `/api/v1/contact` | `201` after storing a contact message |
| `POST` | `/api/v1/tour-requests` | `201` after storing a tour request |
| `POST` | `/api/v1/bookings` | `201` after storing a booking request |
| `POST` | `/api/v1/airport-pickups` | `201` after storing a pickup request |

The four `POST` routes are the same writes the site performs today, so the
Angular dashboard and any future client share one validation path.

```bash
curl -s localhost:5084/api/v1/tours | jq '.[0]'
curl -s -X POST localhost:5084/api/v1/bookings \
  -H 'Content-Type: application/json' \
  -d '{"name":"Sara","email":"sara@example.com","checkIn":"2026-03-01","checkOut":"2026-03-04","guests":2}'
```

### Admin routes

All under `/api/v1/admin`, all requiring the `Admin` policy.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/overview` | counts and the latest requests for the dashboard home |
| `GET` | `/analytics?days=30` | bookings per day, revenue by type |
| `GET` | `/requests/{kind}` | paged inbox; `kind` is `bookings`, `tour-requests`, `pickups` or `contacts` |
| `DELETE` | `/requests/{kind}/{id}` | remove one request |
| `GET` | `/reviews?status=pending` | paged reviews, filterable |
| `POST` | `/reviews/{id}/approve` | publish a review |
| `POST` | `/reviews/{id}/unapprove` | hide it again |
| `DELETE` | `/reviews/{id}` | delete a review |
| `GET` | `/rooms`, `/tours`, `/blog-posts`, `/gallery`, `/fees` | catalogue lists |
| `PATCH` | `/rooms/{id}/active`, `/tours/{id}/active` | show or hide a row |
| `GET` | `/settings` | all settings |
| `PUT` | `/settings/{key}` | replace one setting |
| `GET` | `/profiles` | paged users |
| `PUT` | `/profiles/{id}/role` | change a role, refuses to remove the last admin |

```bash
curl -s localhost:5084/api/v1/admin/overview -H "Authorization: Bearer $TOKEN"
```

The OpenAPI document is served at `/openapi/v1.json` in every environment, and
the Swagger UI at `/swagger` reads it. Both describe the deployment you are
looking at. The `Bearer` scheme is declared once and applied only to the
`/api/v1/admin/*` operations, so the public reads and the four form posts show
no padlock. `Swagger__Enabled=false` removes the UI and the document together.

## The Next.js route

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/contact-info` | static JSON: phone, WhatsApp, address, socials |

## Writes that bypass the API

The site's four forms insert straight into Supabase with the anon key, under
RLS. Each returns the locale-aware confirmation page rather than JSON.

| Form | Page | Table |
| --- | --- | --- |
| Contact | `/{locale}/contact` | `contact_messages` |
| Tour request | `/{locale}/tours/{slug}` | `tour_requests` |
| Booking | `/{locale}/booking` | `booking_requests` |
| Airport pickup | `/{locale}/airport-pickups` | `airport_pickups` |

Both paths apply the same honeypot rule: a filled hidden field returns a
success response and stores nothing. When the site moves its writes to the API,
these tables stop accepting anon inserts; see [decisions.md](decisions.md).

## Adding a route

1. The use case in `backend/src/DahabHostel.Application/`.
2. A store interface method, implemented in `Infrastructure`.
3. The endpoint in `Endpoints/PublicEndpoints.cs` or `Endpoints/AdminEndpoints.cs`.
4. A test in `tests/DahabHostel.Api.Tests/` for the status code, and one in
   `Application.Tests` for the rule.
5. This table.
