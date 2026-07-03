import * as Context from "effect/Context"
import { Effect, Schema } from "effect"
import * as Layer from "effect/Layer"
import { auth } from "#/lib/auth"
import { getRequestHeaders } from "@tanstack/react-start/server"

const ErrorMessage = Schema.String.pipe(Schema.brand("ErrorMessage"))
type ErrorMessage = typeof ErrorMessage.Type

class Message extends Schema.Class<Message>("Message")({
  message: ErrorMessage,
  cause: Schema.Unknown,
}) {}

class GenerelSessionError extends Schema.TaggedClass<GenerelSessionError>()(
  "GenerelSessionError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

const AuthError = Schema.Union([GenerelSessionError])
type AuthError = typeof AuthError.Type

export class SessionService extends Context.Service<
  SessionService,
  {
    readonly getSession: () => Effect.Effect<
      {
        session: {
          id: string
          createdAt: Date
          updatedAt: Date
          userId: string
          expiresAt: Date
          token: string
          ipAddress?: string | null | undefined
          userAgent?: string | null | undefined
        }
        user: {
          id: string
          createdAt: Date
          updatedAt: Date
          email: string
          emailVerified: boolean
          name: string
          image?: string | null | undefined
        }
      },
      AuthError
    >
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
            new GenerelSessionError({
              message: Message.make("Could not get Session"),
              cause,
            }),
        })
      )

      return { getSession }
    })
  )
}
