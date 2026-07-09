import * as Context from "effect/Context"
import { Effect } from "effect"
import * as Layer from "effect/Layer"
import { SessionService } from "#/services/session"

export class AuthorizationService extends Context.Service<
  AuthorizationService,
  {
    readonly isSessionUser: (
      userId: string
    ) => Effect.Effect<boolean, never, SessionService>
  }
>()("AuthorizationService") {
  static readonly Live = Layer.effect(
    AuthorizationService,
    Effect.gen(function* () {
      const sessionService = yield* SessionService

      const isSessionUser = Effect.fn("Authorization.isSessionUser")((
        userId: string
      ): Effect.Effect<boolean, never, SessionService> => {
        return Effect.gen(function* () {
          const currentSession = yield* sessionService.getSession()
          return userId === currentSession.user.id
        }).pipe(Effect.catch(() => Effect.succeed(false)))
      })

      return {
        isSessionUser,
      }
    })
  )
}
