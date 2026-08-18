import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { Effect } from "effect";
import { z } from "zod";
import { effectRuntimeMiddleware } from "#/middleware/effect";
import { AuthService } from "#/services/auth";
import { CommentService } from "#/services/comment";
import { VinylService } from "#/services/vinyl";

const CreateVinylSchema = z.object({
  title: z.string(),
  name: z.string(),
  artist: z.string(),
  productLabel: z.string(),
  description: z.string(),
  releaseDate: z.coerce.date(),
  recordDate: z.coerce.date(),
  genre: z.array(z.object({ title: z.string(), value: z.string() })),
  tracklist: z.array(z.object({ title: z.string() })),
});

export const createVinyl = createServerFn({ method: "POST" })
  .validator(CreateVinylSchema)
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ data, context }) => {
    await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService;
        return yield* vinylService.createVinyl({
          ...data,
          releaseDate: new Date(data.releaseDate),
          recordDate: new Date(data.recordDate),
        });
      }),
    );
  });

export const getVinyls = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService;
        return yield* vinylService.getVinyls();
      }),
    );
  });

const GetVinylByTitleSchema = z.object({
  title: z.string(),
});

export const getVinylByTitle = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetVinylByTitleSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService;
        return yield* vinylService.getVinylByTitle(data.title);
      }),
    );
  });

const GetVinylByIdSchema = z.object({
  id: z.string(),
});

export const getVinylById = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetVinylByIdSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService;
        return yield* vinylService.getVinylById(data.id);
      }),
    );
  });

const GetVinylsBasedOnGenre = z.object({
  title: z.string(),
});

export const getVinylsBasedOnGenre = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetVinylsBasedOnGenre)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService;
        return yield* vinylService.getVinylBasedOnGenre(data.title);
      }),
    );
  });

const GetCommentsForVinylSchema = z.object({
  title: z.string(),
});

export const getCommentsForVinylFn = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetCommentsForVinylSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService;
        return yield* vinylService.getVinylWithComment(data.title);
      }),
    );
  });

const CommentOnVinylSchema = z.object({
  comment: z.string(),
  vinylId: z.string(),
});

export const commentOnVinylFn = createServerFn({ method: "POST" })
  .validator(CommentOnVinylSchema)
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const commentService = yield* CommentService;

        const session = yield* authService.requireSession(getRequestHeaders());
        return yield* commentService.commentOnVinyl(data.comment, data.vinylId, session.user.id);
      }).pipe(Effect.catchTag("UnauthorizedError", () => Effect.die(redirect({ to: "/signin" })))),
    );
  });

const EditCommentSchema = z.object({
  commentId: z.string(),
  text: z.string(),
});

export const editCommentFn = createServerFn({ method: "POST" })
  .validator(EditCommentSchema)
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const commentService = yield* CommentService;

        const session = yield* authService.requireSession(getRequestHeaders());
        return yield* commentService.editComment(
          data.commentId,
          data.text,
          session.user.id,
          session.user.role === "admin",
        );
      }).pipe(Effect.catchTag("UnauthorizedError", () => Effect.die(redirect({ to: "/signin" })))),
    );
  });

const DeleteCommentSchema = z.object({
  commentId: z.string(),
});

export const deleteCommentFn = createServerFn({ method: "POST" })
  .validator(DeleteCommentSchema)
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const authService = yield* AuthService;
        const commentService = yield* CommentService;

        const session = yield* authService.requireSession(getRequestHeaders());
        return yield* commentService.deleteComment(data.commentId, session.user.id, session.user.role === "admin");
      }).pipe(Effect.catchTag("UnauthorizedError", () => Effect.die(redirect({ to: "/signin" })))),
    );
  });
