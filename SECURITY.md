# 🔐 Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| `main` (latest) | ✅ |
| the newest tag of a major line | ✅ |
| older commits and forks | ❌ |

Fixes land on `main` and ship with the next deployment.

## Reporting a vulnerability

**Do not open a public issue.** Report privately:

- **GitHub Security Advisories** —
  [Report a vulnerability](https://github.com/AqarCode-Company/DahabHostel-Eg-Full/security/advisories/new)
  (preferred: private and encrypted)
- **Email** — the maintainer, through their
  [GitHub profile](https://github.com/AqarCode-Company)

Please include what the issue is and its impact, the steps to reproduce (URLs,
payloads), the affected route and locale, and any fix you have in mind.

## What to expect

| Stage | Target |
| --- | --- |
| Acknowledgement | ≤ 48 hours |
| Initial assessment | ≤ 5 working days |
| Fix or mitigation plan | ≤ 14 days for high or critical |
| Public disclosure | coordinated with you after the fix ships |

## Scope

In scope:

- The site in `frontend/web/`: XSS, CSRF, injection, session and auth issues,
  IDOR, open redirects, rate-limit bypass.
- The API in `backend/`: authentication and authorisation bypass, the `Admin`
  policy, injection through filters or paging, CORS misconfiguration.
- Supabase RLS policies and the storage bucket's access rules.
- The dependency trees of both applications.

Out of scope:

- Social engineering, physical access, denial of service.
- Vulnerabilities in Supabase or the hosting provider themselves.
- Issues that need root on a developer machine.
- A missing header with no demonstrated exploit.

## How the system is meant to be secure

The model, in one page: [docs/architecture.md](docs/architecture.md#security-model).
The short version:

- **Auth** is Supabase Auth. The API validates the bearer token, then requires
  `profiles.role = 'admin'` for the admin surface, the same column the RLS
  policies read.
- **RLS** lets the anon key `INSERT` the four request tables and read the
  published catalogue, nothing else. The service-role key exists only in the
  API's configuration.
- **Headers** (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`) are set for every response in
  `frontend/web/next.config.js`.
- **Supply chain**: pnpm `minimumReleaseAge: 1440` plus an explicit `allowBuilds`
  list in `frontend/web/pnpm-workspace.yaml`; Dependabot watches both ecosystems.
- **Secrets** live in environment variables only. `.env.example` documents the
  keys with placeholder values; the real files are git-ignored.
- **Everything is self-hosted**: no runtime call to a third-party origin, no
  third-party badge or font service in the site.

If you find a gap in any of the above, that is a valid report.
