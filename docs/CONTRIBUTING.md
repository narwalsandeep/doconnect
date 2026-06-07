# Contributing to Doconnect

Thank you for your interest in contributing! This guide helps you get started
quickly.

## Prerequisites

- Node.js 20+
- npm 10+

## Setup

### Option A — Docker (fastest)

```bash
git clone https://github.com/switchcodes/doconnect-ui.git
cd doconnect-ui
docker compose up --build
```

Open [http://localhost:4200](http://localhost:4200). See [DOCKER.md](./DOCKER.md).

### Option B — Local Node.js

```bash
git clone https://github.com/switchcodes/doconnect-ui.git
cd doconnect-ui
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Development workflow

1. **Fork** the repository and create a branch from `main`
2. **Make changes** following project conventions (see below)
3. **Run tests:** `npm run test:ci`
4. **Build:** `npm run build`
5. **Docker (optional):** `docker compose build`
6. **Open a pull request** with a clear description and screenshots for UI changes

## Code conventions

### Styling

- **Pure Tailwind** + central `ui-*` classes from `src/styles.css`
- **No inline CSS** or component-scoped style files
- **Light and dark** — always test both themes
- Retheme via `src/theme/tokens.css` only

### Angular

- **Standalone components** with inline templates
- Use `inject()` for DI
- Prefer **signals** for local UI state
- Lazy-load feature routes

### Data access

- Inject **facade services** (`DoctorDataService`, etc.), not `MockDataService`
- Add new domains via the [data-source pattern](./API.md)

### Commits

Use clear, imperative messages:

```
feat(patient): add appointment export button
fix(theme): correct dark mode border on ui-card
docs: update API integration steps
```

## Project structure (quick reference)

```
src/app/
├── core/       → services, API, data layer, models
├── shared/     → reusable UI components
└── features/   → portal pages (one folder per route area)
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for diagrams.

## Adding a new page

1. Create a standalone component in the relevant `features/` folder
2. Add a lazy route in `app.routes.ts`
3. Register nav entry in `core/config/nav.config.ts` if needed
4. Use `ui-page`, `ui-card`, and existing shared components
5. Wire data through a facade service

## Adding a shared component

1. Place under `shared/components/<name>/`
2. Keep it presentational — pass data via `@Input()`, emit via `@Output()`
3. Use `ui-*` classes; add new classes to `styles.css` if reused

## Testing

```bash
npm test              # Karma + Jasmine (watch mode)
npm run test:ci       # Headless + coverage (same as CI)
npm run build         # Production build check
```

See **[TESTING.md](./TESTING.md)** for patterns, factories, and coverage thresholds.

Add specs alongside the file under test (`*.spec.ts`). Priority areas:

- Services and guards (`TestBed.runInInjectionContext` for functional guards)
- HTTP code (`HttpTestingController` + `provideHttpClientTesting`)
- Data facades (mock the `*_DATA_SOURCE` token)
- Critical UI flows (component `fixture.detectChanges()`)

PRs should keep `npm run test:ci` green. Coverage is uploaded to Codecov on merge.

## Questions?

Open a [GitHub Discussion](https://github.com/switchcodes/doconnect-ui/discussions)
or issue. We welcome bug reports, feature ideas, and documentation improvements.

## License

By contributing, you agree that your contributions will be licensed under the
[MIT License](../LICENSE).
