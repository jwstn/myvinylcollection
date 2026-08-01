# Add `favorite` to vinyl status enum

Type: task
Status:
Blocked by:

## Question

The status vocabulary is `collected | wishlist | ordered | favorite`. Today the schema and service only know three.

Manual work before the status UI can be decided:

- Add `favorite` to the `userVinyl.status` enum in `src/db/schema.ts`.
- Update the `VinylStatus` union in `src/services/user-vinyl/index.ts` (and any other place the three states are enumerated, e.g. the badge/branding if any).
- Generate + apply a Drizzle migration (`pnpm db:generate` + `db:migrate`) and verify the DB accepts all four states.
- Confirm `setStatus`/`getStatus`/`getVinylsByStatus`/`removeStatus` work with the new state (run `src/services/vinyl/vinyl.test.ts`? user-vinyl has no tests — note that).

AFK where possible; hand the human the precise steps if DB access is needed. Resolves when the enum, migration, and service all accept `favorite`.
