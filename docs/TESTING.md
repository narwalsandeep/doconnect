# Testing Guide

Doconnect uses **Angular's recommended stack**: Karma, Jasmine, and the
`HttpTestingController` for HTTP tests. Coverage is collected in CI and reported
to [Codecov](https://codecov.io).

## Commands

| Command | Purpose |
|---------|---------|
| `npm test` | Watch mode — local development |
| `npm run test:ci` | Single run + coverage (CI / headless Chrome) |

Coverage output:

- HTML report: `coverage/doconnect-ui/index.html`
- LCOV (Codecov): `coverage/doconnect-ui/lcov.info`

## What we test

### Critical paths (high priority)

| Area | Spec file | Why it matters |
|------|-----------|----------------|
| Auth | `auth.service.spec.ts` | Login, MFA, session |
| Guards | `auth.guard.spec.ts` | Portal route protection |
| MFA | `mfa-settings.service.spec.ts` | Security settings |
| API client | `api-client.service.spec.ts` | REST envelope, errors |
| Interceptors | `api-*-interceptor.spec.ts` | Bearer token, global errors |
| JSON guards | `json-guard.util.spec.ts` | API response validation |
| Model guards | `model-guards.util.spec.ts` | Domain type safety |
| Data facades | `*-data.service.spec.ts` | Mock ↔ HTTP abstraction |
| Theme | `theme.service.spec.ts` | Light/dark persistence |
| Toast | `toast.service.spec.ts` | User feedback |
| MFA panel | `mfa-settings-panel.component.spec.ts` | Security UI flows |

### Angular testing patterns used

```typescript
// Functional guard — run inside injection context
TestBed.runInInjectionContext(() => authGuard(route, state));

// HTTP service — HttpTestingController
service.get('/doctors', isDoctor).subscribe();
httpMock.expectOne('/api/v1/doctors').flush({ data: doctor });

// Functional interceptor — provideHttpClient(withInterceptors([...]))
provideHttpClient(withInterceptors([apiAuthInterceptor])),

// Facade — mock data-source token
{ provide: DOCTOR_DATA_SOURCE, useValue: mockSource }

// Component — TestBed + fixture.detectChanges()
```

## Test factories

Shared builders live in `src/testing/factories.ts`:

```typescript
import { createDoctor, createPatient, createBooking } from '../../testing/factories';
```

Use factories to keep guard and API tests aligned with domain models.

## Adding a new spec

1. Place `*.spec.ts` next to the file under test
2. Prefer **Arrange → Act → Assert** structure
3. Mock external dependencies; test one behaviour per `it()`
4. For HTTP code, always call `httpMock.verify()` in `afterEach`
5. Clear `localStorage` / `sessionStorage` when testing persistence

## Coverage thresholds

Karma enforces minimum coverage on `src/app/core/**`:

| Metric | Threshold |
|--------|-----------|
| Statements | 65% |
| Branches | 55% |
| Functions | 60% |
| Lines | 65% |

Global project thresholds are lower to allow gradual growth of feature-level
tests. Raise thresholds as coverage improves.

## CI

GitHub Actions runs on every push and pull request:

| Job | Command | Purpose |
|-----|---------|---------|
| **build-and-test** | `npm run build` + `npm run test:ci` | Compile and test with coverage |
| **docker** | `docker build` + health check | Verify container image builds and serves |

Coverage is uploaded to Codecov. The README badge activates once the repo is
connected at [codecov.io](https://codecov.io).
