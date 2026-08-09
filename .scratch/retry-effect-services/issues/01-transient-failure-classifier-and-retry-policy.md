# 01 — Transient-failure classifier + shared retry policy

**What to build:** the reusable mechanism that every other retry ticket stands on. Provide a single, unit-tested classifier that tells a transient infrastructure failure (database connection reset or terminated, pool timeout) apart from a permanent one (validation, constraint, missing row), and a shared retry helper that wraps an effect with a standard exponential-backoff schedule with jitter, a bounded number of attempts, and a predicate that only retries failures the classifier recognises as transient. The helper must accept the service error type used across this codebase (tagged errors carrying a `cause`), and must retry only while the classifier says the failure is transient — permanent failures must pass through untouched on the first attempt. No existing service behaviour changes in this ticket.

**Blocked by:** None — can start immediately.

**Status:** done

- [x] A pure, unit-tested classifier distinguishes transient causes (connection reset, connection terminated, pool timeout) from permanent ones, matching the postgres client's actual error surface used in this repo.
- [x] A shared retry helper applies exponential backoff with jitter, a bounded attempt count, and interrupts cleanly on fiber interruption.
- [x] The helper retries only when the classifier marks the failure transient; permanent failures surface immediately, unmodified.
- [x] Tests use the repo's existing Effect test helpers; the classifier's behavior is verified against realistic transient and permanent causes.

**Commits:** `3fbad80` (add transient-failure retry helper for effect services), `dfeb2e3` (restore jitter and make retry tests deterministic with TestClock)
