## Question

How should the three duplicate UnauthorizedError classes be unified?

Current state — structurally identical types that cannot be caught interchangeably:
- `src/services/authentication/index.ts:9` — `class UnauthorizedError extends Schema.TaggedClass`
- `src/services/session/index.ts:17` — `class UnauthorizedError extends Schema.TaggedClass`
- `src/services/user/index.ts:11` — `class UnauthorizedError extends Schema.TaggedClass`
- `src/services/comment/index.ts:43` — `UnauthorizedCommentActionError` (different name, same shape)

The catch-tag logic in `src/queries/vinyl/server-fn.ts` uses `Effect.catchTag("UnauthorizedError", ...)` but only catches one flavor.

Decision: where should the shared error type live? Should all four become one `UnauthorizedError`, or should `UnauthorizedCommentActionError` stay separate?
