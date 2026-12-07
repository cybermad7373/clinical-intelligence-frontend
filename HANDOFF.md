# HANDOFF.md - clinical-intelligence-frontend

Last updated: 2026-12-07
Owner: Ruthravarshan
Next session: review/merge the S1–S3 PR, then FE-1.3 OpenAPI sign-off and real API wiring

## Where we are

- Branch `feat/fe-s1-s3-frontend-core` holds the S1–S3 frontend core in one PR.
- S1: app shell (theme, scope, density, command palette, 404), API client with
  `VITE_API_BASE_URL` and 5-second cold-start detection, Home health widget.
- S2: Literature search with filters/paging and empty/error/partial states,
  publication detail drawer with provenance and `Not reported` fallbacks, and an
  MSW mock layer for the agreed envelope contract.
- S3: Assistant SSE stream (stage bar, tokens, citations, trace, artifacts,
  partial banner, approval-required, retry-failed-source, cancel) and clickable
  `[ref:PMID]` chips that open the publication drawer.
- All internal requests go through `useQuery`/`apiFetch`/`sseClient`; MSW is
  enabled in dev only when `VITE_ENABLE_MOCKS=true`.
- Checks green: lint, format, typecheck, 22 Vitest tests, production build.

## What to do next

1. Review and merge the S1–S3 PR; update tracker rows for FE-1.1, FE-1.2,
   FE-2.1–2.3 and FE-3.1–3.3.
2. FE-1.3: sign off the backend OpenAPI draft with Gopikasri and generate the
   client into `src/services/api/generated/`.
3. Wire Search and Assistant to the real backend; keep MSW behind the env flag.
4. Add Playwright + axe (FE-4.2) once the live flow stabilises.

## Commands

```powershell
cd D:\CIP\clinical-intelligence-frontend
git status
git pull --ff-only
Copy-Item .env.example .env
npm install
npm run dev
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

## Gotchas

- Run `npm run format` after editing Markdown; CI checks it.
- Keep all HTTP inside `src/services/api/client.ts`; no `fetch` in components.
- Do not add secrets to `VITE_*`; they are public.
- Sample data must stay visibly labelled until the API is wired.
- The backend is not runnable yet; use the agreed OpenAPI draft or a mock, not
  invented endpoints.
- Playwright, axe, MSW, ECharts, MapLibre and the i18n library are not installed;
  add them through tasks.
- The dev server uses strict port 5173.

## Open questions

| ID     | Question                          | Owner                     | Needed by     |
| ------ | --------------------------------- | ------------------------- | ------------- |
| Q8     | Accept Cloudflare Pages for P0    | Programme manager         | Week 1        |
| Q9     | InfoSec approval and data classes | IT / CISO                 | Before Wave 2 |
| FE-1.3 | OpenAPI draft sign-off            | Ruthravarshan + Gopikasri | S1            |

## Session log

| Date       | Session               | Result                                                                                         |
| ---------- | --------------------- | ---------------------------------------------------------------------------------------------- |
| 2026-12-04 | Agent operating files | Added AGENTS/CLAUDE/DEVELOPMENT/PROGRESS/DECISIONS/HANDOFF and the PR template; no code change |
