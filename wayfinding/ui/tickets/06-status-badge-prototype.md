# Design the status badge on vinyl cards

Type: prototype
Status: resolved
Blocked by: 04

## Question

How should a vinyl's current-user status appear on cards (`src/components/vinyl/card.tsx`, used in the `/database/vinyl` grid and genre pages)?

Design and prototype (via the `/prototype` skill) a badge that:

- Shows one of collected / wishlist / ordered when the viewer has set it, and nothing when they haven't. A separate star icon marks favorited vinyls (favorite is independent of status — see 14).
- Uses distinct but palette-consistent styling per state (keep the color palette; monospace fits the visual direction).
- Is legible at card size and doesn't clutter the existing card layout.
- Fetches the viewer's statuses for a list of vinyls efficiently (batch query vs per-card) — note if the query module from ticket 04 needs a new list endpoint.
- Notes whether the favorite star is togglable directly on the card or only links to the detail page.

Resolves when there's a concrete prototype of the badge, linked as an asset, that the human has reacted to.

## Resolution

- Three card variants prototyped on `/database/vinyl?variant=A|B|C` (inline title chip / sleeve band / footer meta row). Human picked **variant A — inline title chip**, no changes.
- Folded into `VinylCard` in commit `90a2b7f`: status chip inline next to the album name, favorite star (interactive toggle, auth-gated) in the corner action slot.
- **New list endpoint**: the query module needs a batch endpoint. Added `UserVinylService.getVinylStates(userId, vinylIds)` (single query via `IN`), `getUserVinylStatesFn` server-fn (anonymous → `[]`), and `queryKeys.userVinyl.states(vinylIds)` / `getUserVinylStatesOptions`. Both `/database/vinyl` and `/home/$genreTitle` fetch one batch per grid and pass state down per card. Detail-page mutations invalidate the `["userVinyl", "states"]` prefix so badges stay fresh.
- Favorite star toggles directly on the card (`setUserVinylFavoriteFn`), not just a link to the detail page.
