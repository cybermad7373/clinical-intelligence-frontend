# DECISIONS.md - clinical-intelligence-frontend

Frontend-specific decisions. Platform decisions are in the root `DECISIONS.md`.
Add a row; never rewrite history. Statuses: Accepted, Superseded, Proposed.

## Local decisions

| ID  | Date       | Decision                                                                                  | Status   | Rationale                                                           |
| --- | ---------- | ----------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------- |
| F1  | 2026-12-04 | React 18 + TypeScript + Vite                                                              | Accepted | Platform standard; fast build and typed UI                          |
| F2  | 2026-12-04 | Tailwind CSS for layout and utilities, with shared tokens in `src/styles`                 | Accepted | Working scaffold; see root A6                                       |
| F3  | 2026-12-04 | TanStack Query for server state; Zustand for local UI state only                          | Accepted | One owner per state type; no duplicated caches                      |
| F4  | 2026-12-04 | React Router for routes                                                                   | Accepted | SPA routes for Home, Search, Assistant, About                       |
| F5  | 2026-12-04 | Radix primitives for dialogs, tabs and tooltips; lucide-react icons                       | Accepted | Accessible primitives; consistent icon set                          |
| F6  | 2026-12-04 | All HTTP goes through `src/services/api/client.ts`                                        | Accepted | One place for base URL, auth headers, cold-start and error handling |
| F7  | 2026-12-04 | Sample data on Search and Assistant is wireframe-only and must stay visibly labelled      | Accepted | The app is not wired yet; prevents false demos                      |
| F8  | 2026-12-04 | Replace the hand-written client types with the generated OpenAPI client in S1             | Accepted | Prevents API drift; contract-first                                  |
| F9  | 2026-12-04 | ESLint + Prettier enforced in CI, including Markdown                                      | Accepted | Consistent code and docs; CI already runs both                      |
| F10 | 2026-12-04 | The browser never calls a clinical source, Supabase or any third party                    | Accepted | TRD 1.1; no credentials in the bundle                               |
| F11 | 2026-12-04 | `NotReported` and `HonestyBadge` are the shared primitives for missing and qualified data | Accepted | Consistent honesty UX across pages                                  |
| F12 | 2026-12-04 | No authorisation decisions in the client                                                  | Accepted | Server is the source of truth                                       |

## Inherited decisions that shape this repo

| ID           | Decision                                                                      |
| ------------ | ----------------------------------------------------------------------------- |
| ADR-05 / D19 | SSE for streaming, not WebSocket                                              |
| TRD 9        | App shell, canvases, honesty badges, design system, CSP, i18n, WCAG 2.2 AA    |
| D16          | Cloudflare Pages for the P0 frontend                                          |
| A5           | Only operating Markdown files live in this repo; product docs in root `docs/` |

## Open questions

| ID     | Question                                                | Impact                                  |
| ------ | ------------------------------------------------------- | --------------------------------------- |
| Q8     | Accept Cloudflare Pages + Render Free instead of Vercel | Deployment target                       |
| Q9     | InfoSec approval for vendors and data classes           | Any non-public flow                     |
| FE-1.3 | Sign-off on the OpenAPI draft                           | Client generation and typed integration |

## Template

```markdown
| F13 | YYYY-MM-DD | What was decided | Accepted | Why |
```
