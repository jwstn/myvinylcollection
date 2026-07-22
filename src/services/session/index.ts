import * as Context from "effect/Context"
import { Effect, Schema } from "effect"
import * as Layer from "effect/Layer"
import { auth } from "#/lib/auth"
import { getRequestHeaders } from "@tanstack/react-start/server"
import type { Session } from "#/services/session/types"
import { Message, ErrorMessage } from "#/services/types"

class GeneralSessionError extends Schema.TaggedClass<GeneralSessionError>()(
  "GeneralSessionError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class UnauthorizedError extends Schema.TaggedClass<UnauthorizedError>()(
  "UnauthorizedError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

const SessionError = Schema.Union([GeneralSessionError, UnauthorizedError])
export type SessionError = typeof SessionError.Type

export class SessionService extends Context.Service<
  SessionService,
  {
    readonly getSession: () => Effect.Effect<
      Session,
      UnauthorizedError | GeneralSessionError
    >
  }
>()("SessionService") {
  static readonly Live = Layer.effect(
    SessionService,
    Effect.gen(function* () {
      const getSession = Effect.fn("Session.GetSession")(
        (): Effect.Effect<Session, UnauthorizedError | GeneralSessionError> =>
          Effect.gen(function* () {
            const session = yield* Effect.tryPromise({
              try: () =>
                auth.api.getSession({
                  headers: getRequestHeaders(),
                }),
              catch: (cause) =>
                new GeneralSessionError({
                  message: ErrorMessage.make("Failed to fetch session"),
                  cause,
                }),
            })

            if (session === null) {
              return yield* Effect.fail(
                new UnauthorizedError({
                  message: ErrorMessage.make("Session could not be found!"),
                  cause: new Error("Session is null"),
                })
              )
            }

            return session
          })
      )

      return { getSession }
    })
  )
}
