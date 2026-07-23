import { createMiddleware } from "@tanstack/react-start";
import { type Context, Effect } from "effect";
import * as Layer from "effect/Layer";
import { AuthService } from "#/services/auth";
import { CommentService } from "#/services/comment";
import { Database } from "#/services/database";
import { GenreService } from "#/services/genre";
import { SentryLive } from "#/services/sentry";
import { UserService } from "#/services/user";
import { UserVinylService } from "#/services/user-vinyl";
import { VinylService } from "#/services/vinyl";
import { VinylRepository } from "#/services/vinyl/repository";

export type ServiceLayer =
  | AuthService
  | VinylService
  | CommentService
  | GenreService
  | UserService
  | UserVinylService;

const serviceLayer: Layer.Layer<ServiceLayer> = Layer.mergeAll(
  AuthService.Live,
  VinylService.layer.pipe(Layer.provide(VinylRepository.layer)),
  CommentService.Live,
  GenreService.Live,
  UserService.Live,
  UserVinylService.Live,
  SentryLive,
).pipe(Layer.provide(Database.Live)) as Layer.Layer<ServiceLayer>;

export const effectRuntimeMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  const ctx = Effect.runSync(
    Effect.scoped(Layer.build(serviceLayer)),
  ) as Context.Context<ServiceLayer>;
  const runEffect = <A, E>(effect: Effect.Effect<A, E, ServiceLayer>) =>
    Effect.runPromiseWith(ctx)(effect);

  return Effect.runPromise(
    Effect.promise(() => next({ context: { runEffect } })),
  );
});
