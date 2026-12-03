import { and, count, eq, inArray } from "drizzle-orm";
import { Effect, Schema } from "effect";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";
import {
  CouldNotSetUserVinylFavoriteError,
  CouldNotSetUserVinylStatusError,
  GeneralUserVinylError,
  UserVinylNotFoundError,
} from "#/db/errors";
import { userVinyl } from "#/db/schema";
import { isVinylStatus, type UserVinylCountByStatus, type VinylStatus } from "#/db/types";
import { UserId, VinylId } from "#/services/branded";
import { Database } from "#/services/database";
import { transientRetry } from "#/services/retry";
import { ErrorMessage } from "#/services/types";
import { type VinylError, VinylService, type VinylWithGenres } from "#/services/vinyl";

const UserVinylError = Schema.Union([
  GeneralUserVinylError,
  UserVinylNotFoundError,
  CouldNotSetUserVinylStatusError,
  CouldNotSetUserVinylFavoriteError,
]);

export type UserVinylError = typeof UserVinylError.Type;

interface Interface {
  readonly setStatus: (
    userId: string,
    vinylId: string,
    status: VinylStatus,
  ) => Effect.Effect<void, CouldNotSetUserVinylStatusError>;
  readonly getStatus: (userId: string, vinylId: string) => Effect.Effect<VinylStatus | null, UserVinylNotFoundError>;
  readonly getVinylsByStatus: (userId: string, status: VinylStatus) => Effect.Effect<string[], GeneralUserVinylError>;
  readonly getVinylCollectionByStatus: (
    userId: string,
    status: VinylStatus,
  ) => Effect.Effect<VinylWithGenres[], VinylError | GeneralUserVinylError, VinylService>;
  readonly removeStatus: (userId: string, vinylId: string) => Effect.Effect<void, UserVinylNotFoundError>;
  readonly setFavorite: (
    userId: string,
    vinylId: string,
    favorite: boolean,
  ) => Effect.Effect<void, CouldNotSetUserVinylFavoriteError>;
  readonly getFavorite: (userId: string, vinylId: string) => Effect.Effect<boolean, UserVinylNotFoundError>;
  readonly getFavoriteVinyls: (userId: string) => Effect.Effect<string[], GeneralUserVinylError>;
  readonly getVinylStates: (
    userId: string,
    vinylIds: string[],
  ) => Effect.Effect<Array<{ vinylId: string; status: VinylStatus | null; favorite: boolean }>, GeneralUserVinylError>;
  readonly getUserVinylCountByStatus: (
    userId: string,
    status: VinylStatus,
  ) => Effect.Effect<UserVinylCountByStatus, never, never>;
}

