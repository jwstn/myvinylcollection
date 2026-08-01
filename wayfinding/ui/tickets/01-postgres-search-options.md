# Postgres search options for vinyls and users

Type: research
Status: resolved
Blocked by:

## Question

The destination requires server-side Postgres search over vinyls (name, artist, label, genre) and users (name). Before we decide the mechanism, surface the facts.

Investigate and report:

1. **Mechanisms**: What are the realistic Postgres options — `ILIKE`/`LIKE` with wildcards, `pg_trgm` similarity, full-text `tsvector`/`tsquery`? For each: what it does well, what it costs, whether it needs a migration (e.g. a generated `tsvector` column or the `pg_trgm` extension), and rough fit for a vinyl collection (typos, partial words, ranking).
2. **How each maps to Drizzle + this repo**: How would each be expressed with Drizzle ORM (`sql` template, `ilike`, custom operators) given the existing `VinylRepository` seam (`src/services/vinyl/repository.ts`) and the `createServerFn` pattern in `src/queries/vinyl/server-fn.ts`? Where would search-on-genre (a join through `vinylGenre`) and search-on-user fit?
3. **Query-key + debounce shape**: What does a debounced server-side search look like with TanStack Query + `queryKeys` in this repo (see `src/queries/query-keys.ts`)?
4. **Recommendation**: Pick ONE primary option with a short justification, and note the fields to index.

Read the repo code first (services, queries, middleware), then external docs for Postgres/TanStack Query as needed. Do not implement anything — this ticket surfaces facts only. Report findings; the mechanism choice is a separate grilling ticket blocked by this one.

## Answer

Research resolved by subagent. Recommendation: **pg_trgm** — `CREATE EXTENSION pg_trgm` + GIN `gin_trgm_ops` indexes, queried with Drizzle's native `ilike()`.

- **pg_trgm is a strict superset of plain ILIKE**: write `ilike()` (parameterized, injection-safe, reads cleanly in the repository seam) and the trigram GIN index accelerates `%term%` substring searches for free, while `similarity()`/`word_similarity()` add typo tolerance and `ORDER BY ... DESC` ranking. This matches the as-you-type "floy → Pink Floyd" UX.
- **tsvector rejected**: whole-word only (needs hand-rolled `:*` prefix building), and genre via the m2m join can't be indexed cleanly. Ranking is better but the fit is wrong.
- **Driver**: postgres-js (`prepare: false`) — no constraint; the `@effect/sql-sqlite-bun` dep is unused and irrelevant.
- **Fields to index**: `vinyl.name`, `vinyl.artist`, `vinyl.label` (+ nullable `title`/`description` if wanted), `genre.title` (join side), `user.name`. Genre search = `innerJoin` + `distinctOn(vinyl.id)`.
- **Migration**: `CREATE EXTENSION` must be added manually (drizzle-kit won't emit it) via `npx drizzle-kit generate --custom`.
- **Client**: debounced input (~300ms or `useDeferredValue`), stable query-key prefix `["vinylSearch", term]` / `["userSearch", name]`, `enabled: term.trim().length >= 2`, `staleTime` 60s + `keepPreviousData`. Gate term trimming. If accents matter, wrap both sides in `immutable_unaccent(lower(...))`.
- **match-sorter-utils** is unused dead weight; remove or leave.
- FTS (tsvector) can compose on top of pg_trgm later without blocking this choice.
