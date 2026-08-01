# Mission: Postgres search, from index to server function

## Why
The user is adding fuzzy search to the `myvinylcollection` app (React + TanStack Start + Drizzle + Effect). They implemented the first vertical slice themselves with an agent: trigram GIN indexes, a migration, and a search backend behind a repo/service seam. They want to understand — and be able to reproduce — that whole path: *why* a plain `ILIKE '%term%'` was not enough, *how* the index is declared in Drizzle and shipped in a migration, and *how* the search is sliced into lean results and surfaced through a server function. The goal is search that is correct, fast, and testable — not copy-pasted.

## Success looks like
- Explain why a leading-wildcard `LIKE '%x%'` can't use a btree index, and why `pg_trgm` + GIN fixes that.
- Add a trigram index to a column in `src/db/schema.ts` and get it into a migration — including the `CREATE EXTENSION` step drizzle won't emit.
- Trace a search term end-to-end: repo query → service ranking → lean slice → server function → query options.
- Justify the repo/service split: SQL stays in the repo, ranking and shape stay in the service, so the ranking is unit-testable at the service seam.

## Constraints
- One lesson = one tight piece of the search stack, small enough to finish in a session.
- Every claim about Drizzle/Postgres is verified against this repo (`src/db/schema.ts`, `drizzle/*.sql`) or the official docs, never from memory.
- "Teach, then implement": a short lesson, then (if relevant) the next slice applied to the repo together.

## Out of scope
- tsvector / full-text ranking and `similarity()` scoring internals. (We deliberately chose trigram ILIKE + app-side ranking for this feature.)
- Frontend UI polish of the search inputs. (Tickets exist; this mission is the backend path.)
- Effect error-channel modeling (that's the other mission: `/MISSION.md`).

## Related
- This workspace is fully separate from the Effect teaching track at the repo root (`lessons/`, `reference/`, `learning-records/` there belong to that mission).
