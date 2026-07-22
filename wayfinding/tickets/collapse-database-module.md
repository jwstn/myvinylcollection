## Question

How should the Database module be collapsed to eliminate the duplicate connection pool?

Current state:
- `src/db/index.ts` — creates `drizzle(postgres(...))` outside Effect (used by `lib/auth.ts`)
- `src/services/database/index.ts` — creates another `drizzle(postgres(...))` inside an Effect Layer (used by all services)

Two separate postgres connection pools exist. The Effect Database service is shallow (22 lines).

Key decisions:
1. Should `lib/auth.ts` be wired to accept the Effect Database as a dependency, or should it keep its own connection?
2. Does the Database interface stay as `PostgresJsDatabase<typeof schema>`, or should it be wrapped in a richer interface?
3. Should the Database module gain any methods (e.g., a transaction helper), or stay as a bare client pass-through?
