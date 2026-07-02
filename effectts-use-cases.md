# EffectTS Use Cases in MyVinylCollection

> **Effect version:** `4.0.0-beta.83` (v4). Several APIs changed from v3 — see inline notes.

The `effect` package is already installed. Below are the most compelling use cases for adopting Effect in this project.

---

## 1. Typed errors + service layer with DI (biggest win)

Currently, errors are untyped throws and every server function imports `db` directly:

```ts
// src/lib/auth.functions.ts — untyped throw
export const ensureSession = createServerFn({ method: "GET" }).handler(async () => {
  const session = await auth.api.getSession({ headers: getRequestHeaders() })
  if (!session) throw new Error("Unauthorized")
  return session
})
```

Effect replaces this with typed errors via `Data.TaggedError` and services via `Context.Service`, making every failure path explicit and dependencies swappable for testing.

### Step 1: Define error types

```ts
// src/lib/errors.ts
import { Data } from "effect"

export class DbError extends Data.TaggedError("DbError")<{ message: string; cause?: unknown }> {}
export class NotFoundError extends Data.TaggedError("NotFoundError")<{ entity: string; id: string }> {}
export class UnauthorizedError extends Data.TaggedError("UnauthorizedError")<{ message: string }> {}
```

### Step 2: Define service tags

> **v4 change:** `Context.Tag` is now `Context.Service`. The string key moves to the second call: `Context.Service<Self, Shape>()("Key")`.

```ts
// src/lib/services.ts
import { Context, Effect } from "effect"
import type { DbError, UnauthorizedError } from "./errors"

export class DbService extends Context.Service<DbService, {
  queryVinyls: () => Effect<Array<{ title: string; artist: string }>, DbError>
  getVinylByTitle: (title: string) => Effect<
    { id: string; title: string | null; artist: string | null } | undefined, DbError
  >
  createVinyl: (data: {
    id: string; title: string; artist: string; label: string
    description: string; releaseDate: number; recordDate: number
    tracklist: Array<{ title: string }>
    genre: Array<{ title: string; value: string }>
  }) => Effect<void, DbError>
}>()("DbService") {}

export class SessionService extends Context.Service<SessionService, {
  getSession: () => Effect<{ user: { id: string; name: string; email: string } }, UnauthorizedError>
}>()("SessionService") {}
```

### Step 3: Implement services (wrapping existing Promise code)

`Effect.tryPromise` in v4 accepts `{ try: (signal: AbortSignal) => Promise<A>, catch: (error: unknown) => E }` or just a function `(signal) => Promise<A>`:

```ts
// src/lib/services-live.ts
import { Effect } from "effect"
import { db } from "#/db"
import { vinyl, genre, vinylGenre } from "#/db/schema"
import { auth } from "#/lib/auth"
import { eq } from "drizzle-orm"
import { DbService, SessionService } from "./services"
import { DbError, UnauthorizedError } from "./errors"

export const DbServiceLive = DbService.of({
  queryVinyls: () =>
    Effect.tryPromise({
      try: () => db.select({ title: vinyl.title, artist: vinyl.artist }).from(vinyl),
      catch: (cause) => new DbError({ message: "Failed to query vinyls", cause }),
    }),

  getVinylByTitle: (title: string) =>
    Effect.tryPromise({
      try: () =>
        db.select({ id: vinyl.id, title: vinyl.title, artist: vinyl.artist })
          .from(vinyl).where(eq(vinyl.title, title))
          .then((rows) => rows[0]),
      catch: (cause) => new DbError({ message: `Failed to fetch vinyl "${title}"`, cause }),
    }),

  createVinyl: (data) =>
    Effect.tryPromise({
      try: async () => {
        await db.transaction(async (tx) => {
          await tx.insert(vinyl).values({
            id: data.id, title: data.title, artist: data.artist,
            label: data.label, description: data.description,
            releaseDate: data.releaseDate, recordDate: data.recordDate,
            tracklist: data.tracklist,
          })
          if (data.genre.length > 0) {
            await tx.insert(vinylGenre).values(
              data.genre.map((g) => ({ vinylId: data.id, genreId: g.title })),
            )
          }
        })
      },
      catch: (cause) => new DbError({ message: "Failed to create vinyl", cause }),
    }),
})

export const SessionServiceLive = SessionService.of({
  getSession: () =>
    Effect.tryPromise({
      try: async () => {
        const { getRequestHeaders } = await import("@tanstack/react-start/server")
        const session = await auth.api.getSession({ headers: getRequestHeaders() })
        if (!session) throw new UnauthorizedError({ message: "No session found" })
        return { user: session.user }
      },
      catch: (cause) =>
        cause instanceof UnauthorizedError
          ? cause
          : new UnauthorizedError({ message: "Session check failed" }),
    }),
})
```

