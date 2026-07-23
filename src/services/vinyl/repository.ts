import { and, eq, isNull } from "drizzle-orm";
import { Effect, Schema } from "effect";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";
import { comment, genre, user, vinyl, vinylGenre } from "#/db/schema";
import type {
  NewVinyl,
  Vinyl,
  VinylWithComment,
  VinylWithGenre,
} from "#/db/types";
import { Database } from "#/services/database";

export class RepositoryError extends Schema.TaggedErrorClass<RepositoryError>()(
  "@myvinylcollection/service/vinyl/Repository/RepositoryError",
  {
    message: Schema.String,
    cause: Schema.Unknown,
  },
) {}

export interface Interface {
  readonly findAll: () => Effect.Effect<Vinyl[], RepositoryError>;
  readonly findByTitle: (
    title: string,
  ) => Effect.Effect<VinylWithGenre[], RepositoryError>;
  readonly findByGenre: (
    genreTitle: string,
  ) => Effect.Effect<VinylWithGenre[], RepositoryError>;
  readonly findWithComments: (
    vinylTitle: string,
  ) => Effect.Effect<VinylWithComment[], RepositoryError>;
  readonly create: (
    input: NewVinyl,
    genreIds: string[],
  ) => Effect.Effect<void, RepositoryError>;
}

export class VinylRepository extends Context.Service<
  VinylRepository,
  Interface
>()("@myvinylcollection/service/vinyl/Repository") {
  static readonly layer: Layer.Layer<VinylRepository, never, Database> =
    Layer.effect(
      VinylRepository,
      Effect.gen(function* () {
        const db = yield* Database;

        const findAll = Effect.fn(
          "@myvinylcollection/service/vinyl/Repository/findAll",
        )(function* () {
          return yield* Effect.tryPromise({
            try: () => db.select().from(vinyl),
            catch: (cause) =>
              new RepositoryError({
                message: "Failed to query vinyls",
                cause,
              }),
          });
        });

        const findByTitle = Effect.fn(
          "@myvinylcollection/service/vinyl/Repository/findByTitle",
        )(function* (title: string) {
          return yield* Effect.tryPromise({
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
          });
        });

        const findByGenre = Effect.fn(
          "@myvinylcollection/service/vinyl/Repository/findByGenre",
        )(function* (genreTitle: string) {
          return yield* Effect.tryPromise({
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
          });
        });

        const findWithComments = Effect.fn(
          "@myvinylcollection/service/vinyl/Repository/findWithComments",
        )(function* (vinylTitle: string) {
          return yield* Effect.tryPromise({
            try: () =>
              db
                .select()
                .from(comment)
                .innerJoin(vinyl, eq(comment.vinylId, vinyl.id))
                .innerJoin(user, eq(comment.userId, user.id))
                .where(
                  and(eq(vinyl.title, vinylTitle), isNull(comment.deletedAt)),
                ),
            catch: (cause) =>
              new RepositoryError({
                message: `Failed to find comments for: ${vinylTitle}`,
                cause,
              }),
          });
        });

        const create = Effect.fn(
          "@myvinylcollection/service/vinyl/Repository/create",
        )(function* (input: NewVinyl, genreIds: string[]) {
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

        return { findAll, findByTitle, findByGenre, findWithComments, create };
      }),
    );

  static readonly testLayer: Layer.Layer<VinylRepository> = Layer.succeed(
    VinylRepository,
    {
      findAll: () => Effect.die("not stubbed"),
      findByTitle: () => Effect.die("not stubbed"),
      findByGenre: () => Effect.die("not stubbed"),
      findWithComments: () => Effect.die("not stubbed"),
      create: () => Effect.die("not stubbed"),
    },
  );

  static readonly node = {
    service: VinylRepository,
    layer: VinylRepository.layer,
    deps: [] as const,
  };
}
