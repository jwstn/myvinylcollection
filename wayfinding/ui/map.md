# Polished UI Map

## Destination

A polished, cohesive, production-quality UI for the whole myvinylcollection app — monospace font, existing color palette, components standardized to one pattern — that ships: server-side Postgres search for vinyls and users (global ⌘K palette + inline per-page search + a new `/users` browse page), and per-user vinyl status setting (`collected` / `wishlist` / `ordered`) with the control on the vinyl detail page, a status badge on vinyl cards, and a status-filtered collection section on user profiles — plus an independent `favorite` star on every vinyl display surface and a favorites section on profiles.

## Notes

- Domain: vinyl collection + social app. Stack: React 19, TanStack Start (file routes) + TanStack Query, Effect-TS services, Drizzle ORM + Postgres, better-auth, shadcn/ui + Tailwind v4, Storybook, Vitest, Biome.
- The status backend already exists: `UserVinylService` (`setStatus`/`getStatus`/`getVinylsByStatus`/`removeStatus`) wired in `src/middleware/effect.ts` — but there is no query/server-fn wiring and no UI. `userVinyl.status` enum is `collected | wishlist | ordered`; **`favorite` is not a status** — the human decided it's an independent boolean column (ticket 14 refactors it).
- Search: no search server-fns or query keys exist. The input on `/database/vinyl` is decorative; the ⌘K `CommandMenu` only navigates + toggles theme. `@tanstack/match-sorter-utils` is installed but server-side Postgres search was chosen.
- Visual direction (from grilling): monospace font, keep the current palette, "checks all boxes" usability, components updated to follow one pattern. No new design system.
- Skills to consult when resolving tickets: `/grill-me`, `/codebase-design`, `/tdd`, `/implement`. Stories live in `src/stories/`; the component library is Storybook-backed.
- Tracker convention (local markdown, per `issue-tracker-local.md`): map + child files under `wayfinding/ui/`; tickets numbered `NN-<slug>`; `Type:` line records `research`/`prototype`/`grilling`/`task`; `Status:` records `claimed`/`resolved`; `Blocked by: NN, NN` records dependencies.

## Decisions so far

- **Search UX** — Global ⌘K palette extended to search vinyls + users, AND inline per-page search inputs wired up (both). A new `/users` browse page lists/searches all users.
- **Postgres search options** — [01-postgres-search-options.md](tickets/01-postgres-search-options.md) — recommended mechanism is `pg_trgm` (extension + GIN `gin_trgm_ops` indexes) queried via Drizzle `ilike()`, a superset of plain ILIKE that adds typo tolerance and ranking; genre via join with `distinctOn(vinyl.id)`; `CREATE EXTENSION` added by hand in a custom migration; debounced client with `["vinylSearch", term]` / `["userSearch", name]` query keys + `keepPreviousData`. Mechanism choice still to be locked by the human in ticket 02.
- **Search mechanism & contract** — [02-search-mechanism-decision.md](tickets/02-search-mechanism-decision.md) — `pg_trgm` chosen. Searchable: `vinyl.name`/`artist`/`label`, `genre.title`, `user.name`. Name-weighted ranking. Genre matches form their own group; group headings (Vinyls/Genres/Users) render only when >1 group is non-empty; genre select → `/home/$genreTitle`. One server-fn per group returning lean slices (vinyl `{id,title,name,artist}`, genre `{title,value}`, user `{id,name,image}`), fetch-on-click for full records; palette composes via `Effect.all`; ≥2 chars, ~300ms debounce.
- **Status UX** — Setting a status lives on the vinyl detail page only; vinyl cards just badge the current status. Human picked **variant A** (metadata dropdown) from the ticket 05 prototype.
- **Status badge** — Human picked **variant A** (inline title chip) from the ticket 06 prototype: status chip sits next to the album name on the card, favorite star (interactive, auth-gated) in the corner action slot. Grids fetch viewer state in **one batch query** (`getVinylStates` via `IN`), not per-card.
- **Status vocabulary** — `collected`, `wishlist`, `ordered`. `favorite` is **not** a status: it's an independent boolean on `user_vinyl`, toggled by a star anywhere a vinyl is displayed (detail page, cards), with a favorites section on profiles. Requires schema + service + query change (ticket 14).
- **Collection view** — A user's profile shows a status-filtered collection section (uses existing `getVinylsByStatus`) plus a favorites section shown like the other states.
- **Search engine** — Server-side Postgres search (SQL over ILIKE/tsquery), not client-side match-sorter.
- **Visual direction** — Monospace font, keep palette, cohesive and easy-to-use, components standardized to one pattern.

## Not yet specified

- What the `/users` browse page shows beyond a search box (grid? table? avatars?) — sharpens once the vinyl search UI is designed.
- Whether the profile collection section shows statuses on other people's profiles or only your own.
- Whether the new vinyl status flow needs optimistic updates or can wait on query invalidation.
- The home page's future — "Recently added" + genre chips stays for now; whether search replaces/augments it is undecided.
- How the monospace font is loaded (Google Fonts vs bundled vs system font stack) — decided in the font ticket.

## Out of scope

- Changing the color palette or building a new design system (palette is kept).
- Replacing better-auth, Effect-TS, Postgres, or the TanStack stack.
- Vinyl data import/export (Discogs, CSV) — collection data entry stays manual.
- Social features beyond statuses (friends, follows, messaging) — the nav currently hints at "befriend" but it's not in scope.
- The existing architecture-improvement effort (`wayfinding/map.md`) — UI work doesn't re-litigate service seams except where search/status need new query surfaces.
