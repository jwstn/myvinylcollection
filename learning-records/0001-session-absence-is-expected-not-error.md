# A missing session is an expected outcome, not an error

The user recognized that `authService.getSession` conflates "no active session" (an ordinary state better-auth signals with `null`) with a genuine failure by shipping `UnauthorizedError` in the error channel. That mismatch made the client's `session === null` branches dead code and let `isSessionUser`'s blanket `Effect.catch` silently turn database outages into `false`. The fix models expected absence as `Option<Session>` in the success channel, keeps only genuine failures (`GeneralAuthError`) in `E`, and adds a `requireSession` helper that maps `None` → `UnauthorizedError`.

Status: active
Evidence: The user raised the issue unprompted, pointing at the "session could not be found" handling specifically; the diagnosis (server/client contract disagreement) was confirmed by reading `header-user.tsx`, `auth-restricted-wrapper.tsx`, and `_appLayout/route.tsx`, all of which expect `null`.
Implications: The two-tier error model is now the lens for future sessions. Next ZPD candidates: narrow `Effect.catchTag` recovery vs blanket `catch`, `Either` for two valid result shapes, and defect-vs-expected modeling when designing new service error surfaces. Also worth a future session: whether the repo's `Schema.Unknown` `cause` fields should shrink before crossing the wire.
