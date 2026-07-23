import { createServerFn } from "@tanstack/react-start";
import * as Effect from "effect/Effect";
import { z } from "zod";
import { effectRuntimeMiddleware } from "#/middleware/effect";
import { GenreService } from "#/services/genre";

const GetGenreSchema = z.object({
  title: z.string(),
});

export const getGenre = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .validator(GetGenreSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const genreService = yield* GenreService;
        return yield* genreService.getGenre(data.title);
      }),
    );
  });

export const getGenres = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const genreService = yield* GenreService;
        return yield* genreService.getGenres();
      }),
    );
  });

const UpdateGenreSchema = z.object({
  title: z.string(),
  value: z.string(),
});

export const updateGenre = createServerFn({ method: "POST" })
  .middleware([effectRuntimeMiddleware])
  .validator(UpdateGenreSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const genreService = yield* GenreService;
        return yield* genreService.createGenre(data.title, data.value);
      }),
    );
  });

export const getTop5Genres = createServerFn({ method: "GET" })
  .middleware([effectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const genreService = yield* GenreService;
        return yield* genreService.getTop5Genre();
      }),
    );
  });
