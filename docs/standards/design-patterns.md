# 🧩 Design patterns

The patterns this codebase uses, the ones it should adopt, and the ones it should
not. Every example names a real file.

## Patterns in use, and why they work here

### Result and AppError instead of exceptions

`Application/Common/Result.cs` and `AppError.cs`. A use case returns
`Result` or `Result<T>`; a failure carries an `AppErrorKind` (`Validation`,
`NotFound`, `Conflict`). `Api/Http/ResultMapping.cs` is the only place that turns
one into an HTTP response.

```csharp
// Application — knows nothing about HTTP
if (!BookingPeriod.IsValid(request.CheckIn, request.CheckOut))
{
    return Result.Fail(AppError.Invalid("checkOut", "Check-out must be after check-in."));
}
```

Use it for expected failures. Throw for programmer errors. Do not add an
`AppErrorKind` without adding its branch in `ResultMapping`, or it silently
becomes a `400`.

### Store interfaces with implementations in Infrastructure

`Application/Abstractions/I*Store.cs` declares what a use case needs;
`Infrastructure/Persistence/Ef*Store.cs` implements it. This is what lets the
suite run 47 tests with no database: `tests/DahabHostel.TestSupport/Fakes.cs`
supplies in-memory stores.

The interface lives in `Application`, next to the use cases that use it, not in
`Infrastructure`. One interface per aggregate, not per query.

### Dependency injection at the composition root

`Program.cs` registers the use cases; `Infrastructure/DependencyInjection.cs`
registers the stores, the `DbContext` and the clock. Services are `AddScoped`;
`IClock` is a singleton returning UTC.

`AddInfrastructureCore` exists so tests can swap the provider for an in-memory
database, and the API tests run the real pipeline through
`WebApplicationFactory`. Keep that split: a test that needs Postgres will not be
run.

### Thin endpoints, one DTO per use case

`Endpoints/*.cs` map route to call to result and hold no logic.
`BookingRequestDto`, `RoleChangeDto` and `ActiveToggleDto` live with their area.
A DTO is not a domain entity: the endpoint trims and maps, the use case validates.

### A policy handler for authorisation

`Api/Auth/AdminAuthorization.cs`: a `RequireAuthorization("Admin")` group plus an
`AuthorizationHandler` that asks `IProfileStore.IsAdminAsync` for
`profiles.role = 'admin'` — the same column the RLS policies use, so the API and
the database cannot disagree about who is an admin. A new admin route joins the
existing `/api/v1/admin` group; never hand-roll a role check inside an endpoint.

### Pure rules in Domain

`Domain/Requests/BookingPeriod.cs` and `Domain/Profiles/ProfileRolePolicy.cs` are
static, side-effect free and tested without infrastructure. A rule two layers need
belongs here, not in a service.

### Honeypot on public writes

Both the API (`PublicEndpoints.Honeypot`) and the site forms use a hidden field a
human never fills. A filled one returns success and stores nothing: a `202` in the
API, a success state in the form. Keep the shape — reject quietly, do not tell a
bot what it did wrong.

### Server components by default, client components at the leaves

Pages are async server components; 24 files carry `"use client"`. A client
component is a leaf that owns state or an event handler. Do not mark a page
`"use client"` to reach a hook — move the hook into a child.

### Factory functions for metadata

`app/_lib/seo.ts` returns a `Metadata` object from a small props shape;
`generateOrganizationSchema` and `generateBreadcrumbSchema` return plain objects
rendered by `app/_components/shared/json-ld.tsx`. A new page calls the factory
rather than writing metadata inline. See [seo](seo.md) for the canonical trap in
that factory.

## Patterns to adopt

### Schema validation for forms

`zod` and `react-hook-form` are dependencies and neither is used by the forms.
`request-form.tsx` and `contact-form.tsx` hold a `Record<string, string>` in
`useState`, validate with the `required` attribute and a manual `if`, and post to
Supabase through `as any`. One zod schema per form, shared with the API's
`RequestValidation` semantics, removes the `as any` and the two implementations
that will drift apart.

### One fetch boundary for the site

Either the site reads `app/_data` (today) or it reads the API, not both. If the
API becomes the read surface, wrap it in one module (`app/_lib/api.ts`) so no page
calls `fetch` directly.

### Idempotent write endpoints

A booking form posted twice creates two rows today. When the writes move to the
API, accept a client-generated request id and de-duplicate on it. See
[reliability](reliability.md#idempotency).

## Patterns to avoid

| Pattern | Where it happens | What to do |
| --- | --- | --- |
| `as any` to reach an untyped table name | `request-form.tsx:55` and `contact-form.tsx:22`, `supabase.from(...) as any` | type the table name against `Database["public"]["Tables"]`, or split into three typed calls |
| Two sources for one list | `app/_config/navigation.ts` and `app/_data/site.ts` both export `mainNav` and `footerNav`; the header uses neither | one source, or delete both |
| Dead infrastructure | `utils/supabase/queries.ts`, `app/_components/ui/*` | delete it, or wire it up in the same pull request |
| A prop that switches whole layouts | `RequestForm` takes `kind` and switches table, copy and fields | three components over one switch, once the schema exists |
| Catching and continuing | `request-form.tsx` logs the Supabase error to the console and shows a generic message | surface the failure; keep the honeypot's quiet path separate |
| An abstraction with one caller | none today | keep it that way |

## Where the repo breaks these rules

- `EfRequestStore.PageAsync` repeats the same paging projection four times with
  17-argument `RequestRow` constructors. A named projection per request kind would
  read better and remove the positional mistakes that 17 nulls invite.
- `DahabHostelDbContext` documents its DDL as living in `../db`; it lives in
  `frontend/web/supabase/`.
- The API has no exception handler middleware, so an unhandled exception returns
  the developer stack-trace page in Development and a bare 500 in Production. See
  [reliability](reliability.md).
