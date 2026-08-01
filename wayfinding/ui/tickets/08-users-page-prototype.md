# Design the /users browse and search page

Type: prototype
Status:
Blocked by: 02

## Question

How should the `/users` page (search + browse all users) look and behave?

Design and prototype (via the `/prototype` skill) a page that:

- Lists all users with name, avatar, and a link to each profile.
- Searches users by name server-side, per the search contract from ticket 02 (debounced input, query key, empty/loading states).
- Fits the app's visual direction (monospace, existing palette) and the component pattern.
- Is reachable from navigation (the nav component currently hints at searching users — see `src/components/navigation/nav.tsx`).

Resolves when there's a concrete prototype of the page, linked as an asset, that the human has reacted to.
