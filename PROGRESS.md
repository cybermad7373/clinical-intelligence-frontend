# PROGRESS.md - clinical-intelligence-frontend

Last updated: 2026-12-07
Owner: Ruthravarshan
Task source of truth: `../clinical-intelligence-project-tracker/data/tasks.json`

## Snapshot

| Item             | State                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| Branch           | `feat/fe-s1-s3-frontend-core` (single S1–S3 PR, pending merge)        |
| Last merge       | PR #1, "Frontend structure" (`63c5e65`)                               |
| In progress      | S1–S3 frontend core complete against MSW contract mocks; awaiting PR  |
| Runnable app     | Yes, `npm run dev` (`VITE_ENABLE_MOCKS=true` for fixtures)            |
| Wired to backend | Contract-complete against MSW mocks; real backend calls still pending |
| CI               | Yes: lint, format, typecheck, test, build                             |
| Tests            | Vitest + React Testing Library (22 tests across 6 files)              |

## S0 tasks

| ID     | Task                                                            | Tracker     | Actual                                                      |
| ------ | --------------------------------------------------------------- | ----------- | ----------------------------------------------------------- |
| FE-0.1 | Scaffold React 18 + TS + Vite, ESLint, Prettier, structure      | Not started | Scaffold merged (`9ed7153`, `43fd822`)                      |
| FE-0.2 | UI kit and wireframes for Search, Publication detail, Assistant | Not started | Wireframe pages and drawer merged; UI kit review still open |
| FE-0.3 | Frontend CI: lint, type-check, Vitest on every PR               | Not started | CI workflow merged and active                               |

The tracker has not been updated since these merges. Update the status and
actual end dates before the next stage review.

## What exists

- App shell with sidebar, header, theme, scope and density controls; command
  palette (⌘K), mobile navigation, skip link and 404 route.
- Routes: `/` Home, `/search` Literature Search, `/assistant` Assistant,
  `/about` About; legacy `/app/*` redirects.
- S1: API client on `VITE_API_BASE_URL` with 5-second cold-start detection and
  the Home health status widget.
- S2: Literature search (query, year range, publication type, paging, empty and
  error states), publication detail drawer with provenance and `Not reported`
  fallbacks, and an MSW mock layer generated from the agreed envelope contract.
- S3: Assistant SSE client and page (stage bar, token streaming, citation chips,
  trace panel, artifact canvas, partial-source banner, approval-required state,
  retry-failed-source, cancel), with `NotReported`/`HonestyBadge` primitives.
- Zustand store for local UI state, design tokens and density-driven spacing.
- Vitest tests covering shell, search, drawer, assistant SSE, partial/error
  states and missing fields (22 tests).

Not present yet: real backend wiring (awaiting BE-1.2 OpenAPI), generated
OpenAPI client, Playwright, axe, visual regression, i18n framework, ECharts,
MapLibre.

## Next

1. FE-1.3: review and sign off the backend OpenAPI draft with Gopikasri, then
   replace the hand-written `src/services/api/types.ts` mirror with generated
   types.
2. Wire Search and Assistant to the real backend once BE-1.2 is deployed;
   keep MSW behind `VITE_ENABLE_MOCKS` for deterministic UI work.
3. FE-4.1/FE-4.2: deploy to Cloudflare Pages, then add Playwright + axe to CI.
4. Update the tracker status for FE-1.1, FE-1.2, FE-2.1–2.3 and FE-3.1–3.3.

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
