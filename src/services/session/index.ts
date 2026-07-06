import * as Context from "effect/Context"
import { Effect, Schema } from "effect"
import * as Layer from "effect/Layer"
import { auth } from "#/lib/auth"
import { getRequestHeaders } from "@tanstack/react-start/server"
import type { Session } from "#/services/session/types"
import { Message, ErrorMessage } from "#/services/types"

class GenerelSessionError extends Schema.TaggedClass<GenerelSessionError>()(
  "GenerelSessionError",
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

const SessionError = Schema.Union([GenerelSessionError, UnauthorizedError])
export type SessionError = typeof SessionError.Type

export class SessionService extends Context.Service<
  SessionService,
  {
    readonly getSession: () => Effect.Effect<Session, SessionError>
  }
>()("SessionService") {
  static readonly Live = Layer.effect(
    SessionService,
    Effect.gen(function* () {
      const getSession = Effect.fn("Session.GetSession")(() =>
        Effect.tryPromise({
          try: async () => {
            const session = await auth.api.getSession({
              headers: getRequestHeaders(),
            })

            if (!session) {
              throw new UnauthorizedError({
                message: ErrorMessage.make("Session could not be found!"),
                cause: null,
              })
            }

            return session
          },
          catch: (cause) => {
            return cause instanceof UnauthorizedError
              ? new UnauthorizedError({
                  message: ErrorMessage.make("Session could not be found!"),
                  cause,
                })
              : new GenerelSessionError({
                  message: ErrorMessage.make(
                    "Something went wrong while tring to get session"
                  ),
                  cause,
                })
          },
        })
      )

      return { getSession }
    })
  )
}
