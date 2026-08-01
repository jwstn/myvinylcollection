# Trigram index + service seam, shipped and green

The first slice of the search feature is implemented and its tests pass. The user recognized the "fast fuzzy search" requirement maps to pg_trgm + GIN (per ticket 02's decision), not a btree or tsvector. The lean-slice contract (vinyl `{id, title, name, artist}`) was added to `src/db/types.ts`, GIN trgm indexes were declared in `src/db/schema.ts` (vinyl name/artist/label, genre title, user name), and the migration required a hand-added `CREATE EXTENSION IF NOT EXISTS pg_trgm` as its first statement because drizzle-kit won't emit extensions.

Along the way the search feature exposed three pre-existing breaks from the "remodule vinyl and repo exports" refactor: the vinyl test imported `VinylRepository` (now `VinylRepo`) and `VinylService.layer` (now `VinylLayer`), and `RepositoryError` was never exported. All three were fixed to get the suite green.

Status: active
Evidence: `src/services/vinyl/vinyl.test.ts` now runs 13/13 green, covering name-weighted ranking (name > artist > label) at the service seam via a fake repo, plus lean slicing and empty-result behavior. `drizzle/0005_warm_tyger_tiger.sql` starts with `CREATE EXTENSION IF NOT EXISTS pg_trgm;`, and `pnpm db:migrate` applied cleanly with all five trgm indexes confirmed live via `pg_indexes`.
Implications: The repo/service seam (SQL in repo, ranking + shape in service) is now the established pattern for search. Next ZPD candidates: the remaining server-fns (`searchGenresFn`, `searchUsersFn`) and query-options wiring (`query-keys.ts`), the ⌘K palette aggregation, and the live-DB smoke test that runs the real query end-to-end.
