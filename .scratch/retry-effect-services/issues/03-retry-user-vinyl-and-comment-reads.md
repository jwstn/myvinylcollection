# 03 — Retry user-vinyl + comment reads on transient failure

**What to build:** reading a collector's vinyl state and reading comments survive a brief database blip. The read operations — a vinyl's status, the vinyls with a given status, whether a vinyl is favorited, the favorited vinyls, the combined state of a set of vinyls, and the comments on a vinyl — retry automatically on a transient database failure via the shared retry helper. The write operations — setting/removing a status, setting/unsetting a favorite, and creating/editing/deleting a comment — must keep their current no-retry behavior, since retrying them could double-apply the change.

**Blocked by:** 01 — Transient-failure classifier + shared retry policy

**Status:** done

- [x] Each user-vinyl and comment read operation retries on a transient database failure and succeeds once the database recovers.
- [x] A permanent failure on any of those reads still fails immediately, surfaced as the existing domain error.
- [x] Status/favorite writes and comment writes never retry; their failure behavior is unchanged.
- [x] Tests exercise the read paths against a layer that fails transiently then recovers, using the repo's Effect test helpers.

**Commit:** `75027af` — retry user-vinyl reads on transient database failures
