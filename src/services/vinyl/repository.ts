import { and, eq, ilike, isNull, or } from "drizzle-orm";
import { Effect, Schema } from "effect";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";
import { comment, genre, user, vinyl, vinylGenre } from "#/db/schema";
import type { NewVinyl, Vinyl, VinylWithComment, VinylWithGenre } from "#/db/types";
import { Database } from "#/services/database";
import { transientRetry } from "#/services/retry";

class RepositoryError extends Schema.TaggedErrorClass<RepositoryError>()(
  "@myvinylcollection/service/vinyl/Repository/RepositoryError",
  {
    message: Schema.String,
    cause: Schema.Unknown,
  },
) {}

interface Interface {
  readonly findAll: () => Effect.Effect<Vinyl[], RepositoryError>;
  readonly findByTitle: (title: string) => Effect.Effect<VinylWithGenre[], RepositoryError>;
  readonly findById: (id: string) => Effect.Effect<VinylWithGenre[], RepositoryError>;
  readonly findByGenre: (genreTitle: string) => Effect.Effect<VinylWithGenre[], RepositoryError>;
  readonly findWithComments: (vinylTitle: string) => Effect.Effect<VinylWithComment[], RepositoryError>;
  readonly create: (input: NewVinyl, genreIds: string[]) => Effect.Effect<void, RepositoryError>;
  readonly searchVinyls: (term: string) => Effect.Effect<Vinyl[], RepositoryError>;
}

class Repository extends Context.Service<Repository, Interface>()("@myvinylcollection/service/vinyl/Repository") {}

const layer = Layer.effect(
  Repository,
  Effect.gen(function* () {
    const db = yield* Database;

    const findAll = Effect.fn("@myvinylcollection/service/vinyl/Repository/findAll")(function* () {
      return yield* Effect.retry(
        Effect.tryPromise({
          try: () => db.select().from(vinyl),
          catch: (cause) =>
            new RepositoryError({
              message: "Failed to query vinyls",
              cause,
            }),
        }),
        transientRetry,
      );
    });

    const findById = Effect.fn("@myvinylcollection/service/vinyl/Repository/findById")(function* (id: string) {
      return yield* Effect.retry(
        Effect.tryPromise({
          try: () =>
            db
              .select()
              .from(vinyl)
              .leftJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
              .leftJoin(genre, eq(genre.title, vinylGenre.genreId))
              .where(eq(vinyl.id, id)),
          catch: (cause) =>
            new RepositoryError({
              message: `Failed to find vinyl by id: ${id}`,
              cause,
            }),
        }),
        transientRetry,
      );
    });

    const findByTitle = Effect.fn("@myvinylcollection/service/vinyl/Repository/findByTitle")(function* (title: string) {
      return yield* Effect.retry(
        Effect.tryPromise({
          try: () =>
            db
              .select()
              .from(vinyl)
              .leftJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
              .leftJoin(genre, eq(genre.title, vinylGenre.genreId))
              .where(eq(vinyl.title, title)),
          catch: (cause) =>
            new RepositoryError({
              message: `Failed to find vinyl by title: ${title}`,
              cause,
            }),
        }),
        transientRetry,
      );
    });

    const findByGenre = Effect.fn("@myvinylcollection/service/vinyl/Repository/findByGenre")(function* (
      genreTitle: string,
    ) {
      return yield* Effect.retry(
        Effect.tryPromise({
          try: () =>
            db
              .select()
              .from(vinyl)
              .innerJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
              .innerJoin(genre, eq(genre.title, vinylGenre.genreId))
              .where(eq(vinylGenre.genreId, genreTitle)),
          catch: (cause) =>
            new RepositoryError({
              message: `Failed to find vinyl by genre: ${genreTitle}`,
              cause,
            }),
        }),
        transientRetry,
      );
    });

    const findWithComments = Effect.fn("@myvinylcollection/service/vinyl/Repository/findWithComments")(function* (
      vinylTitle: string,
    ) {
      return yield* Effect.retry(
        Effect.tryPromise({
          try: () =>
            db
              .select()
              .from(comment)
              .innerJoin(vinyl, eq(comment.vinylId, vinyl.id))
              .innerJoin(user, eq(comment.userId, user.id))
              .where(and(eq(vinyl.title, vinylTitle), isNull(comment.deletedAt))),
          catch: (cause) =>
            new RepositoryError({
              message: `Failed to find comments for: ${vinylTitle}`,
              cause,
            }),
        }),
        transientRetry,
      );
    });

    const create = Effect.fn("@myvinylcollection/service/vinyl/Repository/create")(function* (
      input: NewVinyl,
      genreIds: string[],
    ) {
      return yield* Effect.tryPromise({
        try: () =>
          db.transaction(async (tx) => {
            await tx.insert(vinyl).values(input);

            if (genreIds.length > 0) {
              await tx.insert(vinylGenre).values(
                genreIds.map((genreId) => ({
                  vinylId: input.id,
                  genreId,
                })),
              );
            }
          }),
        catch: (cause) =>
          new RepositoryError({
            message: "Failed to create vinyl",
            cause,
          }),
      });
    });

    const searchVinyls = Effect.fn("@myvinylcollection/service/vinyl/Repository/searchVinyls")(function* (
      term: string,
    ) {
      const pattern = `%${term}%`;
      return yield* Effect.retry(
        Effect.tryPromise({
          try: () =>
            db
              .select()
              .from(vinyl)
              .where(or(ilike(vinyl.name, pattern), ilike(vinyl.artist, pattern), ilike(vinyl.label, pattern)))
              .orderBy(vinyl.name),
          catch: (cause) =>
            new RepositoryError({
              message: `Failed to search vinyls for: ${term}`,
              cause,
            }),
        }),
        transientRetry,
      );
    });

    return { findAll, findById, findByTitle, findByGenre, findWithComments, create, searchVinyls };
  }),
);

const testLayer: Layer.Layer<Repository> = Layer.succeed(Repository, {
  findAll: () => Effect.die("not stubbed"),
  findByTitle: () => Effect.die("not stubbed"),
  findById: () => Effect.die("not stubbed"),
  findByGenre: () => Effect.die("not stubbed"),
  findWithComments: () => Effect.die("not stubbed"),
  create: () => Effect.die("not stubbed"),
  searchVinyls: () => Effect.die("not stubbed"),
});

export { Repository as VinylRepo, RepositoryError, layer as VinylRepoLayer, testLayer as VinylRepoTestLayer };
