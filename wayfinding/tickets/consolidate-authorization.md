## Question

How should the authorization module be consolidated so it owns all auth rules?

Current state:
- `AuthorizationService` has 1 method: `isSessionUser(userId)` — compares two strings
- Real authorization logic lives in `CommentService.requireCommentAuthorization` (ownership + admin check, lines 97-144)
- The session-fetch-and-guard pattern is copy-pasted 3 times in `src/queries/vinyl/server-fn.ts` (lines 104-178)
- `AuthorizationService` is wired in middleware but never consumed by any query

Design decisions:
1. What methods should the consolidated Authorization module expose? (requireOwnership, requireAdmin, requireSession?)
2. Should the redirect guard (catchTag + redirect to /signin) live in the Authorization module or stay in the server-fns?
3. Should CommentService call AuthorizationService, or should the server-fn layer handle all authorization before calling services?
