# Docker Guide

Run the full Doconnect UI demo in a container — no Node.js install required.

## Quick start

```bash
git clone https://github.com/switchcodes/doconnect-ui.git
cd doconnect-ui
docker compose up --build
```

Open **http://localhost:4200**

Stop with `Ctrl+C`, or run detached:

```bash
docker compose up --build -d
docker compose down   # stop and remove
```

## How it works

```mermaid
flowchart LR
  subgraph Build["Build stage (Node 20)"]
    NPM[npm ci]
    NG[ng build --configuration=docker]
  end

  subgraph Runtime["Runtime (nginx alpine)"]
    Static["/usr/share/nginx/html"]
    SPA["SPA fallback → index.html"]
  end

  NPM --> NG --> Static
  Static --> SPA
  SPA --> Browser[(Browser :4200)]
```

| Stage | Image | Purpose |
|-------|-------|---------|
| **build** | `node:20-alpine` | Install deps, compile Angular production bundle |
| **runtime** | `nginx:1.27-alpine` | Serve static files, gzip, cache headers, SPA routing |

The `docker` build configuration uses `environment.docker.ts` — production optimisations with **mock data enabled**, so every portal works without a backend.

## Commands

| Command | Description |
|---------|-------------|
| `docker compose up --build` | Build image and start (foreground) |
| `docker compose up --build -d` | Build and run in background |
| `docker compose down` | Stop and remove container |
| `docker compose logs -f` | Follow container logs |
| `docker compose ps` | Check health status |

### Build image only

```bash
docker build -t doconnect-ui:latest .
docker run --rm -p 4200:80 doconnect-ui:latest
```

## Configuration

### Port

Default host port is **4200** (mapped to nginx port 80). Change in `docker-compose.yml`:

```yaml
ports:
  - "8080:80"   # access at http://localhost:8080
```

### Connect to an external API

1. Edit `src/environments/environment.docker.ts`:
   ```typescript
   useMockData: false,
   apiBaseUrl: 'https://api.yourdomain.com/api/v1',
   ```
2. Rebuild: `docker compose up --build`

For same-origin API proxying, extend `docker/nginx.conf` with a `location /api/` block pointing at your backend.

## Files

| File | Role |
|------|------|
| `Dockerfile` | Multi-stage build |
| `docker-compose.yml` | One-command orchestration |
| `docker/nginx.conf` | SPA routing, gzip, security headers |
| `.dockerignore` | Keeps image lean |
| `src/environments/environment.docker.ts` | Container-specific env |

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Port 4200 in use | Change the host port in `docker-compose.yml` |
| Stale build after code changes | `docker compose build --no-cache` |
| Blank page on refresh | nginx SPA fallback is configured — rebuild if customised |
| Build fails on fonts | Ensure Docker has network access (Google Fonts fetched at build time) |

## CI

GitHub Actions validates the Docker image builds successfully on every push. See `.github/workflows/ci.yml`.
