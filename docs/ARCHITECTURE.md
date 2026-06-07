# Architecture

Doconnect UI is a standalone Angular 19 application organised by feature domains,
with a shared design system and a swappable data layer.

## High-level overview

```mermaid
flowchart TB
  subgraph Browser
    Routes[Angular Router<br/>lazy routes]
    Features[Feature Components<br/>patient · doctor · admin · public]
    Shared[Shared UI<br/>cards · tables · tabs · AI panels]
    Facades[Data Facade Services<br/>DoctorDataService · BookingDataService …]
    DS[Data Source Contract]
    Mock[Mock Sources]
    HTTP[HTTP Sources]
    API[ApiClient + Interceptors]
    Backend[(REST API)]
  end

  Routes --> Features
  Features --> Shared
  Features --> Facades
  Facades --> DS
  DS --> Mock
  DS --> HTTP
  HTTP --> API
  API --> Backend
  Mock --> MockStore[(MockDataService)]
```

## Directory map

```
src/
├── app/
│   ├── core/                    # App-wide infrastructure
│   │   ├── api/                 # HTTP client, interceptors, endpoints
│   │   ├── data/                # Contracts, mock/http sources, facades
│   │   ├── models/              # Domain & API types
│   │   ├── services/            # Auth, theme, toast, MFA, AI assist
│   │   ├── guards/              # Route protection
│   │   └── config/              # Icons, nav, portal pages
│   ├── shared/                  # Reusable presentational components
│   │   ├── components/          # ui-card, tables, charts, AI, MFA …
│   │   └── layouts/             # Shell layouts per portal
│   └── features/                # Route-owned screens
│       ├── auth/                # Login, signup, OTP, forgot password
│       ├── public/              # Marketing site, find doctors, blogs
│       ├── patient/             # Patient portal
│       ├── doctor/              # Doctor portal
│       ├── admin/               # Admin portal
│       └── consultation/        # Video room, lobby, complete
├── environments/                # apiBaseUrl, useMockData toggle
├── theme/tokens.css             # Colour tokens (light + dark)
└── styles.css                   # ui-* component classes
```

## Layer responsibilities

| Layer | Location | Responsibility |
|-------|----------|----------------|
| **Features** | `features/*` | Page logic, forms, routing; inject facade services only |
| **Shared** | `shared/*` | Dumb/reusable UI; no direct API or mock access |
| **Facades** | `core/data/services/` | Stable API for components (`listDoctors()`, `getBooking()`) |
| **Contracts** | `core/data/contracts/` | Abstract classes defining data operations per domain |
| **Sources** | `core/data/mock/` · `http/` | Concrete implementations swapped via DI |
| **API core** | `core/api/` | Typed HTTP, auth header, error handling, JSON guards |

## Routing model

- **Lazy-loaded** feature routes reduce initial bundle size
- **Standalone components** — no NgModules
- **Auth guards** protect portal routes (`patient`, `doctor`, `admin`)
- **Consultation** is a separate shell outside portal layouts

```mermaid
flowchart LR
  Public["/  public site"]
  Auth["/auth/*"]
  Patient["/patient/*"]
  Doctor["/doctor/*"]
  Admin["/admin/*"]
  Consult["/consultation/:id/*"]

  Public --> Auth
  Auth --> Patient
  Auth --> Doctor
  Auth --> Admin
  Patient --> Consult
  Doctor --> Consult
```

## Data flow (mock vs API)

```mermaid
sequenceDiagram
  participant C as Component
  participant F as DoctorDataService
  participant T as DI Token
  participant M as MockDoctorDataSource
  participant H as HttpDoctorDataSource
  participant A as ApiClient

  C->>F: listDoctors(filters)
  F->>T: inject DOCTOR_DATA_SOURCE
  alt useMockData = true
    T-->>M: MockDoctorDataSource
    M-->>F: Observable Doctor[]
  else useMockData = false
    T-->>H: HttpDoctorDataSource
    H->>A: GET /doctors
    A-->>H: { data: Doctor[] }
    H-->>F: Observable Doctor[]
  end
  F-->>C: Observable Doctor[]
```

Provider wiring lives in `core/data/providers/data.providers.ts` and is
registered once in `app.config.ts`.

## Cross-cutting services

| Service | Purpose |
|---------|---------|
| `AuthService` | Demo login, session, MFA pending state |
| `ThemeService` | Light/dark mode via `data-theme` attribute |
| `MfaSettingsService` | Per-user 2FA settings (localStorage demo) |
| `ToastService` | Global notifications |
| `AiAssistService` | Mock AI features (matcher, copilot, summaries) |

## Design principles

1. **No inline styles** — Tailwind utilities + central `ui-*` classes only
2. **Inject facades, not mocks** — components stay API-ready
3. **Single theme source** — `tokens.css` + `styles.css`
4. **Standalone + signals** — modern Angular patterns throughout

## Related docs

- [API integration guide](./API.md)
- [Theme system](./THEME.md)
- [Contributing](./CONTRIBUTING.md)
