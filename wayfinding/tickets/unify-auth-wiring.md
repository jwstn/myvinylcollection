## Question

How should the auth wiring be unified into one module with a clean seam?

Current state: 5 files independently import better-auth:
- `src/lib/auth.ts` — server-side betterAuth() instance
- `src/lib/auth-client.ts` — client-side createAuthClient()
- `src/services/authentication/index.ts` — Effect service wrapping auth.api (signUp, signIn, signOut)
- `src/services/session/index.ts` — Effect service wrapping auth.api.getSession
- `src/routes/api/auth/$.ts` — auth.handler() catch-all

Additionally, HTTP request headers leak into the Effect layer via `getRequestHeaders()` from `@tanstack/react-start/server` in both AuthenticationService and SessionService.

Key design decisions needed:
1. Should AuthenticationService and SessionService merge into one AuthService, or stay separate?
2. How should HTTP headers be passed — as a parameter to the seam, or via an Effect Context?
3. How should the API route handler (`api/auth/$.ts`) fit — behind the seam or outside it?
4. What happens to `lib/auth.ts` and `lib/auth-client.ts` — absorbed into the module or kept as thin config?