### Step 4: Write Effect flows (pure, testable)

```ts
// src/queries/vinyl/effect.flows.ts
import { Effect } from "effect"
import { DbService, SessionService } from "#/lib/services"

export const getVinylsFlow = Effect.gen(function* () {
  const db = yield* Effect.service(DbService)
  return yield* db.queryVinyls()
})

export const getVinylFlow = (title: string) =>
  Effect.gen(function* () {
    const db = yield* Effect.service(DbService)
    return yield* db.getVinylByTitle(title)
  })

export const createVinylFlow = (data: Parameters<DbService["createVinyl"]>[0]) =>
  Effect.gen(function* () {
    // TODO: is auth required for creating vinyls?
    yield* Effect.service(SessionService)  // auth guard — yields UnauthorizedError if no session
    const db = yield* Effect.service(DbService)
    yield* db.createVinyl(data)
  })
```

### Step 5: Run Effects from existing server functions via `Effect.runPromise`

Existing `createServerFn` handlers need minimal changes — the Effect runs to completion and returns a plain Promise:

```ts
// src/queries/vinyl/server-fn.ts
import { Effect } from "effect"
import { DbService, SessionService } from "#/lib/services"
import { DbServiceLive, SessionServiceLive } from "#/lib/services-live"
import { getVinylsFlow, createVinylFlow } from "./effect.flows"

export const getVinyls = createServerFn({ method: "GET" }).handler(async () => {
  return await Effect.runPromise(
    getVinylsFlow.pipe(Effect.provideService(DbService, DbServiceLive)),
  )
})

export const createVinyl = createServerFn({ method: "POST" })
  .validator(CreateVinylSchema)
  .handler(async ({ data }) => {
    await Effect.runPromise(
      createVinylFlow({ id: crypto.randomUUID(), ...data }).pipe(
        Effect.provideService(DbService, DbServiceLive),
        Effect.provideService(SessionService, SessionServiceLive),
      ),
    )
  })
```

---

## 2. Retry / scheduling for transient DB errors

Effect's `Schedule` replaces manual retry loops or `setTimeout`:

```ts
import { Effect, Schedule } from "effect"

const upsertGenre = (title: string, value: string) =>
  Effect.tryPromise({
    try: () => db.insert(genre).values({ title, value }).onConflictDoNothing(),
    catch: (cause) => new DbError({ message: "Failed to upsert genre", cause }),
  })

// Retry up to 5 times with exponential backoff (100ms, 200ms, 400ms, ...)
export const upsertGenreWithRetry = (title: string, value: string) =>
  Effect.retry(
    upsertGenre(title, value),
    Schedule.exponential(100).pipe(Schedule.recurs(5)),
  )
```

Combine with the service layer above — `createVinylFlow` gets retry for free on serialization conflicts:

```ts
export const createVinylWithRetry = (data: CreateVinylInput) =>
  createVinylFlow(data).pipe(
    Effect.retry(Schedule.exponential(100).pipe(Schedule.recurs(3))),
  )
```

---

## 3. Tracing (replace manual Sentry spans)

