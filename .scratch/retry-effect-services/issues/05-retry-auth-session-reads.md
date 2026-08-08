# 05 — Retry auth session reads on transient failure

**What to build:** session checks on user-facing requests survive a brief infrastructure blip without visibly stalling pages. The session read operations — fetching the current session, requiring a session, and the session-user check — retry automatically on a transient failure via the shared retry helper, using a tighter policy so per-request latency stays bounded (session checks run on nearly every request). Real auth failures — bad credentials, an expired or genuinely absent session — must never retry; they fail through as today.

**Blocked by:** 01 — Transient-failure classifier + shared retry policy

**Status:** done

- [x] Session read operations retry on a transient failure and succeed once the underlying service recovers.
- [x] A tighter retry policy (fewer attempts, shorter backoff) than the database service tickets keeps added per-request latency bounded.
- [x] Real auth failures never retry — no-session, bad-credentials, and expired-session outcomes fail through unchanged.
- [x] Tests exercise the session paths against a layer that fails transiently then recovers, using the repo's Effect test helpers.

**Commit:** `64fd88a` — retry auth session reads on transient failures with a tighter policy
