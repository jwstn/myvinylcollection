# Sentry + Effect Traces Integration Plan

## Phase 1: Complete Sentry TanStack Start Client Integration

### Step 1.1 — Client-side Sentry Initialization

Create `src/integrations/sentry/client.ts`:

```ts
import * as Sentry from "@sentry/tanstackstart-react"

if (!import.meta.env.SSR) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
    tracesSampleRate: 1.0,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  })
}
```

**Why the SSR guard?** `router.tsx` runs on both client and server. `browserTracingIntegration` and `replayIntegration` are browser-only APIs that don't exist in the SSR context. Server-side Sentry initialization is handled separately via `instrument.server.mjs`.

Import in `src/router.tsx` (before any other imports to initialize early):

```ts
import "./integrations/sentry/client"
```

### Step 1.2 — Wrap App in `Sentry.ErrorBoundary`

In `src/routes/__root.tsx`, import Sentry and wrap `RootDocument`:

```tsx
import * as Sentry from "@sentry/tanstackstart-react"

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <Sentry.ErrorBoundary
      fallback={({ error }) => (
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600">
            Something went wrong
          </h1>
          <pre className="mt-4 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : String(error)}
          </pre>
        </div>
      )}
    >
      <html lang="en">
        {/* ... existing content ... */}
      </html>
    </Sentry.ErrorBoundary>
  )
}
```

**Note:** `error` is typed as `unknown` by Sentry. Always guard with `instanceof Error` or `String()` before rendering.

### Step 1.3 — Instrument Route Loaders

Wrap existing route loader functions with `Sentry.startSpan`. Example for `home/route.tsx`:

```tsx
import * as Sentry from "@sentry/tanstackstart-react"

export const Route = createFileRoute("/_appLayout/home")({
  loader: ({ location }) =>
    Sentry.startSpan(
      { name: "loader /_appLayout/home", op: "function" },
      () => ({ locationHref: location.href })
    ),
  component: RouteComponent,
})
```

All routes with loaders should be instrumented (5 routes total):
- `/_appLayout/home` (`home/route.tsx`)
- `/_appLayout/home/$genreTitle` (`home/$genreTitle.tsx`)
- `/_appLayout/database/` (`database/index.tsx`)
- `/_appLayout/database/vinyl/$vinylTitle` (`database/vinyl/$vinylTitle.tsx`)
- `/_appLayout/database/vinyl/new` (`database/vinyl/new.tsx`)

---

## Phase 2: Wire Effect Traces to Sentry

### Step 2.1 — Create a Top-Level `AppLayer`

Create `src/services/app.ts`:

```ts
import * as Layer from "effect/Layer"
import { Database } from "#/services/database"
import { SentryLive } from "#/services/sentry"
import { VinylService } from "#/services/vinyl"

export const AppLayer = Layer.mergeAll(
  VinylService.Live.pipe(Layer.provide(Database.Live)),
  SentryLive,
)
```

**Important:** `VinylService.Live` requires `Database` as input. You must `provide(Database.Live)` **before** the `mergeAll`. `Layer.mergeAll` does not auto-resolve dependencies between layers — they are simply unioned.

### Step 2.2 — Provide `AppLayer` to All Effect Flows

Update `src/queries/vinyl/server-fn.ts`:

```ts
import { AppLayer } from "#/services/app"

// Replace:
// const VinylLayer = VinylService.Live.pipe(Layer.provide(Database.Live))

// With:
const VinylLayer = AppLayer
```

This ensures all Effect flows using `VinylLayer` also get the Sentry tracing layer.

### Step 2.3 — Fix Leaky Service Dependencies

Service methods should NOT leak their implementation dependencies in the return type `R` parameter. The `VinylService` interface originally had:

```ts
// ❌ BAD — Database leaks into every caller's context
readonly getVinyls: () => Effect.Effect<Vinyl[], VinylError, Database>
```

Should be:

```ts
// ✅ GOOD — Database is resolved within the Layer implementation
readonly getVinyls: () => Effect.Effect<Vinyl[], VinylError>
```

The `db` is captured from closure inside `Layer.effect` — it does not need to appear in the method type signature. This avoids the `Type 'Database' is not assignable to type 'never'` error when calling `Effect.runPromise` after providing layers.

### Step 2.4 — Ensure Effect Operations Are Named for Tracing

The existing `Effect.fn("Vinyl.getVinyls")` pattern in `src/services/vinyl.ts` already provides named spans:

```ts
const getVinyls = Effect.fn("Vinyl.getVinyls")(
  (): Effect.Effect<Vinyl[], VinylError> =>
    Effect.tryPromise({
      try: () => db.select().from(vinyl),
      catch: (cause) => new GenerelVinylError({ message: ErrorMessage.make("..."), cause }),
    })
)
```

Ensure all new flows follow the same pattern for trace propagation.

