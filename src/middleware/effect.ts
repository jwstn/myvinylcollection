import { AuthService } from "#/services/auth"
import { Database } from "#/services/database"
import { SentryLive } from "#/services/sentry"
import { VinylService } from "#/services/vinyl"
import { createMiddleware } from "@tanstack/react-start"
import { Effect } from "effect"
import * as Layer from "effect/Layer"

const servicesLayer = Layer.mergeAll(
  VinylService.Live.pipe(Layer.provide(Database.Live)),
  SentryLive
)

export const viynlEffectRuntimeMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  return Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const ctx = yield* Layer.build(servicesLayer)
        const runEffect = <A, E>(effect: Effect.Effect<A, E, any>) =>
          Effect.runPromiseWith(ctx)(effect)

        return yield* Effect.promise(() => next({ context: { runEffect } }))
      })
    )
  )
})

const authServiceLayer = Layer.mergeAll(AuthService.Live, SentryLive)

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
