# Choose the search mechanism and fields

Type: grilling
Status: resolved
Blocked by: 01

## Question

Given the facts surfaced in the Postgres search options research, decide:

- Which mechanism (ILIKE vs pg_trgm vs tsvector) drives vinyl and user search.
- Which fields are searchable (vinyl: name/artist/label/genre? user: name only?) and how they're combined.
- How results are ranked and whether genre matches surface as separate hits.
- What the server-fn + query-key shape is (search term + debounce + cache key).

This is a HITL decision — grilling conversation, one question at a time. Resolves to a concrete search contract that tickets 07, 08, and 09 build against.

## Answer

Search contract, locked by grilling:

- **Mechanism**: `pg_trgm` — `CREATE EXTENSION pg_trgm` + GIN `gin_trgm_ops` indexes (vinyl.name/artist/label, genre.title, user.name), queried with Drizzle's native `ilike()`. Extension added manually via `drizzle-kit generate --custom` (drizzle-kit won't emit it).
- **Searchable fields**: `vinyl.name`, `vinyl.artist`, `vinyl.label`, `genre.title`, `user.name`. `vinyl.description` excluded.
- **Ranking**: name-weighted — name matches rank above artist, then label, then genre.
- **Genre surfacing**: genre matches are their own group, shown alongside Vinyls and Users groups; group headings appear only when more than one group is non-empty. Genre select navigates to `/home/$genreTitle`.
- **API shape**: one server-fn per group — `searchVinylsFn`, `searchGenresFn`, `searchUsersFn` — each returning lean slices: vinyl `{id, title, name, artist}`, genre `{title, value}`, user `{id, name, image}`. Fetch full records on click (fetch-on-click).
- **Aggregation**: the ⌘K palette composes the three per-group fns with Effect `Effect.all` (parallel, built-in abort signals), then follows the repo's existing server-fn + TanStack Query pattern. Per-page pages call only their group's fn.
- **Term threshold**: queries fire at ≥2 trimmed chars, debounced ~300ms; `enabled` gates the query; empty/short terms show no results, not an error.
- **Query keys**: stable prefix per group — `["vinylSearch", term]`, `["genreSearch", term]`, `["userSearch", term]` — with `keepPreviousData` + longer staleTime, per ticket 01's research.