---

## Phase 3: Migrate Remaining Server Functions

### Step 3.1 — Migrate `createVinyl` to Effect

Add to `src/services/vinyl.ts`:

```ts
class VinylCouldNotBeCreatedError extends Schema.TaggedErrorClass<VinylCouldNotBeCreatedError>()(
  "VinylCouldNotBeCreatedError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

// Inside VinylService:
const createVinylFn = Effect.fn("Vinyl.createVinyl")(
  (input: {
    title: string
    artist: string
    label: string
    description: string
    releaseDate: number
    recordDate: number
    tracklist: { title: string }[]
    genre: { title: string; value: string }[]
  }): Effect.Effect<void, VinylCouldNotBeCreatedError> =>
    Effect.tryPromise({
      try: async () => {
        const newVinylId = crypto.randomUUID()
        await db.transaction(async (tx) => {
          await tx.insert(vinyl).values({ /* ... */ })
          if (input.genre.length > 0) {
            await tx.insert(vinylGenre).values(/* ... */)
          }
        })
      },
      catch: (cause) =>
        new VinylCouldNotBeCreatedError({
          message: ErrorMessage.make("Failed to create vinyl"),
          cause,
        }),
    })
)
```

Update the flow and export:

```ts
export const getVinylsFlow = Effect.fn("flow.getVinyls")(() =>
  Effect.gen(function* () {
    const vinylService = yield* VinylService
    return yield* vinylService.getVinyls()
  })
)

export const createVinylFlow = (input: Parameters<VinylService["createVinyl"]>[0]) =>
  Effect.gen(function* () {
    const vinylService = yield* VinylService
    return yield* vinylService.createVinyl(input)
  })
```

Update `server-fn.ts`:

```ts
export const createVinyl = createServerFn({ method: "POST" })
  .validator(CreateVinylSchema)
  .handler(async ({ data }) => {
    await Effect.runPromise(
      createVinylFlow({
        title: data.title,
        artist: data.artist,
        label: data.productLabel,
        description: data.description,
        releaseDate: new Date(data.releaseDate).getTime(),
        recordDate: new Date(data.recordDate).getTime(),
        tracklist: data.tracklist,
        genre: data.genre,
      }).pipe(Effect.provide(AppLayer))
    )
  })
```

### Step 3.2 — Create `GenreService` with Effect

Create `src/services/genre.ts`:

```ts
import { Effect, Schema } from "effect"
import * as Context from "effect/Context"
import * as Layer from "effect/Layer"
import { Database } from "#/services/database"
import { genre } from "#/db/schema"
import { eq } from "drizzle-orm"

class GenreError extends Schema.TaggedErrorClass<GenreError>()("GenreError", {
  message: Schema.String,
  cause: Schema.Unknown,
}) {}

export class GenreService extends Context.Service<
  GenreService,
  {
    readonly getGenre: (title: string) => Effect.Effect<typeof genre.$inferSelect[], GenreError>
    readonly getGenres: () => Effect.Effect<typeof genre.$inferSelect[], GenreError>
    readonly updateGenre: (title: string, value: string) => Effect.Effect<typeof genre.$inferSelect[], GenreError>
    readonly getTop5Genres: () => Effect.Effect<typeof genre.$inferSelect[], GenreError>
  }
>()("myvinylcollection/services/genre/GenreService") {
  static readonly Live = Layer.effect(
    GenreService,
    Effect.gen(function* () {
      const db = yield* Database

      const getGenre = Effect.fn("Genre.getGenre")(
        (title: string) =>
          Effect.tryPromise({
            try: () => db.select().from(genre).where(eq(genre.title, title)),
            catch: (cause) => new GenreError({ message: `Failed to get genre: ${title}`, cause }),
          })
      )

      const getGenres = Effect.fn("Genre.getGenres")(() =>
        Effect.tryPromise({
          try: () => db.select().from(genre),
          catch: (cause) => new GenreError({ message: "Failed to get genres", cause }),
        })
      )

      const updateGenre = Effect.fn("Genre.updateGenre")(
        (title: string, value: string) =>
          Effect.tryPromise({
            try: () =>
              db
                .insert(genre)
                .values({ title, value })
                .onConflictDoNothing()
                .returning({ title: genre.title, value: genre.value }),
            catch: (cause) => new GenreError({ message: `Failed to update genre: ${title}`, cause }),
          })
      )

      const getTop5Genres = Effect.fn("Genre.getTop5Genres")(() =>
        Effect.tryPromise({
          try: () => db.select().from(genre).limit(5),
          catch: (cause) => new GenreError({ message: "Failed to get top 5 genres", cause }),
        })
      )

      return { getGenre, getGenres, updateGenre, getTop5Genres }
    })
  )
}
```

Add to `AppLayer`:

