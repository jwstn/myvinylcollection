# Design the profile collection section

Type: prototype
Status: resolved (variant B folded in — see below)
Blocked by: 04

## Verdict

Human picked **variant B** (shelf rail — always-visible filter rail with counts + icons, card grid for the active group). Folded into production:

- New component `src/components/profile/collection.tsx` (`ProfileCollection`) — Variant B re-rendered against the real backend, mounted on `src/routes/_appLayout/profile/$username.tsx`.
- Data gap closed: new `UserVinylService.getProfileCollection(userId)` returns the four groups (`collected` / `wishlist` / `ordered` / `favorites`) as joined vinyl + genre rows in one DB query, deduped per vinyl (first genre kept). Exposed via `getUserProfileCollectionFn` (GET, public) + `getUserProfileCollectionOptions(userId)` + `queryKeys.userVinyl.profileCollection`.
- Genre on profile cards is now real (was `null` in the prototype) — resolves that open flag.
- Route no longer has `?variant=` search validation, the variant-gated loader prefetch, or the switcher; the prototype files were removed from main.
- Prototype captured as primary source on the throwaway branch `prototype/profile-collection-07` (includes the `tabs.tsx` `data-horizontal`/`data-vertical` bugfix and `vite-env.d.ts`, which main did not keep — `Tabs` is unused outside the prototype).
- Live-DB smoke test for `getProfileCollection` added to `src/services/user-vinyl/user-vinyl.test.ts`.

### Still open (flagged, not blocking)

- **Favorite star is viewer-centric**: `VinylCard`'s star toggles the *viewer's* favorite. On a profile it currently displays filled only in the Favorites group and always mutates the viewer's own favorites. Decide: read-only star on profiles, or an owner-vs-viewer state param.
- **Everyone's profile vs your own?**: the section renders on every profile (public GETs); empty states are owner-aware (owner sees a "Browse the database" CTA). Revisit when the map's "Not yet specified" is decided.

## Prototype (UI.md sub-shape A — mounted on the existing profile page)

Three structurally different variants, gated by `?variant=` on the existing profile route with a floating bottom-center switcher (arrow keys also cycle; hidden in production):

- **A — Tabs**: horizontal tab bar (Collected / Wishlist / Ordered / Favorites) with per-tab counts; one card grid at a time. Required a real bugfix: `tabs.tsx` never set `data-horizontal`/`data-vertical`, so base-ui's list/content rendered side-by-side.
- **B — Shelf rail** *(human's pick)*: sticky two-column layout; always-visible filter rail with counts + icons, card grid for the active group.
- **C — Ledger list**: no tabs/filter — all four groups stacked as sections, each vinyl a compact row (name — artist — year — status chip); badge reuse.

Prototype code + handover notes are on branch `prototype/profile-collection-07` (`src/routes/_appLayout/profile/-collection-prototype.tsx`, `src/components/prototype/switcher.tsx`). At prototype time the status/favorites endpoints returned vinyl **IDs only**, so details were resolved client-side from the full vinyl list — replaced by `getProfileCollection` in production.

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

## Human feedback so far

- "I like variant B the most" (after variant A's tabs were refactored) — shelf rail wins.
- Remaining flags for a later ticket: viewer-centric favorite star on profiles; owner-only vs everyone's profile.
