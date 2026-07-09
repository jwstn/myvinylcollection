import * as Context from "effect/Context"
import { Effect, Schema } from "effect"
import * as Layer from "effect/Layer"
import { auth } from "#/lib/auth"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { Message, ErrorMessage } from "#/services/types"

const UserId = Schema.String.pipe(Schema.brand("UserId"))
type UserId = typeof UserId.Type

class UnauthorizedError extends Schema.TaggedClass<UnauthorizedError>()(
  "UnauthorizedError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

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

const AuthenticationError = Schema.Union([
  UnauthorizedError,
  CouldNotCreateUserError,
  UserNotFoundError,
])
type AuthenticationError = typeof AuthenticationError.Type

export class AuthenticationService extends Context.Service<
  AuthenticationService,
  {
    readonly signUp: (
      username: string,
      email: string,
      password: string
    ) => Effect.Effect<void, AuthenticationError>
    readonly signIn: (
      email: string,
      password: string
    ) => Effect.Effect<void, AuthenticationError>
    readonly signOut: () => Effect.Effect<void, AuthenticationError>
  }
>()("AuthenticationService") {
  static readonly Live = Layer.effect(
    AuthenticationService,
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
        (email: string, password: string) =>
          Effect.tryPromise({
            try: () =>
              auth.api.signInEmail({
                body: {
                  email,
                  password,
                  callbackURL: "http://localhost:3000/home",
                },
                headers: getRequestHeaders(),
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

      const signOut = Effect.fn("Auth.SignOut")(() =>
        Effect.tryPromise({
          try: async () =>
            await auth.api.signOut({
              headers: getRequestHeaders(),
            }),
          catch: (cause) =>
            new UnauthorizedError({
              message: ErrorMessage.make("Something went wrong on SignOut"),
              cause,
            }),
        })
      )

      return { signIn, signOut, signUp }
    })
  )
}