Your `.cursorrules` intend to wrap every server function with `Sentry.startSpan()`. Effect's runtime has **built-in tracing** — every Effect can be annotated with `.pipe(Effect.withSpan("name"))` and sub-effects become child spans automatically.

### Setup: OpenTelemetry → Sentry (v4)

> **v4 change:** `@effect/opentelemetry/NodeSdk` now exports a `layer` function that takes a `Configuration` object, instead of `NodeSdk.forService()`.

```sh
pnpm add @opentelemetry/exporter-trace-otlp-http @opentelemetry/sdk-trace-base @opentelemetry/sdk-trace-node @opentelemetry/semantic-conventions
```

```ts
// src/instrumentation.ts
import { NodeSdk } from "@effect/opentelemetry/NodeSdk"
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http"
import { BatchSpanProcessor } from "@opentelemetry/sdk-trace-base"

export const OtelLayer = NodeSdk.layer({
  resource: {
    serviceName: "my-vinyl-collection",
    serviceVersion: "1.0.0",
  },
  spanProcessor: new BatchSpanProcessor(
    new OTLPTraceExporter({
      url: "https://o<org-id>.ingest.sentry.io/api/<project-id>/envelope/",
    }),
  ),
})
```

### Adding spans to Effect workflows

```ts
export const getVinylsFlow = Effect.gen(function* () {
  const db = yield* Effect.service(DbService)
  return yield* db.queryVinyls
}).pipe(Effect.withSpan("getVinyls"))
  //          ↑ every sub-effect (DbService.queryVinyls) is automatically a child span

export const createVinylFlow = (data: CreateVinylInput) =>
  Effect.gen(function* () {
    const session = yield* Effect.service(SessionService)  // child span
    yield* Effect.annotateCurrentSpan({
      "vinyl.title": data.title,
      "user.id": session.user.id,
    })
    const db = yield* Effect.service(DbService)
    yield* db.createVinyl(data).pipe(Effect.withSpan("db.createVinyl")) // explicit child
  }).pipe(Effect.withSpan("createVinyl"))
```

Trace tree in Sentry:
```
createVinyl
├── SessionService.getSession      ← automatic
├── db.createVinyl                  ← explicit child
└── attributes: { vinyl.title, user.id }
```

No manual `startSpan`/`endSpan`, no risk of forgetting to wrap a function — every Effect that runs through the configured runtime reports spans to Sentry automatically.

| Concern | Manual Sentry | Effect tracing |
|---|---|---|
| Span nesting | Manual | Automatic via scope |
| Attributes | `setAttribute()` | `annotateCurrentSpan(...)` |
| Coverage | Easy to miss | Every Effect is traced |
| Error status | Manual `setStatus()` | Auto on `Cause` |
| Boilerplate | Wrap every fn | One `.pipe(Effect.withSpan(...))` |

---

## Promise → Effect bridging reference

Use these to incrementally adopt Effect without rewriting everything at once:

