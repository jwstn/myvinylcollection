# Design the status control on the vinyl detail page

Type: prototype
Status: resolved (variant A folded in — see below)
Blocked by: 04

## Verdict

Human picked **variant A** (metadata dropdown + independent favorite star). Folded into production:

- New component `src/components/vinyl/user-vinyl-control.tsx` (`UserVinylControl`) — a proper rewrite of the prototype (mutations + error toasts + `onSettled` invalidation), mounted inside the detail page's `<Metadata>` list as a Status dropdown (3 collection states + destructive "Remove status") and a Favorite star row.
- The favorite star is fully functional via the ticket 14 backend (boolean `favorite` column, `setUserVinylFavoriteFn`), not a stub.
- Route `$vinylTitle.tsx` no longer has `?variant=` search validation or the switcher; the prototype file `-status-control-prototype.tsx` was deleted.

## Prototype (UI.md sub-shape A — mounted on the existing vinyl page)

Three structurally different variants of the status control, switchable via `?variant=A|B|C` on the existing
vinyl detail page, with a floating bottom-center switcher bar (arrow keys also cycle; hidden in production):

- **A — Metadata dropdown** *(human's pick)*: a `Status` row in the metadata list; the current status opens a
  dropdown (`DropdownMenuRadioGroup` of the three collection states + a destructive "Remove status" item), plus
  a second `Favorite` metadata row with an independent star toggle. The star is a local-state **stub** until
  ticket 14 lands the boolean column + server-fn.
- **B — Segmented buttons**: an always-visible `ButtonGroup` below the metadata; click to set, click the
  active button again to clear.
- **C — Status card**: a dedicated "Your status" card below the vinyl card; list-style rows + a "Clear status" button.

All three share a `useStatusControl` hook (session + status query + set/remove mutations via the ticket 04
module) and handle logged-out users (a "Sign in to set status" link instead of the control).

- Prototype code: `src/routes/_appLayout/database/vinyl/-status-control-prototype.tsx`
- Switcher mount + `validateSearch`: `src/routes/_appLayout/database/vinyl/$vinylTitle.tsx`
- Try it: `/database/vinyl/<title>?variant=A` (or B / C)

## Question

How should setting a vinyl's state look and behave on the vinyl detail page (`src/routes/_appLayout/database/vinyl/$vinylTitle.tsx`)?

Design and prototype (via the `/prototype` skill) a control that:

- Shows the current user's status for this vinyl (none / collected / wishlist / ordered) — favorite is a separate star, not a status (see 14).
- Lets the user pick one of the three states, change it, and remove/clear it.
- Uses `setStatus`/`getStatus`/`removeStatus` from the wired query module (ticket 04).
- Handles logged-out users (the vinyl page is public; only comment/auth parts are restricted).
- Fits the existing page layout and the repo's component pattern (shadcn/ui + `src/components/ui/*`).

Resolves when there's a concrete prototype of the control, linked as an asset, that the human has reacted to.

## Human feedback so far

- "I prefer variant A." — metadata dropdown wins.
- "Favorite should not be part of this [status control]" — favorite is a typical star, independent of collection state (collected/ordered/wishlist). Landed as boolean `favorite` column (14) + star on every vinyl display surface + profile favorites section (07).
