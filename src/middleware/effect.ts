import { AuthenticationService } from "#/services/authentication"
import { Database } from "#/services/database"
import { GenreService } from "#/services/genre"
import { SentryLive } from "#/services/sentry"
import { UserService } from "#/services/user"

import { VinylService } from "#/services/vinyl"
import { createMiddleware } from "@tanstack/react-start"
import { Effect } from "effect"
import * as Layer from "effect/Layer"

const vinylServiceLayer = Layer.mergeAll(
  VinylService.Live.pipe(Layer.provide(Database.Live)),
  SentryLive
)

export const viynlEffectRuntimeMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  return Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const ctx = yield* Layer.build(vinylServiceLayer)
        const runEffect = <A, E>(effect: Effect.Effect<A, E, any>) =>
          Effect.runPromiseWith(ctx)(effect)

        return yield* Effect.promise(() => next({ context: { runEffect } }))
      })
    )
  )
})

const genreServiceLayer = Layer.mergeAll(
  GenreService.Live.pipe(Layer.provide(Database.Live)),
  SentryLive
)

export const genreEffectRuntimeMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  return Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const ctx = yield* Layer.build(genreServiceLayer)
        const runEffect = <A, E>(effect: Effect.Effect<A, E, any>) =>
          Effect.runPromiseWith(ctx)(effect)

        return yield* Effect.promise(() => next({ context: { runEffect } }))
      })
    )
  )
})

const authServiceLayer = Layer.mergeAll(AuthenticationService.Live, SentryLive)

export const authEffectRuntimeMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  return Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const ctx = yield* Layer.build(authServiceLayer)
        const runEffect = <A, E>(effect: Effect.Effect<A, E, any>) =>
          Effect.runPromiseWith(ctx)(effect)

        return yield* Effect.promise(() => next({ context: { runEffect } }))
      })
    )
  )
})

const userServiceLayer = Layer.mergeAll(
  UserService.Live.pipe(Layer.provide(Database.Live)),
  SentryLive
)

export const userEffectRuntimeMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  return Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const ctx = yield* Layer.build(userServiceLayer)
        const runEffect = <A, E>(effect: Effect.Effect<A, E, any>) =>
          Effect.runPromiseWith(ctx)(effect)

        return yield* Effect.promise(() => next({ context: { runEffect } }))
      })
    )
  )
})
