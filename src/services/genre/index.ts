import { eq } from "drizzle-orm";
import { Effect, Schema } from "effect";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";
import { GeneralGenreError, GenreCouldNotBeCreatedError, GenreNotFoundError } from "#/db/errors";
import { genre } from "#/db/schema";
import type { Genre } from "#/db/types";
import { GenreId } from "#/services/branded";
import { Database } from "#/services/database";
import { transientRetry } from "#/services/retry";
import { ErrorMessage } from "#/services/types";

const GenreError = Schema.Union([GeneralGenreError, GenreNotFoundError, GenreCouldNotBeCreatedError]);

export type GenreError = typeof GenreError.Type;

export class GenreService extends Context.Service<
  GenreService,
  {
    readonly getGenre: (title: string) => Effect.Effect<Genre[], GenreNotFoundError>;
    readonly getTop5Genre: () => Effect.Effect<Genre[], GeneralGenreError>;
    readonly getGenres: () => Effect.Effect<Genre[], GeneralGenreError>;
    readonly createGenre: (title: string, value: string) => Effect.Effect<Genre[], GenreCouldNotBeCreatedError>;
  }
>()("myvinylcollection/services/genre/GenreService") {
  static readonly Live = Layer.effect(
    GenreService,
    Effect.gen(function* () {
      const db = yield* Database;

      const getGenre = Effect.fn("Genre.getGenre")(
        (genreTitle: string): Effect.Effect<Genre[], GenreNotFoundError> =>
          Effect.retry(
            Effect.tryPromise({
              try: () => db.select().from(genre).where(eq(genre.title, genreTitle)),
              catch: (cause) =>
                new GenreNotFoundError({
                  id: GenreId.make(genreTitle),
                  message: ErrorMessage.make("Genre could not be found!"),
                  cause,
                }),
            }),
            transientRetry,
          ),
      );

      const getTop5Genre = Effect.fn("Genre.getTop5Genre")(
        (): Effect.Effect<Genre[], GeneralGenreError> =>
          Effect.retry(
            Effect.tryPromise({
              try: () => db.select().from(genre).limit(5),
              catch: (cause) =>
                new GeneralGenreError({
                  message: ErrorMessage.make("Could not query top 5 genre"),
                  cause,
                }),
            }),
            transientRetry,
          ),
      );

      const getGenres = Effect.fn("Genre.getGenres")(
        (): Effect.Effect<Genre[], GeneralGenreError> =>
          Effect.retry(
            Effect.tryPromise({
              try: () => db.select().from(genre),
              catch: (cause) =>
                new GeneralGenreError({
                  message: ErrorMessage.make("Could not query Genre"),
                  cause,
                }),
            }),
            transientRetry,
          ),
      );

      const createGenre = Effect.fn("Genre.createGenre")(
        (title: string, value: string): Effect.Effect<Genre[], GenreCouldNotBeCreatedError> =>
          Effect.tryPromise({
            try: () =>
              db
                .insert(genre)
                .values({ title: title, value: value })
                .onConflictDoNothing()
                .returning({ title: genre.title, value: genre.value }),
            catch: (cause) =>
              new GenreCouldNotBeCreatedError({
                id: GenreId.make(title),
                message: ErrorMessage.make("Could not insert Genre"),
                cause,
              }),
          }),
      );

      return { getGenre, getTop5Genre, getGenres, createGenre };
    }),
  );
}
