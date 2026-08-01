# Search Backend Resources

## Knowledge

- [PostgreSQL: pg_trgm module](https://www.postgresql.org/docs/current/pgtrgm.html)
  The official doc for trigram matching: `%`/`ILIKE` acceleration, `gin_trgm_ops`/`gist_trgm_ops`, `similarity()`. Use for: any claim about what trigram GIN indexes actually do.
- [PostgreSQL: GiST and GIN index types](https://www.postgresql.org/docs/current/indexes-types.html)
  Why GIN suits trigram containment (`ILIKE '%x%'`) better than GiST here.
- [PostgreSQL: LIKE and regular expressions](https://www.postgresql.org/docs/current/functions-matching.html)
  The semantics of `%` wildcards — what a search term actually matches.
- [Drizzle ORM: Indexes & Constraints](https://orm.drizzle.team/docs/indexes-constraints)
  `index(name).using(...)`, operator classes via `.op()`. Use for: the exact Drizzle API used in `src/db/schema.ts`.
- [Drizzle ORM: Migrations](https://orm.drizzle.team/docs/migrations)
  `drizzle-kit generate` / `migrate` workflow and why `CREATE EXTENSION` must be added by hand.
- [Supabase: Postgres search](https://supabase.com/docs/guides/database/postgres/trigram-search)
  Practical guide on enabling pg_trgm in Supabase-hosted Postgres (this app's DB host).

## Wisdom (Communities)

- [PostgreSQL subreddit](https://www.reddit.com/r/PostgreSQL/)
  High-signal discussions on index choice and query planning. Use for: "is my index helping?" sanity checks.
- [Drizzle ORM GitHub Discussions](https://github.com/drizzle-team/drizzle-orm/discussions)
  Maintainers + users. Use for: Drizzle-specific API questions not answered by docs.

## Gaps

- No in-repo doc on the search query-keys / server-fn pattern yet — the lesson sequence will build one as `src/queries/search/*` lands.
