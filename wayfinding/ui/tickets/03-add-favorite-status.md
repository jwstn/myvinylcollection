# Add `favorite` to vinyl status enum

Type: task
Status: resolved (superseded — see 14)
Blocked by:

## Question

The status vocabulary is `collected | wishlist | ordered | favorite`. Today the schema and service only know three.

Manual work before the status UI can be decided:

- Add `favorite` to the `userVinyl.status` enum in `src/db/schema.ts`.
- Update the `VinylStatus` union in `src/services/user-vinyl/index.ts` (and any other place the three states are enumerated, e.g. the badge/branding if any).
- Generate + apply a Drizzle migration (`pnpm db:generate` + `db:migrate`) and verify the DB accepts all four states.
- Confirm `setStatus`/`getStatus`/`getVinylsByStatus`/`removeStatus` work with the new state (run `src/services/vinyl/vinyl.test.ts`? user-vinyl has no tests — note that).

AFK where possible; hand the human the precise steps if DB access is needed. Resolves when the enum, migration, and service all accept `favorite`.

## Resolution notes

- **SUPERSEDED by [14-favorite-boolean-column.md](14-favorite-boolean-column.md)** — the human decided `favorite` is NOT a status. It becomes an independent boolean column on `user_vinyl` (and `status` becomes nullable so a row can exist with only a favorite). The status vocabulary stays `collected | wishlist | ordered`. The type/migration/service work below was a step in that direction but is now superseded by the ticket 14 refactor.
- `userVinyl.status` is a plain `text` column in Postgres (migration `0003_tidy_luminals.sql`), so Drizzle's `enum` option is type-level only — **no migration is generated** (`pnpm db:generate` → "No schema changes"). The DB already accepts `favorite`; verified via `pg_constraint` (no check constraint on status).
- Added `favorite` to the schema enum in `src/db/schema.ts`.
- Single source of truth: `src/db/vinyl-status.ts` exports `VINYL_STATUSES`, `VinylStatus`, and `isVinylStatus`; `src/db/schema.ts` and `src/services/user-vinyl/index.ts` both import from it. Service guard uses `isVinylStatus(status)` instead of a literal `===` check.
- Tests: `src/db/vinyl-status.test.ts` (unit tests pinning the vocabulary to the schema enum) and `src/services/user-vinyl/user-vinyl.test.ts` (live-DB smoke: `setStatus`/`getStatus`/`getVinylsByStatus`/`removeStatus` round-trip `favorite` against the real DB, self-cleaning). All unit tests pass.
- Exported `UserVinylService` as a runtime value (`Service` class) to match the vinyl service pattern, so tests can `yield* UserVinylService`.
