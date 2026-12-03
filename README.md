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
