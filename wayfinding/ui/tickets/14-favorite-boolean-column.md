# Refactor `favorite` to an independent boolean column

Type: task
Status: resolved
Blocked by: 05 (prototype star is a local-state stub until this lands)

## Question

The human decided `favorite` is NOT a status: it's a "typical star" that marks favorite vinyls, independent of collection state (collected / wishlist / ordered). Today `favorite` is the 4th value of the `user_vinyl.status` enum (added in ticket 03, now superseded).

Refactor so a vinyl can be favorited without a status, and starred from any surface that displays a vinyl (detail page + cards) plus a profile favorites section:

- Schema (`src/db/schema.ts`): add a `favorite` boolean column to `user_vinyl` (default `false`), and make `status` nullable so a row can exist with only a favorite set.
- Migration: `pnpm db:generate` + `db:migrate`; backfill existing `status = 'favorite'` rows into the new boolean (then they become statusless favorites).
- Vocabulary: `VINYL_STATUSES` in `src/db/vinyl-status.ts` shrinks back to `collected | wishlist | ordered`; drop `favorite` from `VinylStatus`/`isVinylStatus`.
- Service (`src/services/user-vinyl/index.ts`): add `setFavorite`/`getFavorite` (and a `getFavoriteVinyls` list) alongside the status methods.
- Query module (`src/queries/user-vinyl/*`): add favorite query keys + server-fns (`getUserVinylFavoriteFn`, `setUserVinylFavoriteFn` POST, list-favorites GET for profiles) mirroring the status ones from ticket 04; session rules match ticket 04's auth decisions.
- Tests: update `src/db/vinyl-status.test.ts` and `src/services/user-vinyl/user-vinyl.test.ts` (drop `favorite` from status round-trips; add favorite round-trips).

Resolves when the schema/migration/service/query module all treat `favorite` as a boolean, TypeScript passes, and the live-DB smoke test round-trips both a status and a favorite on the same row.

## Resolution notes

- **Schema** — `userVinyl.status` in `src/db/schema.ts` is now nullable; new `favorite` boolean column (`.notNull().default(false)`). `VINYL_STATUSES` in `src/db/vinyl-status.ts` is back to `collected | wishlist | ordered`.
- **Migration** — `drizzle/0006_fearless_vengeance.sql`: drops NOT NULL on `status`, adds `favorite` (default false), then backfills `UPDATE ... SET favorite = true, status = NULL WHERE status = 'favorite'`. Applied to the live DB; verified via `information_schema`.
- **Service** — `src/services/user-vinyl/index.ts`: added `setFavorite` (upsert true / unset-false with row cleanup), `getFavorite`, `getFavoriteVinyls`; `removeStatus` now only nulls `status` and deletes the row when no favorite remains (so a statusless favorite row survives). New error `CouldNotSetUserVinylFavoriteError`.
- **Query module** — query keys `favorite(vinylId)`, `setFavorite(vinylId)`, `favorites(userId)`; server-fns `getUserVinylFavoriteFn` (GET, `false` when anonymous), `setUserVinylFavoriteFn` (POST, session required, redirects to `/signin` on `UnauthorizedError`), `getUserFavoriteVinylsFn` (GET, public); query-options `getUserVinylFavoriteOptions`, `getUserFavoriteVinylsOptions`. Auth rules mirror ticket 04's decisions.
- **UI** — the favorite star in `UserVinylControl` (from ticket 05) calls `setUserVinylFavoriteFn` and invalidates `queryKeys.userVinyl.favorite(vinylId)`; no longer a stub.
- **Verified** — `tsc --noEmit` at baseline (54 pre-existing errors, 0 from this work), `biome check` clean, unit suite 17/17 (live-DB smoke now round-trips status + favorite on one row and checks row cleanup semantics).