class Service extends Context.Service<Service, Interface>()("myvinylcollection/services/user-vinyl/UserVinylService") {}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const db = yield* Database;

    const setStatus = Effect.fn("UserVinyl.SetStatus")(
      (userId: string, vinylId: string, status: VinylStatus): Effect.Effect<void, CouldNotSetUserVinylStatusError> =>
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
        }),
    );

    const getStatus = Effect.fn("UserVinyl.GetStatus")(
      (userId: string, vinylId: string): Effect.Effect<VinylStatus | null, UserVinylNotFoundError> =>
        Effect.retry(
          Effect.tryPromise({
            try: async () => {
              const result = await db
                .select({ status: userVinyl.status })
                .from(userVinyl)
                .where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId)))
                .limit(1);
              const status = result[0]?.status ?? null;
              if (status !== null && isVinylStatus(status)) {
                return status;
              }
              return null;
            },
            catch: (cause) =>
              new UserVinylNotFoundError({
                userId: UserId.make(userId),
                vinylId: VinylId.make(vinylId),
                message: ErrorMessage.make("Could not get user vinyl status"),
                cause,
              }),
          }),
          transientRetry,
        ),
    );

    const getVinylsByStatus = Effect.fn("UserVinyl.GetByStatus")(
      (userId: string, status: VinylStatus): Effect.Effect<string[], GeneralUserVinylError> =>
        Effect.retry(
          Effect.tryPromise({
            try: async () => {
              const results = await db
                .select({ vinylId: userVinyl.vinylId })
                .from(userVinyl)
                .where(and(eq(userVinyl.userId, userId), eq(userVinyl.status, status)));
              return results.map((r) => r.vinylId);
            },
            catch: (cause) =>
              new GeneralUserVinylError({
                message: ErrorMessage.make(`Could not get user ${status} vinyls`),
                cause,
              }),
          }),
          transientRetry,
        ),
    );

    const countVinylByStatus = Effect.fn("UserVinyl.countVinylByStatus")((userId: string, status: VinylStatus) => {
      return Effect.gen(function* () {
        const result = yield* Effect.tryPromise(() =>
          db
            .select({ count: count() })
            .from(userVinyl)
            .where(and(eq(userVinyl.userId, userId), eq(userVinyl.status, status))),
        );
        return result;
      }).pipe(
        Effect.catchTag("UnknownError", () => Effect.succeed([{ count: 0 }])),
        Effect.tap((value) => Effect.log("This the count of the", status, ": ", value)),
        Effect.map((value) => value.flatMap((v) => ({ count: v.count, status }))),
      );
    });

    const getUserVinylCountByStatus = Effect.fn("UserVinyl.getUserVinylCountByStatus")(
      (userId: string): Effect.Effect<UserVinylCountByStatus, never> =>
        Effect.gen(function* () {
          const status = ["collected", "ordered", "wishlist"];
          const countByStatus = Effect.all(status.map((s) => countVinylByStatus(userId, s)));
          return yield* countByStatus.pipe(Effect.map((value) => value.flatMap((v) => ({ ...v[0] }))));
        }),
    );

    const getVinylCollectionByStatus = Effect.fn("UserVinyl.GetVinylCollectionByStatus")(
      (
        userId: string,
        status: VinylStatus,
      ): Effect.Effect<VinylWithGenres[], VinylError | GeneralUserVinylError, VinylService> =>
        Effect.gen(function* () {
          const vinylService = yield* VinylService;

          const vinylIds = yield* getVinylsByStatus(userId, status);
          return yield* Effect.all(vinylIds.flatMap((vinylId) => vinylService.getVinylById(vinylId)));
        }),
    );

    const removeStatus = Effect.fn("UserVinyl.RemoveStatus")(
      (userId: string, vinylId: string): Effect.Effect<void, UserVinylNotFoundError> =>
        Effect.gen(function* () {
          const existing = yield* Effect.tryPromise({
            try: async () => {
              const result = await db
                .select({ favorite: userVinyl.favorite })
                .from(userVinyl)
                .where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId)))
                .limit(1);
              return result[0];
            },
            catch: (cause) =>
              new UserVinylNotFoundError({
                userId: UserId.make(userId),
                vinylId: VinylId.make(vinylId),
                message: ErrorMessage.make("Could not check user vinyl status"),
                cause,
              }),
          });

          if (!existing) {
            return yield* new UserVinylNotFoundError({
              userId: UserId.make(userId),
              vinylId: VinylId.make(vinylId),
              message: ErrorMessage.make("No status found to remove"),
              cause: new Error("User vinyl status does not exist"),
            });
          }

          if (existing.favorite) {
            yield* Effect.tryPromise({
              try: () =>
                db
                  .update(userVinyl)
                  .set({ status: null })
                  .where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId))),
              catch: (cause) =>
                new UserVinylNotFoundError({
                  userId: UserId.make(userId),
                  vinylId: VinylId.make(vinylId),
                  message: ErrorMessage.make("Could not remove user vinyl status"),
                  cause,
                }),
            });
          } else {
            yield* Effect.tryPromise({
              try: () => db.delete(userVinyl).where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId))),
              catch: (cause) =>
                new UserVinylNotFoundError({
                  userId: UserId.make(userId),
                  vinylId: VinylId.make(vinylId),
                  message: ErrorMessage.make("Could not remove user vinyl status"),
                  cause,
                }),
            });
          }
        }),
    );

    const setFavorite = Effect.fn("UserVinyl.SetFavorite")(
      (userId: string, vinylId: string, favorite: boolean): Effect.Effect<void, CouldNotSetUserVinylFavoriteError> =>
        Effect.gen(function* () {
          if (favorite) {
            yield* Effect.tryPromise({
              try: () =>
                db
                  .insert(userVinyl)
                  .values({ userId, vinylId, favorite: true })
                  .onConflictDoUpdate({
                    target: [userVinyl.userId, userVinyl.vinylId],
                    set: { favorite: true },
                  }),
              catch: (cause) =>
                new CouldNotSetUserVinylFavoriteError({
                  userId: UserId.make(userId),
                  vinylId: VinylId.make(vinylId),
                  message: ErrorMessage.make("Could not set user vinyl favorite"),
                  cause,
                }),
            });
            return;
          }

          const existing = yield* Effect.tryPromise({
            try: async () => {
              const result = await db
                .select({ status: userVinyl.status })
                .from(userVinyl)
                .where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId)))
                .limit(1);
              return result[0];
            },
            catch: (cause) =>
              new CouldNotSetUserVinylFavoriteError({
                userId: UserId.make(userId),
                vinylId: VinylId.make(vinylId),
                message: ErrorMessage.make("Could not check user vinyl favorite"),
                cause,
              }),
          });

          if (!existing) {
            return;
          }

          if (existing.status) {
            yield* Effect.tryPromise({
              try: () =>
                db
                  .update(userVinyl)
                  .set({ favorite: false })
                  .where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId))),
              catch: (cause) =>
                new CouldNotSetUserVinylFavoriteError({
                  userId: UserId.make(userId),
                  vinylId: VinylId.make(vinylId),
                  message: ErrorMessage.make("Could not unset user vinyl favorite"),
                  cause,
                }),
            });
          } else {
            yield* Effect.tryPromise({
              try: () => db.delete(userVinyl).where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId))),
              catch: (cause) =>
                new CouldNotSetUserVinylFavoriteError({
                  userId: UserId.make(userId),
                  vinylId: VinylId.make(vinylId),
                  message: ErrorMessage.make("Could not unset user vinyl favorite"),
                  cause,
                }),
            });
          }
        }),
    );

    const getFavorite = Effect.fn("UserVinyl.GetFavorite")(
      (userId: string, vinylId: string): Effect.Effect<boolean, UserVinylNotFoundError> =>
        Effect.retry(
          Effect.tryPromise({
            try: async () => {
              const result = await db
                .select({ favorite: userVinyl.favorite })
                .from(userVinyl)
                .where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId)))
                .limit(1);
              return result[0]?.favorite ?? false;
            },
            catch: (cause) =>
              new UserVinylNotFoundError({
                userId: UserId.make(userId),
                vinylId: VinylId.make(vinylId),
                message: ErrorMessage.make("Could not get user vinyl favorite"),
                cause,
              }),
          }),
          transientRetry,
        ),
    );

    const getFavoriteVinyls = Effect.fn("UserVinyl.GetFavoriteVinyls")(
      (userId: string): Effect.Effect<string[], GeneralUserVinylError> =>
        Effect.retry(
          Effect.tryPromise({
            try: async () => {
              const results = await db
                .select({ vinylId: userVinyl.vinylId })
                .from(userVinyl)
                .where(and(eq(userVinyl.userId, userId), eq(userVinyl.favorite, true)));
              return results.map((r) => r.vinylId);
            },
            catch: (cause) =>
              new GeneralUserVinylError({
                message: ErrorMessage.make("Could not get user favorite vinyls"),
                cause,
              }),
          }),
          transientRetry,
        ),
    );

    const getVinylStates = Effect.fn("UserVinyl.GetStates")(
      (
        userId: string,
        vinylIds: string[],
      ): Effect.Effect<
        Array<{ vinylId: string; status: VinylStatus | null; favorite: boolean }>,
        GeneralUserVinylError
      > =>
        Effect.retry(
          Effect.tryPromise({
            try: async () => {
              if (vinylIds.length === 0) {
                return [];
              }
              const results = await db
                .select({
                  vinylId: userVinyl.vinylId,
                  status: userVinyl.status,
                  favorite: userVinyl.favorite,
                })
                .from(userVinyl)
                .where(and(eq(userVinyl.userId, userId), inArray(userVinyl.vinylId, vinylIds)));
              return results.map((r) => ({
                vinylId: r.vinylId,
                status: r.status !== null && isVinylStatus(r.status) ? r.status : null,
                favorite: r.favorite,
              }));
            },
            catch: (cause) =>
              new GeneralUserVinylError({
                message: ErrorMessage.make("Could not get user vinyl states"),
                cause,
              }),
          }),
          transientRetry,
        ),
    );

    return Service.of({
      setStatus,
      getStatus,
      getVinylsByStatus,
      getVinylCollectionByStatus,
      removeStatus,
      setFavorite,
      getFavorite,
      getFavoriteVinyls,
      getVinylStates,
      getUserVinylCountByStatus,
    });
  }),
);

export { Service as UserVinylService, layer as UserVinylLayer, type UserVinylError };
