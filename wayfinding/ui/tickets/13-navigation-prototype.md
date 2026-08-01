# Design the app navigation and information architecture

Type: prototype
Status:
Blocked by: 02

## Question

The app is getting a `/users` page, ⌘K search, and a polished visual direction. How should navigation hold all of it and stay easy to use?

Design and prototype (via the `/prototype` skill) the navigation (`src/components/navigation/nav.tsx` + `src/routes/_appLayout/route.tsx`) covering:

- What's in the nav: home, vinyl database, users, search affordance (⌘K hint / search field), theme, session/account.
- Whether a search box lives in the nav itself, or only ⌘K + per-page inputs.
- Responsive/mobile behavior (the app currently has no mobile nav).
- How the nav communicates the current section and looks in the monospace direction.

Blocked by the search-mechanism decision only insofar as nav search depends on the search contract — but the nav shell and section structure can be designed first. Resolves when there's a concrete prototype of the nav, linked as an asset, that the human has reacted to.
