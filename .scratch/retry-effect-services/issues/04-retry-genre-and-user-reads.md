# 04 — Retry genre + user reads on transient failure

**What to build:** looking up genres and users survives a brief database blip. The read operations — look up a genre by title, list the top genres, list all genres, and look up a user by name — retry automatically on a transient database failure via the shared retry helper. The write operations — creating a genre and updating a user — must keep their current no-retry behavior.

**Blocked by:** 01 — Transient-failure classifier + shared retry policy

**Status:** done

- [x] Each genre and user read operation retries on a transient database failure and succeeds once the database recovers.
- [x] A permanent failure on any of those reads still fails immediately, surfaced as the existing domain error.
- [x] Creating a genre and updating a user never retry; their failure behavior is unchanged.
- [x] Tests exercise the read paths against a layer that fails transiently then recovers, using the repo's Effect test helpers.

**Commit:** `64bfc2f` — retry genre and user reads on transient database failures
