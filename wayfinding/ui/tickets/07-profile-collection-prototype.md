# Design the profile collection section

Type: prototype
Status:
Blocked by: 04

## Question

How should a user's vinyl states aggregate on their profile page (`src/routes/_appLayout/profile/$username.tsx`)?

Design and prototype (via the `/prototype` skill) a collection section that:

- Lists the user's vinyls filtered by status (collected / wishlist / ordered), using `getVinylsByStatus`.
- Lets a visitor (or the profile owner) switch between the three status filters.
- Includes a **favorites section** (favorite is a boolean, not a status) shown the same way as the other states, using the new favorites endpoint from ticket 14.
- Links each vinyl to its detail page; reuses the vinyl card component and the status badge from ticket 06.
- Handles an empty status ("no vinyls collected yet").
- Decides (or flags) whether the section shows on everyone's profile or only your own — see "Not yet specified" on the map.

Resolves when there's a concrete prototype of the section, linked as an asset, that the human has reacted to.
