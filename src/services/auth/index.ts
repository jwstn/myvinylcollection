import * as Context from "effect/Context"
import { Effect, Schema } from "effect"
import * as Layer from "effect/Layer"
import { auth } from "#/lib/auth"
import { Message, ErrorMessage } from "#/services/types"
import { UserId } from "#/services/branded"
import type { Session } from "#/services/auth/types"
import { UnauthorizedError } from "#/services/errors"

class CouldNotCreateUserError extends Schema.TaggedClass<CouldNotCreateUserError>()(
  "CouldNotCreateUserError",
  {
    id: UserId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class UserNotFoundError extends Schema.TaggedClass<UserNotFoundError>()(
  "UserNotFoundError",
  {
    id: UserId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class GeneralAuthError extends Schema.TaggedClass<GeneralAuthError>()(
  "GeneralAuthError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

const AuthError = Schema.Union([
  UnauthorizedError,
  CouldNotCreateUserError,
  UserNotFoundError,
  GeneralAuthError,
])
export type AuthError = typeof AuthError.Type

export class AuthService extends Context.Service<
  AuthService,
  {
    readonly signUp: (
      username: string,
      email: string,
      password: string
    ) => Effect.Effect<void, AuthError>
    readonly signIn: (
      email: string,
      password: string,
      headers: Headers
    ) => Effect.Effect<void, AuthError>
    readonly signOut: (
      headers: Headers
    ) => Effect.Effect<void, AuthError>
    readonly getSession: (
      headers: Headers
    ) => Effect.Effect<Session, AuthError>
    readonly isSessionUser: (
      userId: string,
      headers: Headers
    ) => Effect.Effect<boolean, never>
  }
>()("AuthService") {
  static readonly Live = Layer.effect(
    AuthService,
    Effect.gen(function* () {
      const signUp = Effect.fn("Auth.SignUp")(
        (username: string, email: string, password: string) =>
          Effect.tryPromise({
            try: () =>
              auth.api.signUpEmail({
                body: {
                  name: username,
                  email,
                  password,
                  image: "",
                  callbackURL: "http://localhost:3000/home",
                },
              }),
            catch: (cause) =>
              new UnauthorizedError({
                message: ErrorMessage.make(
                  "Could not signUp user with email: " + email
                ),
                cause,
              }),
          })
      )

      const signIn = Effect.fn("Auth.SignIn")(
        (email: string, password: string, headers: Headers) =>
          Effect.tryPromise({
            try: () =>
              auth.api.signInEmail({
                body: {
                  email,
                  password,
                  callbackURL: "http://localhost:3000/home",
                },
                headers,
              }),
            catch: (cause) =>
              new UnauthorizedError({
                message: ErrorMessage.make(
                  "Could not signIn user with email: " + email
                ),
                cause,
              }),
          })
      )

      const signOut = Effect.fn("Auth.SignOut")((headers: Headers) =>
        Effect.tryPromise({
          try: async () =>
            await auth.api.signOut({ headers }),
          catch: (cause) =>
            new UnauthorizedError({
              message: ErrorMessage.make("Something went wrong on SignOut"),
              cause,
            }),
        })
      )

      const getSession = Effect.fn("Auth.GetSession")(
        (headers: Headers): Effect.Effect<Session, AuthError> =>
          Effect.gen(function* () {
            const session = yield* Effect.tryPromise({
              try: () =>
                auth.api.getSession({ headers }),
              catch: (cause) =>
                new GeneralAuthError({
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

      const isSessionUser = Effect.fn("Auth.IsSessionUser")(
        (userId: string, headers: Headers): Effect.Effect<boolean, never> =>
          Effect.gen(function* () {
            const session = yield* getSession(headers)
            return userId === session.user.id
          }).pipe(Effect.catch(() => Effect.succeed(false)))
      )

      return { signIn, signOut, signUp, getSession, isSessionUser }
    })
  )
}
