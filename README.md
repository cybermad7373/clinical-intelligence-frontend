# Clinical Intelligence Platform — Frontend

React 18 + TypeScript + Vite UI for the Clinical Intelligence Platform (CIP).

## Project Structure

```text
clinical-intelligence-frontend/
├── public/
├── src/
│   ├── app/
│   │   └── App.tsx
│   ├── components/
│   │   ├── layout/
│   │   ├── chat/
│   │   ├── citations/
│   │   ├── papers/
│   │   └── common/
│   ├── features/
│   │   ├── assistant/
│   │   ├── literature/
│   │   └── workspace/
│   ├── services/
│   │   └── api/
│   ├── hooks/
│   ├── styles/
│   └── utils/
├── package.json
├── vite.config.ts
└── README.md
```

> Platform-wide documentation (`BRD.md`, `TRD.md`, `ARCHITECTURE.md`) lives in the root `CIP/docs/` directory.

## Local Development

```bash
cp .env.example .env
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start Vite dev server on `http://localhost:5173`
- `npm run build` — Type-check and build production bundle
- `npm run lint` — Run ESLint
- `npm run format:check` — Check Prettier formatting
- `npm run typecheck` — Run TypeScript compiler check
- `npm test` — Run Vitest unit & component tests

## Demo Script (S0–S3 PubMed Slice)

The UI runs against a deterministic MSW mock layer until the backend is wired. The
amber "Contract Mock Mode" banner must stay visible in mock mode.

1. `Copy-Item .env.example .env`, set `VITE_ENABLE_MOCKS=true`, then `npm install`
   and `npm run dev`. Open `http://localhost:5173`.
2. Home — confirm the mock banner and the Backend Status card (health response,
   last checked time, recheck action).
3. Literature Search — query `targeted therapy`, change publication type or year
   filters, page through results, and open a record. Verify the provenance
   inspector and that missing DOI/abstract fields render `Not reported`.
4. Partial state — search `partial`; the partial-evidence banner keeps results
   and offers "Retry failed source".
5. Error state — search `error`; the safe error panel shows the mock trace id and
   a retry action.
6. AI Assistant — send a suggested prompt; watch the stage bar, streamed tokens,
   clickable `[ref:PMID]` chips, and the Evidence/Trace/Canvas tabs. Open a
   citation to inspect the publication drawer.
7. Assistant partial/error — send a prompt containing `partial` (banner + retry),
   then send `fatal` (safe error with trace id; no raw backend body).
8. Real backend — set `VITE_ENABLE_MOCKS=false`, restart, and point
   `VITE_API_BASE_URL` at the backend; the 5-second "Waking the server" state
   covers free-tier cold starts.

Fixtures live in `src/mocks/` and are never shipped as live clinical data.
