# Architecture Improvement Map

## Destination

All 7 architecture candidates resolved and implemented: auth unified, Database collapsed, dead modules deleted, authorization consolidated, N+1 fixed, error types unified, dependency inversion fixed. The codebase has real seams (not hypothetical ones), no duplicate connections, and modules with genuine depth.

## Notes

- Architecture vocabulary from `/codebase-design`: module, interface, depth, seam, adapter, leverage, locality
- Domain context: vinyl collection app with Effect-TS services, Drizzle ORM, TanStack Router/Query, better-auth
- Effect `Context.Service` pattern is used throughout services — seams are enabled but mostly unused (only `Live` adapters exist)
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

## Not yet specified

- How should the unified auth module's interface be shaped? (depends on: understanding all call sites)
- Where should shared error types live? (depends on: auth unification shape)
- What methods should the consolidated Authorization module expose? (depends on: auth unification)
- Should the database abstraction grow beyond PostgresJsDatabase? (depends on: whether test doubles are in scope)

## Out of scope

- Replacing better-auth with a different auth provider
- Migrating away from Effect-TS
- Changing the database from Postgres to something else
- UI component refactoring (the form field duplication is a separate effort)
- Adding test coverage (this effort is about architecture, not test suites)
