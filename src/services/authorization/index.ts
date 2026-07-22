import * as Context from "effect/Context"
import { Effect } from "effect"
import * as Layer from "effect/Layer"
import { AuthService } from "#/services/auth"

export class AuthorizationService extends Context.Service<
  AuthorizationService,
  {
    readonly isSessionUser: (
      userId: string,
      headers: Headers
    ) => Effect.Effect<boolean, never, AuthService>
  }
>()("AuthorizationService") {
  static readonly Live = Layer.effect(
    AuthorizationService,
    Effect.gen(function* () {
      const authService = yield* AuthService

      const isSessionUser = Effect.fn("Authorization.isSessionUser")((
        userId: string,
        headers: Headers
      ): Effect.Effect<boolean, never, AuthService> => {
        return Effect.gen(function* () {
          const currentSession = yield* authService.getSession(headers)
          return userId === currentSession.user.id
        }).pipe(Effect.catch(() => Effect.succeed(false)))
      })

      return {
        isSessionUser,
      }
    })
  )
}
