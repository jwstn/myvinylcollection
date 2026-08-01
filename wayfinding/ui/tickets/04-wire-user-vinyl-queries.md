# Wire UserVinylService to query/server-fn

Type: task
Status: resolved
Blocked by: 03

## Question

`UserVinylService` exists in `src/services/user-vinyl/index.ts` and is composed in `src/middleware/effect.ts`, but there is no `src/queries/user-vinyl/*` module and no UI can call it.

Manual work before any status UI can be built:

- Create `src/queries/user-vinyl/` mirroring the repo's query-module pattern (`query-options.ts`, `server-fn.ts`, `types.ts` — see `src/queries/vinyl/` and `src/queries/query-keys.ts` for the shape).
- Add query keys for: get status for a vinyl (current user), set status, remove status, list vinyls by status for a profile.
- Wire the server-fns through `effectRuntimeMiddleware` following `src/queries/vinyl/server-fn.ts` (require session where appropriate; `getVinylsByStatus` for a public profile is a GET without session).
- Note any auth decisions that surface here for the HITL tickets to pick up.

AFK where possible. Resolves when the query module exists and TypeScript passes (`pnpm check`).

## Resolution notes

- Created `src/queries/user-vinyl/` mirroring the vinyl query-module shape: `server-fn.ts`, `query-options.ts`, `types.ts`.
- Query keys added in `src/queries/query-keys.ts` under `userVinyl`: `status(vinylId)`, `setStatus(vinylId)`, `removeStatus(vinylId)`, `byStatus(userId, status)`.
- Server-fns wired through `effectRuntimeMiddleware`:
  - `getUserVinylStatusFn` (GET) — current user's status for a vinyl; returns `null` when there is no session.
  - `setUserVinylStatusFn` (POST) — requires session; redirects to `/signin` on `UnauthorizedError`.
  - `removeUserVinylStatusFn` (POST) — requires session; redirects to `/signin` on `UnauthorizedError`.
  - `getUserVinylsByStatusFn` (GET) — public profile listing, no session required.
  - Status values validated with `z.enum(VINYL_STATUSES)` (single source from `#/db/vinyl-status`).
- Verified: `pnpm check` clean on new files, `tsc --noEmit` has no errors in the new module, unit suite passes.

## Follow-up (favorite is a boolean, not a status)

The human decided `favorite` is not a status. This module only covers the three collection statuses. Ticket 14 refactors the data model (boolean `favorite` column + nullable `status`) and adds favorite query keys / server-fns (`favorite(userId, vinylId)` get/set, plus list-favorites) to this module.

## Auth decisions for HITL tickets

- **`getStatus` returns `null` for anonymous users** (no redirect): a public vinyl page must not bounce anonymous visitors to `/signin` just to read a status badge. The UI can gate on session itself.
- **Set/remove require a session** and redirect to `/signin` on `UnauthorizedError`, matching the `commentOnVinylFn` pattern.
- **Profile listing is a public GET** — no auth, per the ticket.
- Future status UI should call `getUserVinylStatusFn` only when a session exists (or tolerate `null`).