| Function | Purpose |
|---|---|
| `Effect.tryPromise({ try, catch })` | Wrap a Promise, map rejections to a typed error. **Preferred bridge.** |
| `Effect.runPromise(effect)` | Run an Effect → native Promise (rejects on error). |
| `Effect.runPromiseExit(effect)` | Run an Effect → `Promise<Exit<S,E>>` (never rejects). |
| `Effect.match(effect, { onSuccess, onFailure })` | Fold success/failure into a single value (replaces v3's `Effect.either`). |

### Common bridges

```ts
// 1. Inline — wrap a single DB call
export const getGenres = createServerFn({ method: "GET" }).handler(async () => {
  return await Effect.runPromise(
    Effect.tryPromise({
      try: () => db.select().from(genre),
      catch: (cause) => new DbError({ message: "Failed", cause }),
    }),
  )
})

// 2. Via `runPromiseExit` — never throws, always returns a shape with ok/error
export const getVinyls = createServerFn({ method: "GET" }).handler(async () => {
  const exit = await Effect.runPromiseExit(
    getVinylsFlow.pipe(Effect.provideService(DbService, DbServiceLive)),
  )
  if (exit._tag === "Success") return { ok: true as const, data: exit.value }
  return { ok: false as const, error: exit.cause }
})

// 3. Via `match` — fold success/error into a response (replaces v3's `Effect.either`)
import { Effect } from "effect"

export const getVinyls = createServerFn({ method: "GET" }).handler(async () => {
  return await Effect.runPromise(
    Effect.match(getVinylsFlow.pipe(Effect.provideService(DbService, DbServiceLive)), {
      onSuccess: (data) => ({ ok: true as const, data }),
      onFailure: (error) => ({ ok: false as const, error: error.message }),
    }),
  )
})
```

---

## Design improvements beyond 1:1 translation

A literal translation (`throw` → `Effect.fail`, `await db.query` → `Effect.tryPromise`) misses the point. Effect lets you rethink *how* the code is structured. Here are the key improvements.

### 1. Auth as a compile-time requirement (not a manual check)

Currently `ensureSession()` is a server function the caller *might* call — nothing prevents running `createVinyl` without it. With Effect, auth becomes a **required dependency**:

```ts
// The type signature says: "createVinylFlow requires SessionService"
export const createVinylFlow = (data: Input) =>
  Effect.gen(function* () {
    yield* Effect.service(SessionService)  // ← compiler enforces this is provided
    const db = yield* Effect.service(DbService)
    yield* db.createVinyl(data)
  })

// This won't compile — missing SessionService:
Effect.runPromise(
  createVinylFlow(data).pipe(Effect.provideService(DbService, DbServiceLive))
  //                                           ^ SessionService not provided — type error
)
```

The improvement: auth isn't a function you remember to call — it's a **type-level constraint** enforced by the compiler. If a flow needs authentication, it declares `SessionService` as a dependency, and providing it is mandatory.

### 2. Repository pattern (separate data access from business logic)

Currently server functions mix Drizzle queries with business logic. Better: separate a **VinylRepository** (pure data access) from a **VinylWorkflow** (business logic). The workflow depends on the repo interface, not on Drizzle:

```ts
// src/lib/repositories/vinyl-repo.ts
export class VinylRepository extends Context.Service<VinylRepository, {
  insert: (data: {
    id: string; title: string; artist: string; label: string
    description: string; releaseDate: number; recordDate: number
    tracklist: Array<{ title: string }>
  }) => Effect<void, DbError>
  linkGenres: (vinylId: string, genres: Array<{ title: string; value: string }>) => Effect<void, DbError>
  findByTitle: (title: string) => Effect<
    { id: string; title: string | null; artist: string | null } | undefined, DbError
  >
}>()("VinylRepository") {}
```

Now the business logic has **zero imports from Drizzle**:

```ts
// src/queries/vinyl/effect.flows.ts
// No imports from drizzle-orm or #/db/schema — pure business logic
export const createVinylFlow = (data: Input) =>
  Effect.gen(function* () {
    yield* Effect.service(SessionService)
    const repo = yield* Effect.service(VinylRepository)
    yield* repo.insert({ id: crypto.randomUUID(), ...data })
    if (data.genre.length > 0) {
      yield* repo.linkGenres(id, data.genre)
    }
  })
```

The improvement: the business logic is testable with an in-memory `VinylRepository` by providing a different implementation. You can't accidentally import `db` in a flow because there's no `db` module to import from.

### 3. Scoped transactions (composable, auto-cleanup)

The current `db.transaction(async (tx) => { ... })` callback doesn't compose — the transaction handle is only accessible inside the callback. Effect's `Scope` models resources as acquired, used, and released automatically. However, Drizzle only exposes `db.transaction(callback)`, so you can't call `begin`/`commit`/`rollback` directly — you wrap the whole callback in `Effect.tryPromise` instead.

The concept still applies to resources that do expose acquire/release (e.g., a raw `postgres` client or a connection pool):

```ts
// Scoped resource pattern (for APIs that expose acquire/release):
const connection = Effect.acquireRelease(
  Effect.tryPromise(() => pool.connect()),       // acquire
  (conn) => Effect.tryPromise(() => conn.release()), // release
)

// With Drizzle, wrap the transaction callback in Effect.tryPromise:
export const createVinylFlow = (data: Input) =>
  Effect.gen(function* () {
    yield* Effect.service(SessionService)
    yield* Effect.tryPromise({
      try: () =>
        db.transaction(async (tx) => {
          await tx.insert(vinyl).values(...)
          if (data.genre.length > 0) {
            await tx.insert(vinylGenre).values(...)
          }
        }),
      catch: (cause) => new DbError({ message: "Transaction failed", cause }),
    })
  })
```

The improvement: the transaction is a single declarative step in the Effect pipeline — you can add retry, timeout, or tracing around it without restructuring.

### 4. Thin server function adapters

Currently server functions contain business logic. With Effect, they become thin adapters that wire services and run the flow:

```ts
// Before: logic lives inside the handler
export const createVinyl = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    await db.transaction(async (tx) => { ... })  // business logic in here
  })

// After: handler is a thin adapter
export const createVinyl = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    await Effect.runPromise(
      createVinylFlow(data).pipe(
        Effect.provideService(VinylRepository, VinylRepoLive),
        Effect.provideService(SessionService, SessionServiceLive),
      ),
    )
  })
```

The improvement: `createVinylFlow` is framework-agnostic — test it with Vitest without TanStack Start, run it from a CLI script, or serve it via a different transport. The server function is a 5-line glue layer.

### 5. TagCombobox mutation — fix the re-throw bug

The current mutation at `src/components/database/TagCombobox.tsx:85-101` re-throws inside `onError`/`onSettled`, causing unhandled promise rejections:

```ts
onError: (error) => {
  console.error(error)
  throw new Error(error.message)  // ← unhandled promise rejection
},
```

The deeper issue: UI state rollback (`setSelected`, `props.handleChange`) is tangled with the mutation lifecycle. The practical fix is to remove the `throw` lines and handle errors declaratively through the component's own state instead of relying on the mutation lifecycle for UI rollback:

```ts
const addGenreMutation = useMutation({
  mutationFn: async (newGenre: Item) => {
    return await apiClient.post("/api/genre", { json: newGenre }).json()
  },
  onMutate: async ({ title, creatable }, context) => {
    await context.client.cancelQueries({ queryKey: ["genre"] })
    const previousGenre = context.client.getQueryData(["genre"])
    context.client.setQueryData(["genre"], (old) => [...old, newGenre])
    return { previousGenre, newGenre }
  },
  onError: (error, _newGenre, onMutationResult, context) => {
    context.client.setQueryData(["genre"], onMutationResult?.previousGenre)
    // Remove the throw — let the error state propagate through React
    console.error(error)
  },
  onSettled: () => {
    context.client.invalidateQueries({ queryKey: ["genre"] })
  },
})
```

The improvement: no more unhandled rejections, and error handling is consistent with React's declarative model.

---

## Incremental adoption strategy

1. **Define `Data.TaggedError` types** — `DbError`, `NotFoundError`, `UnauthorizedError`
2. **Define `Context.Service` service tags** — `DbService`, `SessionService`, `GenreService`
3. **Implement live services** — wrap existing Drizzle/Better Auth calls with `Effect.tryPromise`
4. **Replace one server function at a time** — write an `Effect` flow, run it with `Effect.runPromise`; the server function still returns a plain Promise, the rest of the codebase is unaffected
5. **Add retry** — wrap flows with `Effect.retry(...)` where needed (e.g., `createVinyl`)
6. **Add tracing** — append `.pipe(Effect.withSpan("name"))` to flows, wire OpenTelemetry once

Focus **server-side first**. TanStack Query on the client already handles data fetching, caching, and mutations well — Effect adds the most value in the server functions, API route handlers, and auth guards where typed errors, DI, and observability matter most.
