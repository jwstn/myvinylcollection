# Wire UserVinylService to query/server-fn

Type: task
Status:
Blocked by: 03

## Question

`UserVinylService` exists in `src/services/user-vinyl/index.ts` and is composed in `src/middleware/effect.ts`, but there is no `src/queries/user-vinyl/*` module and no UI can call it.

Manual work before any status UI can be built:

- Create `src/queries/user-vinyl/` mirroring the repo's query-module pattern (`query-options.ts`, `server-fn.ts`, `types.ts` — see `src/queries/vinyl/` and `src/queries/query-keys.ts` for the shape).
- Add query keys for: get status for a vinyl (current user), set status, remove status, list vinyls by status for a profile.
- Wire the server-fns through `effectRuntimeMiddleware` following `src/queries/vinyl/server-fn.ts` (require session where appropriate; `getVinylsByStatus` for a public profile is a GET without session).
- Note any auth decisions that surface here for the HITL tickets to pick up.

AFK where possible. Resolves when the query module exists and TypeScript passes (`pnpm check`).
