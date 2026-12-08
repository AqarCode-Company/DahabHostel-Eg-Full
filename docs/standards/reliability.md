# 🛟 Reliability

How this system fails, how it is supposed to fail, and what is missing. The
current state is honest rather than aspirational: this repository has no error
tracker, no rate limit and no exception handler.

## Failure modes, and what actually happens

| Failure | What the system does today | What it should do |
| --- | --- | --- |
| Supabase project paused (free tier pauses after about a week idle) | first page render is slow; API calls throw; the browser form shows the generic error text | the health endpoint reports the dependency, the dashboard shows "database waking", the site's static pages keep serving |
| Supabase env vars missing on the site | **every route returns 500** — `middleware.ts` throws "Your project's URL and Key are required to create a Supabase client" | the middleware skips the auth refresh when there is no session cookie or no config, and the page renders from `app/_data` |
| Postgres unreachable from the API | EF Core retries 3× with up to 5 s delay (`EnableRetryOnFailure`), then the exception escapes to the default handler | a `ProblemDetails` 503 with a log line, and `/health` reflecting it |
| Unhandled exception in an endpoint | no `UseExceptionHandler`, so Production returns a bare 500 with no body and no correlation id | one exception middleware, one logged line per failure, a stable error shape |
| A visitor submits the booking form twice | two rows in `booking_requests` | one row, keyed by a client-generated id |
| A bot fills the forms | honeypot returns a quiet success (API `202`, form success state) and stores nothing | same, plus a rate limit |
| Vercel deploy of a bad commit | `main` is broken until a revert or a promotion of the previous deployment | rollback is documented in `docs/deployment.md` and takes one click |
| API host sleeps (Render free, ~50 s cold start) | first request after idle takes about a minute | the dashboard shows a loading state, not an error |

## What is in place

### A health endpoint that answers

`GET /health` (outside `/api/v1`) returns
`{"status":"ok","service":"dahabhostel-api"}`. It is the documented probe for
every host in `docs/deployment.md`.

**It does not check the database.** A paused or unreachable Postgres leaves
`/health` returning 200, so an uptime monitor reports green while every real
request fails. The cheapest fix that makes it honest:

```csharp
app.MapGet("/health", async (DahabHostelDbContext db, CancellationToken ct) =>
    await db.Database.CanConnectAsync(ct)
        ? Results.Ok(new { status = "ok", service = "dahabhostel-api" })
        : Results.Json(new { status = "degraded", service = "dahabhostel-api" },
                       statusCode: StatusCodes.Status503ServiceUnavailable));
```

If that is too heavy for a probe, keep `/health` cheap and add `/health/ready`
that does the check. Do not leave the current one pretending.

### Retries at the database layer

`Infrastructure/DependencyInjection.cs`:

```csharp
npgsql.EnableRetryOnFailure(maxRetryCount: 3, maxRetryDelay: TimeSpan.FromSeconds(5));
npgsql.CommandTimeout(30);
```

Retries cover transient connection failures. They do **not** cover a paused
project (the retries burn 3 attempts in about 15 s and then fail) and they do not
make a write idempotent.

### One place that maps errors to status codes

`Api/Http/ResultMapping.cs`: `NotFound → 404`, `Conflict → 409`,
everything else → `ValidationProblem` 400. Endpoints return `Results` from a
`Result`, so the mapping is consistent. Add a new `AppErrorKind` and this switch
is the only file that needs the new branch.

### Failures the user can see

- Site: `app/[locale]/error.tsx`, `app/global-error.tsx`, `app/[locale]/not-found.tsx`
  and `app/not-found.tsx` all exist, and the last two render `RecoveryScreen`.
- Forms: an error state with a message that points at the hostel's email address.
- API: `ValidationProblem` bodies carry per-field messages that the dashboard can
  show.

### Authorisation that cannot drift

The `Admin` policy asks `profiles.role = 'admin'` through `IProfileStore`, the same
column the RLS policies read. A token that is valid but not an admin gets 403, and
the client cannot talk its way past it.

## What is missing, in priority order

### 1. An exception handler and a log line per failure

`Program.cs` has no `app.UseExceptionHandler(...)`. Add one middleware that logs
the exception with a correlation id and returns
`ProblemDetails` with `500`. Without it, a production failure leaves nothing to
read except the host's stdout, and no way to connect a user's report to a stack
trace.

### 2. Rate limiting on the four public writes

`POST /api/v1/{contact,tour-requests,bookings,airport-pickups}` and the browser's
direct Supabase inserts have no limit. ASP.NET Core has `AddRateLimiter` built in;
a fixed window per IP on the four routes is a few lines. On the Supabase side, the
RLS policy is the only guard, so a browser-side loop is unlimited.

### 3. Idempotency

A form post is not idempotent: the same visitor clicking twice, or a retry after a
timeout, creates a second row. Two changes, together:

- The client generates a `request_id` (UUID) once per form render and sends it.
- The table gets a unique index on `request_id`, and the insert treats a conflict
  as success.

Until that exists, do not describe the forms as safe to retry.

### 4. A structured log line for each request that matters

Today: default `Microsoft.Extensions.Logging` at `Information`, with
`Microsoft.AspNetCore: Warning`. There is no request log, no user id, no
correlation id, no timing. At minimum, log one line per write (kind, id, outcome)
and one per 5xx. Do not log form bodies — they contain names and emails.

### 5. A timeout on the site's Supabase calls

The browser client uses default fetch behaviour, so a paused project means a
request that hangs until the browser gives up. A 10 s timeout with a clear message
("we could not send this, email us at …") is better than a spinner.

## Idempotency

The shape to use when the writes move to the API:

```text
POST /api/v1/bookings
{ "requestId": "b1f2…", "name": "…", … }

201 Created            first time
200 OK                 same requestId seen before, no second row
```

`requestId` is a UUID v4 generated in the browser per form render, stored with the
row, and backed by a unique index. A conflict is success, not an error.

## Deploys and rollback

`docs/deployment.md` owns the procedure; the parts that matter for reliability:

- The site rolls back by promoting the previous Vercel deployment — instant, no
  rebuild.
- The API rolls back by redeploying the previous build, or by reverting the commit
  and letting CI rebuild.
- The database has **no automatic restore on the free plan**. A schema change needs
  a hand-written reversal and an export taken first. That is the riskiest operation
  in this repository.
- A backend-only merge still rebuilds the site (no Ignored Build Step), which is
  wasted minutes rather than a failure.

## What to add to a pull request that touches failure paths

- The failure mode: what happens when the dependency is down.
- The user-visible message, in all four locales if it reaches a visitor.
- The log line, and what it contains.
- For a write: whether it is safe to retry, and why.
