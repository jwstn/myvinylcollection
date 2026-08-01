# Design the status control on the vinyl detail page

Type: prototype
Status:
Blocked by: 04

## Question

How should setting a vinyl's state look and behave on the vinyl detail page (`src/routes/_appLayout/database/vinyl/$vinylTitle.tsx`)?

Design and prototype (via the `/prototype` skill) a control that:

- Shows the current user's status for this vinyl (none / collected / wishlist / ordered / favorite).
- Lets the user pick one of the four states, change it, and remove/clear it.
- Uses `setStatus`/`getStatus`/`removeStatus` from the wired query module (ticket 04).
- Handles logged-out users (the vinyl page is public; only comment/auth parts are restricted).
- Fits the existing page layout and the repo's component pattern (shadcn/ui + `src/components/ui/*`).

Resolves when there's a concrete prototype of the control, linked as an asset, that the human has reacted to.
