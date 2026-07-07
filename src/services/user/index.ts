import * as Context from "effect/Context"
import { Effect, Schema } from "effect"
import * as Layer from "effect/Layer"
import { Message, ErrorMessage } from "#/services/types"
import type { User } from "#/queries/user/types"
import { Database } from "#/services/database"
import { user } from "#/db/schema"
import { eq } from "drizzle-orm"

const UserId = Schema.String.pipe(Schema.brand("UserId"))
type UserId = typeof UserId.Type

class UnauthorizedError extends Schema.TaggedClass<UnauthorizedError>()(
  "UnauthorizedError",
  {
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

const UserError = Schema.Union([UnauthorizedError, UserNotFoundError])
export type UserError = typeof UserError.Type

export class UserService extends Context.Service<
  UserService,
  {
    readonly getUser: (
      username: string
    ) => Effect.Effect<User[], UserNotFoundError, Database>
  }
>()("UserService") {
  static readonly Live = Layer.effect(
    UserService,
    Effect.gen(function* () {
      const db = yield* Database

      const getUser = Effect.fn("User.GetUser")(
        (
          username: string
        ): Effect.Effect<User[], UserNotFoundError, Database> =>
          Effect.tryPromise({
            try: () => db.select().from(user).where(eq(user.name, username)),
            catch: (cause) =>
              new UserNotFoundError({
                id: UserId.make(username),
                message: ErrorMessage.make(
                  "Could not find user by name: " + username
                ),
                cause,
              }),
          })
      )

      return { getUser }
    })
  )
}
