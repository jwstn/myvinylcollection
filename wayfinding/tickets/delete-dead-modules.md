## Question

What is the simplest, safest way to delete the three dead modules (Supabase service, db-collections, app.ts) without breaking anything?

Files involved:
- `src/services/supabase/index.ts` — 29 lines, never imported
- `src/db-collections/index.ts` — 20 lines, never imported  
- `src/services/app.ts` — 9 lines, only wires VinylService + SentryLive (middleware does the real work)

Investigate: are there any hidden imports, dynamic imports, or barrel re-exports that pull these in? Confirm they're truly dead, then delete them.
