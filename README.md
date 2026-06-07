<div align="center">

# Doconnect UI

A polished, open-source **tele-consultation platform frontend** — patient, doctor, and admin portals, public marketing site, consultation room, AI-assisted workflows, and MFA.

Built with **Angular 19** · **Tailwind CSS** · **API-ready data layer**

<br>

<!-- Tech -->
[![Angular](https://img.shields.io/badge/Angular-19-DD0031?logo=angular&logoColor=white)](https://angular.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](docs/DOCKER.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

<br>

<!-- Quality -->
[![CI](https://github.com/switchcodes/doconnect-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/switchcodes/doconnect-ui/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/switchcodes/doconnect-ui/graph/badge.svg)](https://codecov.io/gh/switchcodes/doconnect-ui)
[![Tests](https://img.shields.io/badge/tests-79_passing-success)](docs/TESTING.md)
[![Coverage](https://img.shields.io/badge/coverage-79%25_lines-brightgreen)](docs/TESTING.md)

<br>

<!-- Features -->
[![API Ready](https://img.shields.io/badge/Data_Layer-API_Ready-brightgreen)](docs/API.md)
[![Mock Demo](https://img.shields.io/badge/Demo-No_Backend-orange)](docs/DOCKER.md)
[![MFA / 2FA](https://img.shields.io/badge/Security-MFA_2FA-blue)](docs/ARCHITECTURE.md)
[![Light / Dark](https://img.shields.io/badge/Theme-Light_%2F_Dark-6366f1)](docs/THEME.md)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](docs/CONTRIBUTING.md)

<br>

[**Get Started**](#get-started) ·
[**Docker**](#docker) ·
[**Testing**](#testing) ·
[**Architecture**](#architecture) ·
[**Docs**](#documentation) ·
[**Contributing**](docs/CONTRIBUTING.md)

</div>

---

## Overview

Doconnect UI is a **production-grade Angular frontend** for telehealth. Clone the repo, run one command, and explore the full platform — no backend, no Node install (with Docker).

| Portal | Routes | Highlights |
|:-------|:-------|:-------------|
| Public | `/` · `/find-doctors` · `/doctors/:id` | Marketing, search, blogs |
| Patient | `/patient/*` | 5-step booking, appointments, MFA |
| Doctor | `/doctor/*` | Availability, bookings, blog editor |
| Admin | `/admin/*` | KPIs, signups, payouts, 2FA policy |
| Consultation | `/consultation/:id/*` | Video room UI, AI copilot |

---

## Get started

### Docker — recommended

The fastest way to run the demo. Requires [Docker](https://docs.docker.com/get-docker/) only.

```bash
git clone https://github.com/switchcodes/doconnect-ui.git
cd doconnect-ui
docker compose up --build
```

Open **http://localhost:4200**

```bash
docker compose up --build -d   # run in background
docker compose down            # stop
```

📖 Details: **[docs/DOCKER.md](docs/DOCKER.md)**

### Local development

Requires **Node.js 20+** and npm.

```bash
git clone https://github.com/switchcodes/doconnect-ui.git
cd doconnect-ui
npm install
npm start
```

Open **http://localhost:4200**

---

## Demo accounts

Use quick-login buttons on the sign-in page, or:

| Role | Email | Password |
|:-----|:------|:---------|
| Patient | `patient@demo.com` | `demo1234` |
| Doctor | `doctor@demo.com` | `demo1234` |
| Admin | `admin@demo.com` | `demo1234` |

---

## What's included

| Capability | Description |
|:-----------|:------------|
| Booking wizard | 5-step flow — slot, details, preview, payment, confirmation |
| Consultation room | Video UI mock, notes, timer alerts |
| AI assist | Doctor matcher, prep panel, document summary, copilot (mock layer) |
| MFA / 2FA | Per-user settings + admin platform policy |
| Theme system | Central tokens, light/dark mode on every portal |
| Admin analytics | Charts, KPIs, audit log |
| API-ready layer | Swap mock data for REST with one environment flag |

```
  PUBLIC SITE ──► PATIENT / DOCTOR / ADMIN portals ──► CONSULTATION room
```

---

## Docker

Multi-stage image: **Node 20** builds the app, **nginx** serves it.

```
┌─────────────┐     docker compose up --build     ┌──────────────┐
│  Your machine│ ───────────────────────────────► │  :4200 → :80 │
│  git clone  │                                   │  nginx + SPA │
└─────────────┘                                   └──────────────┘
```

| Command | Description |
|:--------|:------------|
| `docker compose up --build` | Build and run |
| `docker compose up --build -d` | Run detached |
| `docker compose down` | Stop container |
| `npm run docker:up` | npm script alias |
| `npm run docker:build` | Build image only |

The container uses `environment.docker.ts` — optimised production build with **mock data enabled**, so all portals work out of the box.

---

## Testing

**79 unit tests** · **~79% line coverage** on auth, API layer, guards, MFA, and data facades.

| Command | Description |
|:--------|:------------|
| `npm test` | Watch mode (local dev) |
| `npm run test:ci` | Headless + coverage (same as CI) |
| `npm run test:coverage` | Coverage report → `coverage/doconnect-ui/index.html` |

**Stack:** Karma + Jasmine · `HttpTestingController` · Codecov in CI

| Area | Covered by |
|:-----|:-----------|
| Auth & security | `auth.service`, `auth.guard`, `mfa-settings`, MFA panel |
| API layer | `api-client`, interceptors, `token-storage` |
| Validation | `json-guard`, `model-guards`, `http-params` |
| Data facades | `doctor-data`, `booking-data` services |

📖 Full guide: **[docs/TESTING.md](docs/TESTING.md)**

---

## Architecture

```
src/app/
├── core/           api · data layer · models · services · guards
├── shared/         reusable UI components (30+)
└── features/       auth · public · patient · doctor · admin · consultation
```

Lazy-loaded routes · standalone components · facade services over mock/HTTP sources.

```mermaid
flowchart LR
  UI[Feature pages] --> Facade[Data services]
  Facade --> Mock[Mock sources]
  Facade --> HTTP[HTTP sources]
  HTTP --> API[REST backend]
```

📖 **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** · **[docs/API.md](docs/API.md)** · **[docs/THEME.md](docs/THEME.md)**

### API-ready in one flag

```typescript
// src/environments/environment.ts
useMockData: true,   // false → real REST API
apiBaseUrl: '/api/v1',
```

---

## Development scripts

| Script | Description |
|:-------|:------------|
| `npm start` | Dev server (`:4200`) |
| `npm run build` | Production build |
| `npm test` | Unit tests (watch) |
| `npm run test:ci` | Tests + coverage |
| `npm run docker:up` | Docker compose up --build |
| `npm run docker:down` | Docker compose down |

---

## Documentation

| Guide | Topics |
|:------|:-------|
| [DOCKER.md](docs/DOCKER.md) | Container setup, ports, API config |
| [TESTING.md](docs/TESTING.md) | Unit tests, coverage, patterns |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Structure, diagrams, data flow |
| [API.md](docs/API.md) | Backend integration |
| [THEME.md](docs/THEME.md) | Design system, retheming |
| [CONTRIBUTING.md](docs/CONTRIBUTING.md) | PR workflow, conventions |

Also: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · [SECURITY.md](SECURITY.md) · [LICENSE](LICENSE)

---

## Contributing

Contributions welcome — features, fixes, docs, and tests.

1. Fork the repository
2. Create a branch (`feat/my-feature`)
3. Run `npm run test:ci` and `docker compose build`
4. Open a pull request

See **[docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)** for conventions.

---

## License

[MIT License](LICENSE) — free to use, modify, and distribute.

---

<div align="center">

**Doconnect UI** — built for the open-source community

</div>
