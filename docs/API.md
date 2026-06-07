# API Integration Guide

Doconnect UI is **API-ready**: feature components talk to facade services, and
the facade talks to either mock or HTTP data sources — controlled by one
environment flag.

## Architecture

```mermaid
flowchart TB
  Env["environment.ts<br/>useMockData · apiBaseUrl"]
  Prov["provideAppDataLayer()"]
  Mock["Mock*DataSource"]
  Http["Http*DataSource"]
  Facade["*DataService"]
  Comp["Feature Component"]

  Env --> Prov
  Prov -->|useMockData: true| Mock
  Prov -->|useMockData: false| Http
  Mock --> Facade
  Http --> Facade
  Facade --> Comp
```

## Environment configuration

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiBaseUrl: '/api/v1',
  useMockData: true,        // ← flip to false for real API
  mockApiDelayMs: 0,
  apiUseEnvelope: true,     // expects { data: T }
  apiTimeoutMs: 30_000,
};
```

Production overrides live in `environment.prod.ts` (used via Angular
`fileReplacements` in `angular.json`).

## Switching to a real backend

### Step 1 — Configure the API URL

```typescript
// environment.prod.ts
export const environment = {
  production: true,
  apiBaseUrl: 'https://api.yourdomain.com/api/v1',
  useMockData: false,
  apiUseEnvelope: true,
  apiTimeoutMs: 30_000,
};
```

### Step 2 — Align response shape

By default the client expects:

```json
{ "data": { ... } }
```

For list endpoints:

```json
{ "data": [ ... ] }
```

Set `apiUseEnvelope: false` if your API returns raw JSON.

### Step 3 — Auth token

`ApiAuthInterceptor` attaches `Authorization: Bearer <token>` from
`TokenStorageService`. Wire your login flow to store the JWT after
`POST /auth/login`.

### Step 4 — Endpoint paths

All paths are centralised in `core/api/config/api.endpoints.ts`:

```typescript
API_ENDPOINTS.doctors.list        // GET  /doctors
API_ENDPOINTS.doctors.byId(id)    // GET  /doctors/:id
API_ENDPOINTS.bookings.create     // POST /bookings
// …
```

Update paths here if your backend uses different routes.

### Step 5 — Migrate components off MockDataService

Some pages still inject `MockDataService` directly. Replace with the matching
facade:

| Instead of | Use |
|------------|-----|
| `mock.getDoctors()` | `doctorData.listDoctors()` |
| `mock.getBookings()` | `bookingData.listBookings()` |
| `mock.getPatients()` | `patientData.listPatients()` |

**Already migrated examples:** `/find-doctors`, `/patient/search`.

## Data domains

| Facade | Contract | Mock | HTTP |
|--------|----------|------|------|
| `CatalogDataService` | `CatalogDataSource` | ✓ | ✓ |
| `DoctorDataService` | `DoctorDataSource` | ✓ | ✓ |
| `PatientDataService` | `PatientDataSource` | ✓ | ✓ |
| `BookingDataService` | `BookingDataSource` | ✓ | ✓ |
| `CalendarDataService` | `CalendarDataSource` | ✓ | ✓ |
| `ContentDataService` | `ContentDataSource` | ✓ | ✓ |
| `MediaDataService` | `MediaDataSource` | ✓ | ✓ |
| `AdminDataService` | `AdminDataSource` | ✓ | ✓ |

## ApiClient features

- Typed `requestOne<T>()` / `requestList<T>()`
- JSON shape guards (`isDoctor`, `isBooking`, …)
- Global error toasts via `ApiErrorInterceptor`
- Configurable timeout

## Adding a new API domain

1. Define types in `core/models/`
2. Create `*.data-source.ts` contract in `core/data/contracts/`
3. Implement `mock-*.data-source.ts` and `http-*.data-source.ts`
4. Add DI token in `core/data/tokens/data-source.tokens.ts`
5. Register in `data.providers.ts` (both mock and HTTP branches)
6. Create `*-data.service.ts` facade
7. Inject the facade in your feature component

## Local dev with API proxy (optional)

Add to `angular.json` serve options or `proxy.conf.json`:

```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

Then set `apiBaseUrl: '/api/v1'` and `useMockData: false`.

## Related

- [Architecture](./ARCHITECTURE.md)
- [Contributing](./CONTRIBUTING.md)
