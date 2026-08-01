# Extend the ⌘K command menu with search

Type: prototype
Status:
Blocked by: 02

## Question

How should the global ⌘K palette (`src/components/command-menu.tsx`) surface vinyl and user search alongside its existing navigation and theme commands?

Design and prototype (via the `/prototype` skill) a palette that:

- Searches vinyls and users as the user types, using the search contract from ticket 02 (server-side, debounced).
- Groups results (e.g. "Vinyls" / "Users") and navigates to `/database/vinyl/$vinylTitle` or `/profile/$username` on select.
- Keeps the existing navigation + theme groups.
- Falls back gracefully when the search backend isn't ready or returns nothing.

Resolves when there's a concrete prototype of the extended palette, linked as an asset, that the human has reacted to.
