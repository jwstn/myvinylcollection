import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { Effect } from "effect";
import * as Option from "effect/Option";
import { z } from "zod";
import { VINYL_STATUSES } from "#/db/types";
import { effectRuntimeMiddleware } from "#/middleware/effect";
import { AuthService } from "#/services/auth";
import { UserVinylService } from "#/services/user-vinyl";

const GetUserVinylStatusSchema = z.object({
  vinylId: z.string(),
});

export const getUserVinylStatusFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetUserVinylStatusSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const userVinylService = yield* UserVinylService;

        const session = yield* authService.getSession(getRequestHeaders());
        if (Option.isNone(session)) {
          return null;
        }
        return yield* userVinylService.getStatus(session.value.user.id, data.vinylId);
      }),
    );
  });

const SetUserVinylStatusSchema = z.object({
  vinylId: z.string(),
  status: z.enum(VINYL_STATUSES),
});

export const setUserVinylStatusFn = createServerFn({ method: "POST" })
  .middleware([effectRuntimeMiddleware])
  .validator(SetUserVinylStatusSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const userVinylService = yield* UserVinylService;

        const session = yield* authService.requireSession(getRequestHeaders());
        return yield* userVinylService.setStatus(session.user.id, data.vinylId, data.status);
      }).pipe(Effect.catchTag("UnauthorizedError", () => Effect.die(redirect({ to: "/signin" })))),
    );
  });

const RemoveUserVinylStatusSchema = z.object({
  vinylId: z.string(),
});

export const removeUserVinylStatusFn = createServerFn({ method: "POST" })
  .middleware([effectRuntimeMiddleware])
  .validator(RemoveUserVinylStatusSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const userVinylService = yield* UserVinylService;

        const session = yield* authService.requireSession(getRequestHeaders());
        return yield* userVinylService.removeStatus(session.user.id, data.vinylId);
      }).pipe(Effect.catchTag("UnauthorizedError", () => Effect.die(redirect({ to: "/signin" })))),
    );
  });

const GetUserVinylsByStatusSchema = z.object({
  userId: z.string(),
  status: z.enum(VINYL_STATUSES),
});

export const getUserVinylsByStatusFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetUserVinylsByStatusSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const userVinylService = yield* UserVinylService;
        return yield* userVinylService.getVinylsByStatus(data.userId, data.status);
      }),
    );
  });

export const getUserVinylCountByStatusFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetUserVinylsByStatusSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const userVinylService = yield* UserVinylService;
        return yield* userVinylService.getUserVinylCountByStatus(data.userId, data.status);
      }),
    );
  });

const GetUserVinylFavoriteSchema = z.object({
  vinylId: z.string(),
});

export const getUserVinylFavoriteFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetUserVinylFavoriteSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const userVinylService = yield* UserVinylService;

        const session = yield* authService.getSession(getRequestHeaders());
        if (Option.isNone(session)) {
          return false;
        }
        return yield* userVinylService.getFavorite(session.value.user.id, data.vinylId);
      }),
    );
  });

const SetUserVinylFavoriteSchema = z.object({
  vinylId: z.string(),
  favorite: z.boolean(),
});

export const setUserVinylFavoriteFn = createServerFn({ method: "POST" })
  .middleware([effectRuntimeMiddleware])
  .validator(SetUserVinylFavoriteSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const userVinylService = yield* UserVinylService;

        const session = yield* authService.requireSession(getRequestHeaders());
        return yield* userVinylService.setFavorite(session.user.id, data.vinylId, data.favorite);
      }).pipe(Effect.catchTag("UnauthorizedError", () => Effect.die(redirect({ to: "/signin" })))),
    );
  });

const GetUserFavoriteVinylsSchema = z.object({
  userId: z.string(),
});

export const getUserFavoriteVinylsFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetUserFavoriteVinylsSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const userVinylService = yield* UserVinylService;
        return yield* userVinylService.getFavoriteVinyls(data.userId);
      }),
    );
  });

const GetUserVinylStatesSchema = z.object({
  vinylIds: z.array(z.string()).max(200),
});

export const getUserVinylStatesFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetUserVinylStatesSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const userVinylService = yield* UserVinylService;

        const session = yield* authService.getSession(getRequestHeaders());
        if (Option.isNone(session)) {
          return [];
        }
        return yield* userVinylService.getVinylStates(session.value.user.id, data.vinylIds);
      }),
    );
  });

const GetVinylCollectionByStatusSchema = z.object({
  userId: z.string(),
  status: z.enum(["collected", "wishlist", "ordered"]),
});

export const getVinylCollectionByStatusFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetVinylCollectionByStatusSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const userVinylService = yield* UserVinylService;

        const session = yield* authService.getSession(getRequestHeaders());
        if (Option.isNone(session)) {
          return [];
        }

        return yield* userVinylService.getVinylCollectionByStatus(data.userId, data.status);
      }),
    );
  });