```ts
import { GenreService } from "#/services/genre"

export const AppLayer = Layer.mergeAll(
  VinylService.Live.pipe(Layer.provide(Database.Live)),
  GenreService.Live.pipe(Layer.provide(Database.Live)),
  SentryLive,
)
```

Update `src/queries/genre/server-fn.ts`:

```ts
import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"
import * as Effect from "effect/Effect"
import { AppLayer } from "#/services/app"
import { GenreService } from "#/services/genre"

const getGenre = createServerFn({ method: "GET" })
  .validator(z.object({ title: z.string() }))
  .handler(async ({ data }) => {
    return await Effect.runPromise(
      Effect.gen(function* () {
        const gs = yield* GenreService
        return yield* gs.getGenre(data.title)
      }).pipe(Effect.provide(AppLayer))
    )
  })

// ... same pattern for getGenres, updateGenre, getTop5Genres
```

---

## Phase 4: Instrument Raw Server Functions (Stopgap)

For any server functions not yet migrated, add `Sentry.startSpan` as described in `.cursorrules`:

```ts
import * as Sentry from "@sentry/tanstackstart-react"

export const getTop5Genres = createServerFn({ method: "GET" }).handler(
  async () => {
    return await Sentry.startSpan(
      { name: "server-fn getTop5Genres", op: "function" },
      async () => {
        return await db.select().from(genre).limit(5)
      }
    )
  }
)
```

---

## Phase 5: Monitoring & Verification

### Step 5.1 — Verify Spans in Sentry Dashboard

1. Run the dev server: `pnpm dev`
2. Perform actions (load home page, browse genres, create vinyl)
3. Open Sentry Performance dashboard — verify traces show:
   - HTTP request spans
   - Route loader spans (from Step 1.3)
   - Effect spans named `Vinyl.*`, `Genre.*`, etc. (from Phase 2)
   - Server function spans (from Phase 4)

### Step 5.2 — Verify Error Capture

1. Trigger a known error (e.g., invalid DB query, missing vinyl ID)
2. Check Sentry Issues dashboard — verify:
   - Error appears with stack trace
   - Effect tagged error types are distinguishable
   - Error includes relevant context (request URL, user, span trace)

---

## Known Gotchas & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| `browserTracingIntegration is not a function` during SSR | `router.tsx` runs on both client & server; browser-only Sentry APIs throw in SSR | Guard client init with `if (!import.meta.env.SSR)` |
| `Type 'Database' is not assignable to type 'never'` | Service methods leak `Database` in their `R` type; `Layer.mergeAll` doesn't resolve dependencies | Remove `Database` from method signatures; provide `Database.Live` to `VinylService.Live` **before** `mergeAll` |
| `'error' is of type 'unknown'` in ErrorBoundary fallback | Sentry types the error as `unknown` | Use `error instanceof Error ? error.message : String(error)` |
| `Layer.mergeAll` doesn't wire dependencies | `mergeAll` unions layer inputs — it doesn't auto-provide one layer's output to another's input | Use `.pipe(Layer.provide(...))` explicitly for dependency resolution |

---

## Files Changed Summary

| File | Action |
|------|--------|
| `src/integrations/sentry/client.ts` | **Create** — client-side Sentry init (SSR-guarded) |
| `src/router.tsx` | **Edit** — import client init |
| `src/routes/__root.tsx` | **Edit** — wrap in `Sentry.ErrorBoundary` |
| `src/services/app.ts` | **Create** — top-level `AppLayer` |
| `src/services/vinyl.ts` | **Edit** — remove `Database` leak from method signatures |
| `src/queries/vinyl/server-fn.ts` | **Edit** — use `AppLayer` instead of inline `VinylLayer` |
| `src/routes/_appLayout/home/route.tsx` | **Edit** — add `Sentry.startSpan` in loader |
| `src/routes/_appLayout/home/$genreTitle.tsx` | **Edit** — add `Sentry.startSpan` in loader |
| `src/routes/_appLayout/database/index.tsx` | **Edit** — add `Sentry.startSpan` in loader |
| `src/routes/_appLayout/database/vinyl/$vinylTitle.tsx` | **Edit** — add `Sentry.startSpan` in loader |
| `src/routes/_appLayout/database/vinyl/new.tsx` | **Edit** — add `Sentry.startSpan` in loader |
| `sentry_effect_integration_plan.md` | **Edit** — this plan file |

### Future (Phase 3+)

| File | Action |
|------|--------|
| `src/services/genre.ts` | **Create** — Effect-based `GenreService` |
| `src/services/vinyl.ts` | **Edit** — add `createVinylFn` method + flow |
| `src/queries/vinyl/server-fn.ts` | **Edit** — use `createVinylFlow` with `AppLayer` |
| `src/queries/genre/server-fn.ts` | **Edit** — migrate to Effect with `GenreService` |
