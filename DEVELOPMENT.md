# DEVELOPMENT.md - clinical-intelligence-frontend

Local setup and workflow for the frontend. Read `AGENTS.md` first.

Last updated: 2026-12-09

## 1. Prerequisites

- Node.js 20 LTS and npm
- Git
- Corporate CA bundle for npm and TLS (never disable verification)

## 2. Setup

```powershell
cd D:\CIP\clinical-intelligence-frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite server uses strict port 5173.

Environment:

| Variable              | Purpose                                        |
| --------------------- | ---------------------------------------------- |
| `VITE_API_BASE_URL`   | Backend base URL, e.g. `http://localhost:8000` |
| `VITE_OIDC_CLIENT_ID` | Public OIDC client ID (empty in S0)            |
| `VITE_OIDC_AUTHORITY` | OIDC authority (empty in S0)                   |

Anything prefixed `VITE_` is embedded in the browser bundle. Never put a secret
there.

## 3. Scripts

| Purpose             | Command                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| Dev server          | `npm run dev`                                                                 |
| Production build    | `npm run build` (`tsc -b && vite build && node scripts/generate-headers.mjs`) |
| Preview build       | `npm run preview`                                                             |
| Lint                | `npm run lint`                                                                |
| Format check        | `npm run format:check`                                                        |
| Format              | `npm run format`                                                              |
| Type-check          | `npm run typecheck`                                                           |
| Tests               | `npm test`                                                                    |
| Tests in watch mode | `npm run test:watch`                                                          |

CI (`.github/workflows/ci.yml`) runs: install (`npm ci`), lint, format check,
type-check, tests and build on push/PR to `dev` and `main`.

Prettier checks Markdown. Run `npm run format` after editing `README.md`,
`AGENTS.md`, `PROGRESS.md` or any other Markdown file.

## 4. API integration

- `src/services/api/client.ts` is the only network entry point. It reads
  `VITE_API_BASE_URL` and supports cold-start detection (`onColdStart`, default
  threshold 5 s).
- `src/services/api/generated/` is a placeholder. In S1 it will hold the client
  generated from the backend OpenAPI 3.1 schema.
- Do not call Supabase, PubMed or any source from the browser. The browser talks
  only to the backend.
- Until the backend endpoints exist, keep using labelled sample data or a mock
  layer. Do not ship fabricated data as if it were live.

## 5. Components and state

- TanStack Query for server state; Zustand for local UI state (theme, scope,
  density, sidebar).
- Radix primitives for dialogs, tabs and tooltips.
- Tailwind utilities plus the styles in `src/styles/`.
- Use `NotReported` for empty values and `HonestyBadge` for honesty states.
- Keep pages composed from small components; no business logic in JSX.

## 6. Testing

```powershell
npm test
npm run test:watch
```

Current setup: Vitest + jsdom + React Testing Library, setup file
`src/test/setup.ts`. The existing tests cover the shell, the publication drawer
and the `NotReported` fallback.

End-to-end and accessibility checks use Playwright + axe and live in `e2e/`:

```powershell
npx playwright install chromium
npm run test:e2e
npm run test:e2e:ui
```

Playwright starts Vite on port 5173 with `VITE_ENABLE_MOCKS=true`, so the specs
run against the MSW contract fixtures and never touch a real backend. CI runs the
same checks in `.github/workflows/e2e.yml` on every PR to `dev`/`main`.

When adding a component test, cover loading, empty, error, partial and
missing-field states. Visual regression is not installed yet; add it through a
task, not as an unreviewed dependency.

## 7. Troubleshooting

| Symptom                          | Cause                         | Action                                |
| -------------------------------- | ----------------------------- | ------------------------------------- |
| `npm install` TLS error          | Corporate proxy               | `npm config set cafile <path>`; retry |
| Port 5173 in use                 | Another dev server            | Stop it; the port is strict           |
| CORS error                       | Backend `CIP_ALLOWED_ORIGINS` | Add `http://localhost:5173`           |
| `format:check` fails on Markdown | Prettier formatting           | `npm run format`                      |
| Blank page after build           | Router/base path              | Check the deploy base configuration   |

## 8. Definition of done

- Feature works with loading, empty, error and partial states.
- Missing fields use `NotReported`; honesty badges where required.
- Keyboard path and focus states checked.
- `lint`, `format:check`, `typecheck`, `test` and `build` pass.
- Screenshot attached to the PR.
- No secrets, no direct upstream calls, no fabricated live data.
- Docs and tracker updated.

## 9. Deployment (Cloudflare Pages)

The frontend deploys to Cloudflare Pages as a static SPA (decision D16/ADR-05).
`.github/workflows/deploy-pages.yml` builds `dist/` and uploads it with Wrangler;
it is manual (`workflow_dispatch`) until the Pages project and credentials exist.

One-time setup:

1. Create the Pages project `cip-frontend` (Direct Upload, no Git integration).
2. Add repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Add repository variable `VITE_API_BASE_URL` with the public backend origin.
   This value is embedded in the browser bundle; never put a secret in it.
4. Optionally protect the `production` environment with required reviewers.

Run "Deploy Frontend to Cloudflare Pages" from Actions and pick the branch:
`main` publishes production, any other branch creates a Pages preview. The
deployed build always sets `VITE_ENABLE_MOCKS=false`.

Deployment artefacts:

- `public/_redirects` copies to `dist/_redirects` and provides the SPA fallback
  (`/* /index.html 200`), so React Router routes survive a hard refresh.
- `scripts/generate-headers.mjs` runs at the end of `npm run build` and writes
  `dist/_headers`: `nosniff`, referrer policy, `DENY` framing, a restricted
  permissions policy, immutable caching for `/assets/*`, and a CSP whose
  `connect-src` is `'self'` plus the `VITE_API_BASE_URL` origin. When a new
  browser-visible origin lands (for example the OIDC authority in FE-6.1), add it
  to the generated CSP in the same PR.
- `wrangler.toml` records the Pages project name and `dist` as the output dir for
  local `npx wrangler pages deploy` runs. Treat it as the source of truth for the
  project name.
