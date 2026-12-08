<div align="center">

<img src="frontend/web/public/images/1c76110e3757dac2f674c7be0dcdade0.webp" width="140" alt="Dahab Hostel logo">

# Dahab Hostel Cairo

**The public site, the API and the dashboard behind [dahabhostel.com](https://dahabhostel.com).**

[![CI](https://github.com/AqarCode-Company/DahabHostel-Eg-Full/actions/workflows/ci.yml/badge.svg)](https://github.com/AqarCode-Company/DahabHostel-Eg-Full/actions/workflows/ci.yml)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com)
[![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS 3.4](https://img.shields.io/badge/Tailwind-3.4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_17-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[Quick start](#-quick-start) · [Layout](#-repository-layout) · [Docs](#-documentation) · [Contributing](CONTRIBUTING.md)

<img src="docs/assets/dunes.svg" width="720" alt="">

</div>

---

## What this is

One repository, three deployables and one database:

| Piece | Lives in | Runs on |
| --- | --- | --- |
| 🖥️ Public site: Next.js 15, four locales, tours, rooms and the booking forms | `frontend/web/` | Vercel (Root Directory = `frontend/web`) |
| ⚙️ API: ASP.NET Core 10, EF Core over the same Postgres | `backend/` | any .NET 10 host (see [deployment](docs/deployment.md)) |
| 📊 Dashboard: the Angular admin app | `frontend/dashboard/` | static host, calls the API |
| 🗄️ Database, storage and auth | Supabase project | Supabase free tier |

```mermaid
flowchart LR
    visitor["Visitor"] --> web["Next.js site<br/>frontend/web"]
    staff["Staff"] --> dash["Angular dashboard<br/>frontend/dashboard"]
    web -->|"reads catalogue, posts forms"| db[("Supabase Postgres<br/>15 tables + RLS")]
    dash -->|"JWT bearer"| api["ASP.NET Core API<br/>backend"]
    api -->|"EF Core + Npgsql"| db
    web --> storage[("Supabase Storage<br/>media bucket")]
```

The admin screens used to live inside the Next.js app. They were removed and are being rebuilt in Angular against the API; the behaviour they must reproduce is written down in [`docs/dashboard-spec.md`](docs/dashboard-spec.md).

## 🚀 Quick start

```bash
git clone https://github.com/AqarCode-Company/DahabHostel-Eg-Full.git
cd DahabHostel-Eg-Full/frontend/web
pnpm install && cp .env.example .env.local   # fill in the Supabase values
pnpm dev                                     # http://localhost:3000
```

The API needs the .NET 10 SDK:

```bash
cd backend
dotnet run --project src/DahabHostel.Api     # http://localhost:5084
```

Every variable, command and convention is in [docs/development.md](docs/development.md).

## 📁 Repository layout

```text
DahabHostel-Eg-Full/
├── frontend/
│   ├── web/          # Next.js 15 site: app/, messages/, supabase/, drizzle/, scripts/
│   └── dashboard/    # Angular admin app drops in here
├── backend/          # ASP.NET Core solution: src/ (4 projects) + tests/ (4 projects)
├── docs/             # architecture, decisions, data model, API, development, deployment
├── .github/          # CI, Dependabot, issue and PR templates
├── CONTRIBUTING.md   # branch, commit and review conventions
├── SECURITY.md       # how to report a vulnerability
└── README.md         # ← you are here
```

## 📚 Documentation

| Doc | Read it when you want to… |
| --- | --- |
| [docs/README.md](docs/README.md) | see the whole documentation map |
| [Architecture](docs/architecture.md) | understand the pieces, the layers and the request flow |
| [Decisions](docs/decisions.md) | know why it is built this way |
| [Data model](docs/data-model.md) | work with the tables, relationships and RLS |
| [API](docs/api.md) | call the API or change a route |
| [Development](docs/development.md) | set up locally, run the gates, follow the conventions |
| [Deployment](docs/deployment.md) | ship it, or roll it back |
| [Dashboard spec](docs/dashboard-spec.md) | rebuild an admin screen in Angular |

## 🤝 Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and
[SECURITY.md](SECURITY.md) before reporting anything sensitive.

## 📄 License

MIT, see [LICENSE](LICENSE).

<div align="center"><sub>Built in Downtown Cairo · <a href="https://dahabhostel.com">dahabhostel.com</a></sub></div>
