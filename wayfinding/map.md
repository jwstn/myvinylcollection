# Architecture Improvement Map

## Destination

All architecture candidates resolved and implemented: auth unified, Database collapsed, dead modules deleted, authorization consolidated, N+1 fixed, error types unified, dependency inversion fixed, Effect services refactored with `layerNoDeps` pattern, tests written for VinylService. The codebase has real seams (not hypothetical ones), no duplicate connections, and modules with genuine depth.

## Notes

- Architecture vocabulary from `/codebase-design`: module, interface, depth, seam, adapter, leverage, locality
- Domain context: vinyl collection app with Effect-TS services, Drizzle ORM, TanStack Router/Query, better-auth
- Effect `Context.Service` pattern with `layerNoDeps` + `Live` composition — seams are active (tests use `fakeRepositoryLayer`)
- The middleware (`src/middleware/effect.ts`) is the real composition layer, not `src/services/app.ts`
- No ADRs exist; no CONTEXT.md exists yet

## Decisions so far

- **Delete dead modules** — Supabase service (29 lines, orphaned), db-collections (20 lines, orphaned), and app.ts (partial composition layer) deleted. @supabase/supabase-js dependency removed. Middleware confirmed as the real composition point. Commit: `533f6b8`.
- **Fix N+1 query in Vinyl lookup** — getVinyl's 3-query loop (vinyl → vinyl_genre → genre × N) replaced with a single JOIN. Handles vinyl with 0 genres via fallback. Commit: `a09e9f3`.
- **Unify auth wiring** — AuthenticationService + SessionService merged into AuthService. Headers passed as parameters (no global getRequestHeaders()). 5 import sites collapsed to 1 module. Commit: `769d977`.
- **Collapse Database module** — Single postgres connection in services/database. Deleted duplicate db/index.ts. lib/auth.ts imports from services/database. Commit: `c5fcd46`.
- **Fix type dependency inversion** — Types defined in db/types.ts. queries/*/types.ts re-export from there. Services import from db/types. Commit: `e65d30d`.
- **Unify UnauthorizedError classes** — Single definition in services/errors.ts. Auth and user services import from shared location. Commit: `71e4e91`.
- **Consolidate authorization** — Deleted AuthorizationService (dead code). isSessionUser moved into AuthService. Commit: `60d03a7`.
- **Unify error model** — All domain errors in db/errors.ts, shared in services/errors.ts. All TaggedErrorClass. Commit: `a053de7`.
- **Share query key constants** — queries/query-keys.ts with factory functions. Commit: `534d393`.
- **Extract VinylRepository** — Raw Drizzle queries behind a seam in services/vinyl/repository.ts. Commit: `d9d96c5`.
- **createEffectServerFn** — Deferred: TanStack Start types don't play well with generic abstraction. Boilerplate is the framework's price.
- **Type runEffect** — ServiceLayer type provides compile-time safety. Commit: `87e3938`.
- **Fix Effect code review bugs** — All 16 issues: service tag normalization, Database leak in UserService, GenreService span names, unsafe VinylStatus cast, auth signOut async/await, Database.Live consolidation, env var assertion, VinylWithComment type import. No commit yet (bundled with refactor below).
- **Refactor VinylService + VinylRepository to Effect `Context.Service`** — Both now use `layerNoDeps` + `Live` composition pattern. Repository decoupled from Drizzle `$inferSelect` types. `findByTitle` uses left join (eliminates separate `findSingleByTitle`). `VinylService.Live` composes `VinylRepository.layerNoDeps` + `layerNoDeps`.
- **Write VinylService tests** — 11 tests with `fakeRepositoryLayer` + `Effect.flip()` for error assertions. Vitest `unit` project added to `vite.config.ts`.
- **Biome formatting** — Fixed import ordering, `type` keyword on type-only imports, consistent formatting across `src/services/vinyl/` and `src/middleware/effect.ts`.

## Next candidates

- **Tests for GenreService, CommentService, UserService, UserVinylService** — Same `fakeRepositoryLayer` pattern as VinylService.
- **Effect-aware Database service** — Could expose typed query methods for stronger seams.
- **CreateVinylInput validation** — Effect Schema at the boundary instead of relying on mutation function.
- **Auth middleware** — Session validation repeats across 3 comment functions; extract once more call sites exist.

## Out of scope

- Replacing better-auth with a different auth provider
- Migrating away from Effect-TS
- Changing the database from Postgres to something else
- UI component refactoring (the form field duplication is a separate effort)
