import { eq } from "drizzle-orm";
import { Effect, Schema } from "effect";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";
import { CouldNotUpdateUser, UserNotFoundError } from "#/db/errors";
import { user } from "#/db/schema";
import type { User } from "#/db/types";
import { UserId } from "#/services/branded";
import { Database } from "#/services/database";
import { UnauthorizedError } from "#/services/errors";
import { transientRetry } from "#/services/retry";
import { ErrorMessage } from "#/services/types";
import { DatabaseError } from "../database/error";

const UserError = Schema.Union([UnauthorizedError, UserNotFoundError, CouldNotUpdateUser]);
export type UserError = typeof UserError.Type;

export class UserService extends Context.Service<
  UserService,
  {
    readonly getUser: (username: string) => Effect.Effect<User[], UserNotFoundError>;
    readonly getUsers: () => Effect.Effect<User[], never>;
    readonly updateUser: (
      id: string,
      username: string,
      email: string,
      image: string,
    ) => Effect.Effect<void, CouldNotUpdateUser>;
  }
>()("myvinylcollection/services/user/UserService") {
  static readonly Live = Layer.effect(
    UserService,
    Effect.gen(function* () {
      const db = yield* Database;

      const getUser = Effect.fn("User.GetUser")(
        (username: string): Effect.Effect<User[], UserNotFoundError> =>
          Effect.retry(
            Effect.tryPromise({
              try: () => db.select().from(user).where(eq(user.name, username)),
              catch: (cause) =>
                new UserNotFoundError({
                  id: UserId.make(username),
                  message: ErrorMessage.make(`Could not find user by name: ${username}`),
                  cause,
                }),
            }),
            transientRetry,
          ),
      );

      const getUsers = Effect.fn("User.GetUser")(
        (): Effect.Effect<User[], never> =>
          Effect.retry(
            Effect.tryPromise({
              try: () => db.select().from(user),
              catch: (cause) =>
                new DatabaseError({ cause, message: ErrorMessage.make("Error happend on database level") }),
            }).pipe(Effect.orDie),
            transientRetry,
          ),
      );

      const updateUser = Effect.fn("User.UpdateUser")(
        (id: string, username: string, email: string, image: string): Effect.Effect<void, CouldNotUpdateUser> =>
          Effect.tryPromise({
            try: () => db.update(user).set({ image, name: username, email }).where(eq(user.id, id)),
            catch: (cause) =>
              new CouldNotUpdateUser({
                id: UserId.make(username),
                message: ErrorMessage.make(`Could not update user${username}`),
                cause,
              }),
          }),
      );

      return { getUser, updateUser, getUsers };
    }),
  );
}
