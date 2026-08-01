# Design the inline per-page search inputs

Type: prototype
Status:
Blocked by: 02

## Question

How should the inline per-page search inputs work, starting with the decorative input on `/database/vinyl` (`src/routes/_appLayout/database/vinyl/index.tsx`), and user search on `/users`?

Design and prototype (via the `/prototype` skill) search that:

- Debounces input and queries the server-side search contract from ticket 02.
- Replaces/filters the grid live, with loading, empty, and error states.
- Keeps the existing "Insert vinyl" button and layout.
- Reuses one shared search-input component across pages (vinyl page, users page) rather than duplicating logic.

Resolves when there's a concrete prototype of the inline search UX, linked as an asset, that the human has reacted to.
