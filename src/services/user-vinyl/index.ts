import { and, eq } from "drizzle-orm"
import { Effect, Schema } from "effect"
import * as Context from "effect/Context"
import * as Layer from "effect/Layer"
import { userVinyl } from "#/db/schema"
import { Database } from "#/services/database"
import { Message, ErrorMessage } from "#/services/types"
import { UserId, VinylId } from "#/services/branded"

export type VinylStatus = "collected" | "wishlist" | "ordered"

class GeneralUserVinylError extends Schema.TaggedClass<GeneralUserVinylError>()(
  "GeneralUserVinylError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class UserVinylNotFoundError extends Schema.TaggedErrorClass<UserVinylNotFoundError>()(
  "UserVinylNotFoundError",
  {
    userId: UserId,
    vinylId: VinylId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class CouldNotSetUserVinylStatusError extends Schema.TaggedErrorClass<CouldNotSetUserVinylStatusError>()(
  "CouldNotSetUserVinylStatusError",
  {
    userId: UserId,
    vinylId: VinylId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

const UserVinylError = Schema.Union([
  GeneralUserVinylError,
  UserVinylNotFoundError,
  CouldNotSetUserVinylStatusError,
])

export type UserVinylError = typeof UserVinylError.Type

export class UserVinylService extends Context.Service<
  UserVinylService,
  {
    readonly setStatus: (
      userId: string,
      vinylId: string,
      status: VinylStatus
    ) => Effect.Effect<void, CouldNotSetUserVinylStatusError>
    readonly getStatus: (
      userId: string,
      vinylId: string
    ) => Effect.Effect<VinylStatus | null, UserVinylNotFoundError>
    readonly getVinylsByStatus: (
      userId: string,
      status: VinylStatus
    ) => Effect.Effect<string[], GeneralUserVinylError>
    readonly removeStatus: (
      userId: string,
      vinylId: string
    ) => Effect.Effect<void, UserVinylNotFoundError>
  }
>()("myvinylcollection/services/user-vinyl/UserVinylService") {
  static readonly Live = Layer.effect(
    UserVinylService,
    Effect.gen(function* () {
      const db = yield* Database

      const setStatus = Effect.fn("UserVinyl.SetStatus")(
        (
          userId: string,
          vinylId: string,
          status: VinylStatus
        ): Effect.Effect<void, CouldNotSetUserVinylStatusError> =>
          Effect.tryPromise({
            try: () =>
              db
                .insert(userVinyl)
                .values({ userId, vinylId, status })
                .onConflictDoUpdate({
                  target: [userVinyl.userId, userVinyl.vinylId],
                  set: { status },
                }),
            catch: (cause) =>
              new CouldNotSetUserVinylStatusError({
                userId: UserId.make(userId),
                vinylId: VinylId.make(vinylId),
                message: ErrorMessage.make("Could not set user vinyl status"),
                cause,
              }),
          })
      )

      const getStatus = Effect.fn("UserVinyl.GetStatus")(
        (
          userId: string,
          vinylId: string
        ): Effect.Effect<VinylStatus | null, UserVinylNotFoundError> =>
          Effect.tryPromise({
            try: async () => {
              const result = await db
                .select({ status: userVinyl.status })
                .from(userVinyl)
                .where(
                  and(
                    eq(userVinyl.userId, userId),
                    eq(userVinyl.vinylId, vinylId)
                  )
                )
                .limit(1)
              const status = result[0]?.status
              return (status as VinylStatus) ?? null
            },
            catch: (cause) =>
              new UserVinylNotFoundError({
                userId: UserId.make(userId),
                vinylId: VinylId.make(vinylId),
                message: ErrorMessage.make("Could not get user vinyl status"),
                cause,
              }),
          })
      )

      const getVinylsByStatus = Effect.fn("UserVinyl.GetByStatus")(
        (
          userId: string,
          status: VinylStatus
        ): Effect.Effect<string[], GeneralUserVinylError> =>
          Effect.tryPromise({
            try: async () => {
              const results = await db
                .select({ vinylId: userVinyl.vinylId })
                .from(userVinyl)
                .where(
                  and(
                    eq(userVinyl.userId, userId),
                    eq(userVinyl.status, status)
                  )
                )
              return results.map((r) => r.vinylId)
            },
            catch: (cause) =>
              new GeneralUserVinylError({
                message: ErrorMessage.make(
                  `Could not get user ${status} vinyls`
                ),
                cause,
              }),
          })
      )

      const removeStatus = Effect.fn("UserVinyl.RemoveStatus")(
        (
          userId: string,
          vinylId: string
        ): Effect.Effect<void, UserVinylNotFoundError> =>
          Effect.gen(function* () {
            const existing = yield* Effect.tryPromise({
              try: async () => {
                const result = await db
                  .select({ userId: userVinyl.userId })
                  .from(userVinyl)
                  .where(
                    and(
                      eq(userVinyl.userId, userId),
                      eq(userVinyl.vinylId, vinylId)
                    )
                  )
                  .limit(1)
                return result[0]
              },
              catch: (cause) =>
                new UserVinylNotFoundError({
                  userId: UserId.make(userId),
                  vinylId: VinylId.make(vinylId),
                  message: ErrorMessage.make("Could not check user vinyl status"),
                  cause,
                }),
            })

            if (!existing) {
              return yield* new UserVinylNotFoundError({
                userId: UserId.make(userId),
                vinylId: VinylId.make(vinylId),
                message: ErrorMessage.make("No status found to remove"),
                cause: new Error("User vinyl status does not exist"),
              })
            }

            yield* Effect.tryPromise({
              try: () =>
                db
                  .delete(userVinyl)
                  .where(
                    and(
                      eq(userVinyl.userId, userId),
                      eq(userVinyl.vinylId, vinylId)
                    )
                  ),
              catch: (cause) =>
                new UserVinylNotFoundError({
                  userId: UserId.make(userId),
                  vinylId: VinylId.make(vinylId),
                  message: ErrorMessage.make("Could not remove user vinyl status"),
                  cause,
                }),
            })
          })
      )

      return {
        setStatus,
        getStatus,
        getVinylsByStatus,
        removeStatus,
      }
    })
  )
}
