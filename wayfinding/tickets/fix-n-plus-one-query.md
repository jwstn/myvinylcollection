## Question

How should the N+1 query in `getVinyl` (src/services/vinyl/index.ts:109-144) be replaced with a JOIN?

Current behavior: fetches vinyl, then vinyl_genre associations, then each genre individually in a loop. A vinyl with 3 genres = 5 DB round-trips.

The pattern to follow already exists in `getVinylBasedOnGenre` (line 147) which uses `innerJoin`.

Investigate: can we replicate that JOIN pattern here? Are there edge cases (vinyl with 0 genres, genre with no matching vinyl)? What's the correct return shape?
