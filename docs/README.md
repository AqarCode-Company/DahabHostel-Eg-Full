# 📚 Documentation

One fact, one home. Each document below owns a subject; the others link to it.

| Doc | Owns | Read it when you want to… |
| --- | --- | --- |
| [architecture.md](architecture.md) | the shape: pieces, layers, request flow, security model | understand how the system fits together |
| [decisions.md](decisions.md) | the why: the choices that are hard to reverse | know why something is the way it is |
| [data-model.md](data-model.md) | tables, relationships, seeds, RLS | change or query the database |
| [api.md](api.md) | every HTTP route, its auth and its errors | call the API or change a route |
| [development.md](development.md) | setup, environment variables, commands, tests, conventions | work on the code |
| [deployment.md](deployment.md) | CI, hosting, environments, release and rollback | ship it |
| [dashboard-spec.md](dashboard-spec.md) | the admin screens, screen by screen | rebuild one in Angular |

## How work is done

[`standards/`](standards/) holds the engineering playbook: one file per subject,
each self-contained. [`../AGENTS.md`](../AGENTS.md) is the index that says which
file to read for what, and carries the traps that bite on the first day.

| File | Owns |
| --- | --- |
| [standards/architecture.md](standards/architecture.md) | boundaries, layers, where a new page or endpoint belongs |
| [standards/structure.md](standards/structure.md) | folder layout per app, import rules |
| [standards/organization-and-splitting.md](standards/organization-and-splitting.md) | how things are divided, when to split, naming |
| [standards/design-patterns.md](standards/design-patterns.md) | the patterns in use and the ones to avoid |
| [standards/styling-and-design-tokens.md](standards/styling-and-design-tokens.md) | the real token values, spacing, dark mode, RTL |
| [standards/components.md](standards/components.md) | the component folders, composition rules |
| [standards/seo.md](standards/seo.md) | metadata, canonical, hreflang, sitemap, structured data |
| [standards/accessibility.md](standards/accessibility.md) | contrast, labels, keyboard, RTL |
| [standards/performance.md](standards/performance.md) | measured bundle sizes, images, fonts, budgets |
| [standards/scalability.md](standards/scalability.md) | what breaks first and in what order |
| [standards/reliability.md](standards/reliability.md) | failure modes, health, retries, idempotency, logging |
| [standards/maintainability.md](standards/maintainability.md) | naming, size, dead code, dependencies, review checklist |
| [standards/testing.md](standards/testing.md) | what is covered, what to add next, how to run it |

Outside this folder:

- [`../README.md`](../README.md) — what the project is and how to start it
- [`../AGENTS.md`](../AGENTS.md) — the first file any agent reads: traps and the standards index
- [`../CONTRIBUTING.md`](../CONTRIBUTING.md) — branch, commit and review process
- [`../SECURITY.md`](../SECURITY.md) — reporting a vulnerability
- [`../backend/README.md`](../backend/README.md) — the API solution on its own terms
- [`../frontend/web/README.md`](../frontend/web/README.md) — the site on its own terms
- [`../frontend/dashboard/README.md`](../frontend/dashboard/README.md) — the dashboard drop-in guide

## Reading order for a newcomer

1. [README](../README.md) to run the site locally.
2. [architecture.md](architecture.md) for the map.
3. [development.md](development.md) for the day-to-day loop.
4. [deployment.md](deployment.md) for what happens when a pull request merges.
