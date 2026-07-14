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
    readonly getSession: () => Effect.Effect<Session | null, UnauthorizedError>
  }
>()("SessionService") {
  static readonly Live = Layer.effect(
    SessionService,
    Effect.gen(function* () {
      const getSession = Effect.fn("Session.GetSession")(() =>
        Effect.tryPromise({
          try: async () =>
            await auth.api.getSession({
              headers: getRequestHeaders(),
            }),
          catch: (cause) =>
            new UnauthorizedError({
              message: ErrorMessage.make("Session could not be found!"),
              cause,
            }),
        })
      )

      return { getSession }
    })
  )
}
