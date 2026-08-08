import { Effect, Option, Schema } from "effect";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";
import { UserNotFoundError } from "#/db/errors";
import { auth } from "#/lib/auth";
import type { Session } from "#/services/auth/types";
import { CouldNotCreateUserError, GeneralAuthError, UnauthorizedError } from "#/services/errors";
import { retryTransient, tightTransientRetrySchedule } from "#/services/retry";
import { ErrorMessage } from "#/services/types";

const AuthError = Schema.Union([UnauthorizedError, CouldNotCreateUserError, UserNotFoundError, GeneralAuthError]);
export type AuthError = typeof AuthError.Type;

export class AuthService extends Context.Service<
  AuthService,
  {
    readonly signUp: (username: string, email: string, password: string) => Effect.Effect<void, AuthError>;
    readonly signIn: (email: string, password: string, headers: Headers) => Effect.Effect<void, AuthError>;
    readonly signOut: (headers: Headers) => Effect.Effect<void, AuthError>;
    readonly getSession: (headers: Headers) => Effect.Effect<Option.Option<Session>, GeneralAuthError>;
    readonly requireSession: (headers: Headers) => Effect.Effect<Session, AuthError>;
    readonly isSessionUser: (userId: string, headers: Headers) => Effect.Effect<boolean, never>;
  }
>()("myvinylcollection/services/auth/AuthService") {
  static readonly Live = Layer.effect(
    AuthService,
    Effect.gen(function* () {
      const signUp = Effect.fn("Auth.SignUp")((username: string, email: string, password: string) =>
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
              message: ErrorMessage.make(`Could not signUp user with email: ${email}`),
              cause,
            }),
        }),
      );

      const signIn = Effect.fn("Auth.SignIn")((email: string, password: string, headers: Headers) =>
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
              message: ErrorMessage.make(`Could not signIn user with email: ${email}`),
              cause,
            }),
        }),
      );

      const signOut = Effect.fn("Auth.SignOut")((headers: Headers) =>
        Effect.tryPromise({
          try: () => auth.api.signOut({ headers }),
          catch: (cause) =>
            new UnauthorizedError({
              message: ErrorMessage.make("Something went wrong on SignOut"),
              cause,
            }),
        }),
      );

      const getSession = Effect.fn("Auth.GetSession")(
        (headers: Headers): Effect.Effect<Option.Option<Session>, GeneralAuthError> =>
          Effect.gen(function* () {
            const session = yield* retryTransient(
              Effect.tryPromise({
                try: () => auth.api.getSession({ headers }),
                catch: (cause) =>
                  new GeneralAuthError({
                    message: ErrorMessage.make("Failed to fetch session"),
                    cause,
                  }),
              }),
              tightTransientRetrySchedule,
            );

            return Option.fromNullishOr(session);
          }),
      );

      const requireSession = Effect.fn("Auth.RequireSession")(
        (headers: Headers): Effect.Effect<Session, AuthError> =>
          Effect.gen(function* () {
            const session = yield* getSession(headers);
            return yield* Option.match(session, {
              onNone: () =>
                new UnauthorizedError({
                  message: ErrorMessage.make("Session could not be found!"),
                  cause: new Error("Session is null"),
                }),
              onSome: (session) => Effect.succeed(session),
            });
          }),
      );

      const isSessionUser = Effect.fn("Auth.IsSessionUser")(
        (userId: string, headers: Headers): Effect.Effect<boolean, never> =>
          Effect.gen(function* () {
            const session = yield* getSession(headers);
            return Option.isSome(session) && userId === session.value.user.id;
          }).pipe(Effect.catch(() => Effect.succeed(false))),
      );

      return { signIn, signOut, signUp, getSession, requireSession, isSessionUser };
    }),
  );
}
