# 🧪 Testing

What is covered, what is not, how to run it, and what to write next. The numbers
are from an actual run on 2026-12-08.

## The state of it

| Surface | Tests | Runner | Runs in CI |
| --- | --- | --- | --- |
| `backend` Domain | 16 | xUnit 2.9.2 | yes |
| `backend` Application | 23 | xUnit, in-memory stores | yes |
| `backend` Api | 8 | xUnit + `WebApplicationFactory` | yes |
| `frontend/web` | **0** | none installed | no |
| Database / RLS | 0 | — | no |
| Accessibility | 0 | — | no |

Total backend: **47 tests, all passing**, in about 6 seconds, with no database
required.

```bash
cd backend
dotnet build DahabHostel.sln        # 0 warnings, 0 errors
dotnet test DahabHostel.sln         # 47 passed
```

The run prints a benign warning per project: `VSTEST_ARTIFACTS_DIRECTORY
environment variable was not found … outdated Microsoft.NET.Test.Sdk`. It does not
affect the result; raising `Microsoft.NET.Test.Sdk` past 17.12.0 clears it.

## How the backend tests are built

- `tests/DahabHostel.TestSupport/Fakes.cs` supplies in-memory implementations of
  the store interfaces plus a fixed `IClock`. This is why the suite needs no
  Postgres, and it is the reason the store-interface pattern in
  [design-patterns](design-patterns.md) earns its keep.
- `tests/DahabHostel.Api.Tests/ApiFactory.cs` hosts the real pipeline with
  `WebApplicationFactory` and swaps in the fakes; the tests assert status codes
  and bodies over HTTP.
- Style: `Method_scenario_expectation`, one assertion per fact where possible,
  expression-bodied single-line facts for pure rules. Follow it.

```csharp
[Fact]
public void Checkout_before_checkin_is_refused() =>
    Assert.False(BookingPeriod.IsValid(new DateOnly(2026, 3, 4), new DateOnly(2026, 3, 1)));
```

## What is covered, honestly

Domain (16): `BookingPeriod` (check-out after check-in, same-day refusal, missing
dates allowed because the form is an enquiry) and `ProfileRolePolicy` (who may
change a role, never the last admin).

Application (23): request submission for all four forms including the honeypot and
validation, the profile service's role rules, settings, and the request inbox.

Api (8): `/health`, the public tour list without a token, a 401 without a token on
the admin surface, a 403 for a signed-in non-admin, and the four `POST` routes'
status codes.

Not covered: every EF Core query (`Ef*Store` is exercised only through the fakes),
the `ResultMapping` branches, CORS, the JWKS path of the JWT validation, and
anything on the site.

## What to add next, in order

1. **A test for `ResultMapping`.** Three branches, three facts, no infrastructure.
2. **A test per `Ef*Store` query against a real Postgres** — optional and
   deliberately last, because it needs a database. If it is added, mark it with a
   trait so `dotnet test` stays runnable offline.
3. **A site test runner.** `vitest` plus `@testing-library/react` for three things
   that are cheap and catch real regressions: `generateSEO` output (canonical and
   `hreflang` once it exists), `check-locales` as a proper test rather than a
   script that nobody runs, and the form's validation schema once it exists.
4. **A locale parity test that CI actually runs.** Today `pnpm i18n:check` fails on
   `main` (it expects an `admin` namespace that no longer exists) and CI does not
   invoke it, so a missing Arabic key can merge.
5. **An accessibility smoke check.** `eslint-plugin-jsx-a11y` in
   `.eslintrc.json` costs nothing and catches unlabelled inputs — of which the two
   forms have several today.

## Rules for new tests

- A bug fix gets a test that fails before the fix. If it cannot be tested, say why
  in the pull request.
- Test the rule, not the framework: `BookingPeriod` style, not "does ASP.NET route
  my URL".
- One behaviour per test; the name says the behaviour and the expected outcome.
- No sleeps, no network, no real clock. `IClock` exists for this.
- A test that needs Postgres is a separate project or a trait, never a silent
  dependency of `dotnet test`.
- Do not assert on log output or on exception messages that are not part of the
  contract.

## What "green" means here

`pnpm typecheck`, `pnpm build`, `dotnet build`, `dotnet test`. That is the CI set
and it is not the whole gate. `pnpm lint` and `pnpm i18n:check` are documented as
gates but are not in CI; run them by hand before a pull request and treat a
warning as something to fix or to explain. See [maintainability](maintainability.md#the-review-checklist).
