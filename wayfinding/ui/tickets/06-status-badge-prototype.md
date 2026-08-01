# Design the status badge on vinyl cards

Type: prototype
Status:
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
