# HANDOFF.md - clinical-intelligence-frontend

Last updated: 2026-12-04
Owner: Ruthravarshan
Next session: finish S0 sign-off, then FE-1.1 and FE-1.2

## Where we are

- `dev` has a working React 18 + TS + Vite app with CI.
- Pages: Home, Search, Assistant, About. Publication drawer and missing-field
  fallback are implemented.
- Search and Assistant use static sample data; nothing is wired to the backend.
- The API client supports `VITE_API_BASE_URL` and 5-second cold-start detection.
- The generated OpenAPI client is still a placeholder.
- CI runs lint, format check, typecheck, tests and build.
- An unmerged branch, `feat/fe-1.2-backend-health-status`, adds a backend health
  status widget with cold-start handling (`aecc377`). It is not on `dev` yet.

## What to do next

1. Update the tracker: FE-0.1 and FE-0.3 are effectively done; FE-0.2 needs the
   UI kit review.
2. FE-1.1: finish the shell and document the design tokens and density modes.
3. FE-1.2: review the existing `feat/fe-1.2-backend-health-status` branch
   (`aecc377`) instead of starting over. Verify the health call uses `apiFetch`,
   the cold-start state and test are present, then open the PR and merge.
4. FE-1.3: review and sign off the backend OpenAPI draft with Gopikasri.
5. Add MSW for deterministic UI work once the first endpoint contract is agreed.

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
