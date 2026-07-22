import { AuthService } from "#/services/auth"
import { AuthorizationService } from "#/services/authorization"
import { Database } from "#/services/database"
import { GenreService } from "#/services/genre"
import { SentryLive } from "#/services/sentry"
import { UserService } from "#/services/user"
import { UserVinylService } from "#/services/user-vinyl"

import { VinylService } from "#/services/vinyl"
import { CommentService } from "#/services/comment"
import { createMiddleware } from "@tanstack/react-start"
import { Effect } from "effect"
import * as Layer from "effect/Layer"

const serviceLayer = Layer.mergeAll(
  AuthService.Live,
  AuthorizationService.Live.pipe(Layer.provide(AuthService.Live)),
  VinylService.Live.pipe(Layer.provide(Database.Live)),
  CommentService.Live.pipe(Layer.provide(Database.Live)),
  GenreService.Live.pipe(Layer.provide(Database.Live)),
  UserService.Live.pipe(Layer.provide(Database.Live)),
  UserVinylService.Live.pipe(Layer.provide(Database.Live)),
  SentryLive
)

export const effectRuntimeMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  return Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const ctx = yield* Layer.build(serviceLayer)
        const runEffect = <A, E>(effect: Effect.Effect<A, E, any>) =>
          Effect.runPromiseWith(ctx)(effect)

        return yield* Effect.promise(() => next({ context: { runEffect } }))
      })
    )
  )
})
