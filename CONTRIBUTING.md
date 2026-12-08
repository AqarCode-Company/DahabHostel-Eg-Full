# 🤝 Contributing

The process for changing this repository. Setup, commands and code conventions
live in [docs/development.md](docs/development.md); this file covers the flow
around them.

## Branch and commit

Branch from `main`, one subject per branch:

| Prefix | Use for |
| --- | --- |
| `feat/` | a feature, a page, an endpoint |
| `fix/` | a bug fix |
| `docs/` | documentation only |
| `perf/` | performance work |
| `refactor/` | behaviour-preserving change |
| `chore/` | tooling, dependencies, CI |

Commits follow [Conventional Commits](https://www.conventionalcommits.org):
`feat: add language switcher to the header`, `fix: correct the sitemap host`.
Imperative, lowercase, no trailing period. The body says *why*; the diff says
what.

## The gates

CI runs these and a red build blocks the merge. Run them locally first:

```bash
cd frontend/web && pnpm typecheck && pnpm build
cd backend && dotnet build DahabHostel.sln && dotnet test DahabHostel.sln
```

Add `pnpm i18n:check` when you touch `messages/`.

## What a pull request must carry

The template asks for it; this is the reasoning:

- **A summary of the change and why.** Link the issue it closes.
- **Screenshots for anything visual**, light and dark, and in `ar` as well as
  `en` if the layout is affected. Arabic is RTL; a change that only looks right
  in English is not done.
- **The docs it invalidates, updated in the same pull request.** A new route, a
  new environment variable or a moved folder is a documentation change.
- **No secrets.** `.env.local`, `.env`, service-role keys and tokens never enter
  the history; if one lands, rotate it, do not just delete the file.

## Translations

`en` is the source of truth. Add the key there first, then `ar`, `fr`, `es`
(`pnpm i18n:check` fails on a missing key). Keep placeholders (`{count}`,
`{name}`) intact. Never hard-code user-facing text in a component.

## Images

Add to `frontend/web/public/images/`, then `pnpm images:optimize` (WebP at the
original resolution). Nothing over 300 KB goes in.

## Reviews and merges

- Reviews are about correctness and scope; style is settled by the linter and
  the conventions in [docs/development.md](docs/development.md).
- Merges are merge commits. The repository does not squash.
- A backend-only change still triggers a Vercel rebuild; that is expected.

## Documentation

Every fact has exactly one home. Before adding a paragraph, check
[docs/README.md](docs/README.md) for the file that already owns the subject and
extend it there instead of repeating it.

## Security

Never report a vulnerability in a public issue: [SECURITY.md](SECURITY.md).
