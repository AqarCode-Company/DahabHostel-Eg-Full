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

Outside this folder:

- [`../README.md`](../README.md) — what the project is and how to start it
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
