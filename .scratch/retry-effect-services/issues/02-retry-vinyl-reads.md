# 02 — Retry vinyl reads on transient failure

**What to build:** browsing and searching the vinyl catalogue survives a brief database blip. The read operations — list all vinyls, look up a vinyl by title, list vinyls by genre, list comments for a vinyl, and search — retry automatically (via the shared retry helper) on a transient database failure, so a momentary connection drop no longer fails the request. Creating a vinyl must keep its current no-retry behavior: a retry could double-insert, so write paths are deliberately excluded.

**Blocked by:** 01 — Transient-failure classifier + shared retry policy

**Status:** done

- [x] Each vinyl read operation retries on a transient database failure and succeeds once the database recovers.
- [x] A permanent failure on any vinyl read still fails immediately, surfaced as the existing domain error.
- [x] Creating a vinyl never retries; its failure behavior is unchanged.
- [x] Tests exercise the read paths against a layer that fails transiently then recovers, using the repo's Effect test helpers.

**Commit:** `51732a9` — retry vinyl reads on transient database failures
