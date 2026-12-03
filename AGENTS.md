# AGENTS.md - clinical-intelligence-frontend

Read the workspace root `../AGENTS.md` first. This file adds frontend-specific
rules. The root wins on boundaries, security and cross-repo sequencing; this file
wins on local commands and code conventions.

Last updated: 2026-12-04

## 1. Mission and ownership

The frontend is the experience layer: UX, rendering, local UI state and client
validation. It is not an authorisation layer and holds no credentials.

Owner: Ruthravarshan. Reviewer: Gopikasri. Frontend PRs that change API calls
also need Gopikasri's review even when Ruthravarshan wrote the change.

## 2. Current state

- Branch `dev`; last merge: PR #1 "Frontend structure". An unmerged
  `feat/fe-1.2-backend-health-status` branch adds a health status widget
  (`aecc377`); check it before duplicating FE-1.2.
- React 18 + TypeScript + Vite app with React Router, TanStack Query, Zustand,
  Radix dialogs/tabs/tooltips, Tailwind and lucide-react.
- Pages: Home, Literature Search, Assistant, About; publication detail drawer;
  NotReported and HonestyBadge components; Vitest tests.
- CI runs lint, Prettier check, type-check, tests and build on push/PR to
  `dev`/`main`.
- Search and Assistant use static sample data. The app is not wired to the
  backend yet.
- Not installed yet: MSW, Playwright, axe, ECharts, MapLibre, i18n library.
  Add them only with the task that needs them.

## 3. Boundaries (hard)

1. The browser talks only to the backend at `VITE_API_BASE_URL`. Never call a
   clinical source or third-party API directly.
2. No credentials, tokens, API keys or service-role keys in the bundle. Anything
   prefixed `VITE_` is public.
3. The frontend never makes authorisation decisions. Tenant and project IDs are
   hints; the backend decides.
4. Render citations only from records the backend returned. Never invent a PMID,
   DOI, NCT number or URL.
5. Missing data renders "Not reported". Never blank or guess.
6. Retrieved content is untrusted: sanitise markdown/HTML; no unsanitised
   `dangerouslySetInnerHTML`; strict CSP and Trusted Types when the shell lands.
7. No PHI to analytics or error tracking.
8. Do not encode business rules in components; ask the backend for the decision.

## 4. Layout

```text
src/
  app/App.tsx                     # providers and routes
  components/
    layout/AppShell.tsx
    papers/PublicationDrawer.tsx
    common/HonestyBadge.tsx
    common/NotReported.tsx
    chat/  citations/             # placeholders
  features/
    assistant/AssistantPage.tsx
    literature/SearchPage.tsx
    workspace/{HomePage,AboutPage,useAppStore}.ts
  services/api/client.ts          # the only network entry point
  services/api/generated/         # generated OpenAPI client (S1)
  hooks/  styles/  test/  utils/
```

Target structure is in `../docs/ARCHITECTURE.md` Part III, section 12.3. Add a
feature folder only when a task needs it.

## 5. Commands

```powershell
npm install
Copy-Item .env.example .env
npm run dev
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

The dev server uses strict port 5173. CI runs the same checks; `format:check`
also covers Markdown, so run `npm run format` after editing docs.

## 6. Conventions

- TypeScript strict; no `any` unless isolated and justified.
- Server state: TanStack Query. Local UI state: Zustand (`useAppStore`). Do not
  duplicate the same state in both.
- All HTTP goes through `src/services/api/client.ts` (`apiFetch`). No `fetch` in
  components. The generated client from the backend OpenAPI replaces the
  hand-written one in S1.
- Path alias `@/` maps to `src/`.
- Components: function components, typed props, small and focused. Keep pages
  composed from components.
- Honesty: use `NotReported` for missing fields and `HonestyBadge` for Derived,
  Estimate, AI synthesis, Source verbatim, Conflict, Stale, Licensed and Approval
  required states.
- Accessibility: WCAG 2.2 AA target. Use semantic HTML, Radix primitives for
  dialogs/tabs/tooltips, full keyboard navigation, visible focus, reduced motion.
- Theme, scope and density come from `useAppStore`. Do not hard-code light-only
  colours in new components.
- i18n: English first; keep user-facing strings extractable. The i18n framework
  is a task, not an ad-hoc dependency.
- Do not add ECharts, MapLibre or a UI kit without checking the design-system
  task and the bundle budget.
- Sample data must be visibly labelled and must not leak into production paths.

## 7. API contract

- Consume the backend OpenAPI 3.1 schema; do not hand-write request/response types
  once the generated client exists.
- SSE events: `stage`, `plan`, `trace`, `token`, `citation`, `artifact`, `warning`,
  `approval_required`, `usage`, `done`, `error`. On `error`, keep partial state
  and retry only the failed source.
- Show a "Waking the server" state after about 5 seconds on a cold start. The
  client already supports `onColdStart` with a 5 s threshold.
- Never expose the raw backend error body; show a safe message and the trace ID.

## 8. Testing and definition of done

- Vitest + React Testing Library for components and hooks.
- Add Playwright and axe when the UI flow stabilises (task-owned); do not claim
  they exist before then.
- Tests must cover loading, empty, error, partial and missing-field states.
- Every UI PR has a screenshot or recording in the description.
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` and
  `npm run build` pass.
- No console errors; no secrets; no direct upstream calls.

## 9. PR checklist

- [ ] Task ID in the title; branch from `dev`; PR under about 400 lines.
- [ ] Screenshots attached for UI changes.
- [ ] Missing data uses `NotReported`; honesty badges where required.
- [ ] Keyboard and screen-reader path checked; focus visible.
- [ ] API changes go through the client; contract impact stated.
- [ ] No secrets or PHI; no external API calls.
- [ ] Checks pass; docs and tracker updated.

## 10. Read next

- `../docs/TRD.md` section 9 (frontend requirements) and section 8 (API/SSE).
- `../docs/ARCHITECTURE.md` Part III, section 12.3.
- `PROGRESS.md`, `HANDOFF.md`, `DECISIONS.md`, `DEVELOPMENT.md`.
- `../clinical-intelligence-project-tracker/data/tasks.json`.
