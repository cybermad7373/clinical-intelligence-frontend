## Task

- Task ID:
- Tracker / issue:
- Owner / reviewer:

## What changed

<!-- What, why, and the user-visible effect. -->

## Screenshots or recording

<!-- Required for any UI change. Include light/dark and compact/comfortable states where relevant. -->

## Checks

- [ ] `npm run lint`
- [ ] `npm run format:check`
- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] Loading, empty, error and partial states covered
- [ ] Keyboard and screen-reader path checked; focus visible
- [ ] Missing data uses `NotReported`; honesty badges where required

## API and security

- [ ] API calls go through `src/services/api/client.ts`
- [ ] No direct clinical source or third-party calls from the browser
- [ ] Contract impact stated (endpoint, SSE event, generated client)
- [ ] No secrets, tokens or PHI (anything `VITE_*` is public)
- [ ] No fabricated data presented as live

## Docs and tracker

- [ ] Tracker status, actual end date and PR link updated
- [ ] `PROGRESS.md` / `HANDOFF.md` updated if the state changed
