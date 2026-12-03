# PROGRESS.md - clinical-intelligence-frontend

Last updated: 2026-12-04
Owner: Ruthravarshan
Task source of truth: `../clinical-intelligence-project-tracker/data/tasks.json`

## Snapshot

| Item             | State                                                                       |
| ---------------- | --------------------------------------------------------------------------- |
| Branch           | `dev`; `feat/fe-1.2-backend-health-status` open as PR #2                    |
| Last merge       | PR #1, "Frontend structure" (`63c5e65`)                                     |
| In progress      | FE-1.2 backend health status widget (PR #2, CI green)                       |
| Runnable app     | Yes, `npm run dev`                                                          |
| Wired to backend | No; sample data on Search and Assistant; Home health widget calls `/health` |
| CI               | Yes: lint, format, typecheck, test, build                                   |
| Tests            | Vitest + React Testing Library (9 tests)                                    |

## S0 tasks

| ID     | Task                                                            | Tracker     | Actual                                                      |
| ------ | --------------------------------------------------------------- | ----------- | ----------------------------------------------------------- |
| FE-0.1 | Scaffold React 18 + TS + Vite, ESLint, Prettier, structure      | Not started | Scaffold merged (`9ed7153`, `43fd822`)                      |
| FE-0.2 | UI kit and wireframes for Search, Publication detail, Assistant | Not started | Wireframe pages and drawer merged; UI kit review still open |
| FE-0.3 | Frontend CI: lint, type-check, Vitest on every PR               | Not started | CI workflow merged and active                               |

The tracker has not been updated since these merges. Update the status and
actual end dates before the next stage review.

## What exists

- App shell with sidebar, header, theme, scope and density controls.
- Routes: `/` Home, `/search` Literature Search, `/assistant` Assistant,
  `/about` About.
- Publication detail drawer with provenance-style metadata and `Not reported`
  fallbacks.
- `NotReported` and `HonestyBadge` primitives.
- API client with `VITE_API_BASE_URL` and 5-second cold-start detection.
- Zustand store for local UI state.
- Tailwind configuration and base styles.
- Vitest tests for the shell, drawer and missing-field fallback.
- `feat/fe-1.2-backend-health-status` (PR #2, CI green): backend health status
  widget with 5s cold-start "Waking the server" state, RFC 7807 error mapping,
  retry and MCP service status; tests cover success, waking, and failure/retry.

Not present yet: generated OpenAPI client, SSE hook, MSW mock layer, Playwright,
axe, visual regression, i18n framework, ECharts, MapLibre.

## Next

1. FE-1.1: finish the app shell against the S1 route list; document the design
   tokens and density behaviour.
2. FE-1.2: PR #2 open and CI green; get review, merge to `dev`, then update the
   tracker status/actual dates.
3. FE-1.3: review and sign off the backend OpenAPI draft before client
   generation.
4. Add MSW for deterministic UI development when the first endpoint contract is
   agreed.
5. Add Playwright and axe after the first end-to-end flow stabilises.

## Blockers and risks

| Item                                        | Impact                       | Mitigation                                              |
| ------------------------------------------- | ---------------------------- | ------------------------------------------------------- |
| Backend not runnable                        | No real API to integrate     | Use the agreed OpenAPI draft and MSW; BE-0.1 parallel   |
| OpenAPI draft not signed off                | Client generation blocked    | FE-1.3 with Gopikasri                                   |
| Tracker shows S0 as Not started             | Progress visibility is wrong | Update tracker this week                                |
| Corporate npm proxy/CA                      | Install failures             | `npm config set cafile`; never disable TLS              |
| Sample data could be mistaken for live data | Trust and demo risk          | Keep the wireframe label; replace behind the API client |

## Update protocol

Update this file at the end of every session: snapshot, S0/S1 rows, next actions
and blockers. Then update the tracker. Keep detail in the PR or task, not here.
