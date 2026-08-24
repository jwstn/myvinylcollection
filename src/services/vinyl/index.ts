import { and, eq, ilike, isNull, or, sql } from "drizzle-orm";
import { Effect } from "effect";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";
import { comment, genre, user, vinyl, vinylGenre } from "#/db/schema";
import type { Vinyl, VinylSearchResult, VinylWithComment, VinylWithGenre } from "#/db/types";
import { VinylTitle } from "#/services/branded";
import { Database } from "#/services/database";
import { ErrorMessage } from "#/services/types";
import { CommentsNotFoundError, CreateError, GeneralError, NotFoundError } from "#/services/vinyl/errors";
import type { CreateVinylInput } from "#/services/vinyl/types";

export type VinylWithGenres = Vinyl & { genre: string[] };

export type VinylError = GeneralError | NotFoundError | CommentsNotFoundError | CreateError;

interface Interface {
  readonly getVinylByTitle: (title: string) => Effect.Effect<VinylWithGenres, NotFoundError>;
  readonly getVinylById: (id: string) => Effect.Effect<VinylWithGenres, NotFoundError>;
  readonly getVinyls: () => Effect.Effect<VinylWithGenres[], GeneralError>;
  readonly getVinylBasedOnGenre: (genreTitle: string) => Effect.Effect<VinylWithGenre[], NotFoundError>;
  readonly getVinylWithComment: (vinylTitle: string) => Effect.Effect<VinylWithComment[], CommentsNotFoundError>;
  readonly createVinyl: (input: CreateVinylInput) => Effect.Effect<void, CreateError>;
  readonly searchVinyls: (term: string) => Effect.Effect<VinylSearchResult[], GeneralError>;
}

class Service extends Context.Service<Service, Interface>()("@myvinylcollection/service/vinyl/VinylService") {}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const db = yield* Database;

    const getVinylIds = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylIds")(
      (): Effect.Effect<string[], GeneralError> => {
        return Effect.tryPromise({
          try: () => db.select({ vinylId: vinyl.id }).from(vinyl),
          catch: (cause) =>
            new GeneralError({
              message: ErrorMessage.make("Error trying to query vinyls"),
              cause,
            }),
        }).pipe(Effect.map((rows) => rows.flatMap((r) => r.vinylId)));
      },
    );

    const getVinylById = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylById")(
      (id: string): Effect.Effect<VinylWithGenres, NotFoundError> => {
        return Effect.tryPromise({
          try: () =>
            db
              .select({
                vinyl,
                genres: sql<string[]>`array_agg(${genre.value})`,
              })
              .from(vinyl)
              .leftJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
              .leftJoin(genre, eq(genre.title, vinylGenre.genreId))
              .where(eq(vinyl.id, id))
              .groupBy(vinyl.id),
          catch: (cause) =>
            new NotFoundError({
              id: VinylTitle.make(id),
              cause,
              message: ErrorMessage.make(`Error trying to find Vinyl: ${id}`),
            }),
        }).pipe(Effect.map((rows) => rows.flatMap((r) => ({ ...r.vinyl, genre: r.genres }))[0]));
      },
    );

    const getVinyls = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinyls")(
      (): Effect.Effect<VinylWithGenres[], GeneralError> => {
        return Effect.gen(function* () {
          const ids = yield* getVinylIds().pipe(
            Effect.catchTag("@myvinylcollection/service/vinyl/VinylService/GeneralError", () => Effect.succeed([])),
          );
          return yield* Effect.all(ids.map((id) => getVinylById(id)));
        }).pipe(
          Effect.catchTag("@myvinylcollection/service/vinyl/VinylService/NotFoundError", (error) =>
            Effect.die(
              new GeneralError({
                cause: error.cause,
                message: ErrorMessage.make(error.message),
              }),
            ),
          ),
        );
      },
    );

    const getVinylByTitle = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylByTitle")(
      (title: string): Effect.Effect<VinylWithGenres, NotFoundError> => {
        return Effect.tryPromise({
          try: () =>
            db
              .select({
                vinyl,
                genres: sql<string[]>`array_agg(${genre.value})`,
              })
              .from(vinyl)
              .leftJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
              .leftJoin(genre, eq(genre.title, vinylGenre.genreId))
              .where(eq(vinyl.title, title))
              .groupBy(vinyl.id),
          catch: (cause) =>
            new NotFoundError({
              id: VinylTitle.make(title),
              cause,
              message: ErrorMessage.make(`Error trying to find Vinyl: ${title}`),
            }),
        }).pipe(Effect.map((rows) => rows.flatMap((r) => ({ ...r.vinyl, genre: r.genres }))[0]));
      },
    );

    const getVinylBasedOnGenre = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylBasedOnGenre")(
      (genreTitle: string): Effect.Effect<VinylWithGenre[], NotFoundError> =>
        Effect.tryPromise({
          try: () =>
            db
              .select()
              .from(vinyl)
              .innerJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
              .innerJoin(genre, eq(genre.title, vinylGenre.genreId))
              .where(eq(vinylGenre.genreId, genreTitle)),
          catch: (cause) =>
            new NotFoundError({
              id: VinylTitle.make(String(vinyl.id)),
              cause,
              message: ErrorMessage.make(`Failed to find vinyl by genre: ${genreTitle}`),
            }),
        }).pipe(Effect.map((queryData) => queryData.map((q) => ({ vinyl: q.vinyl, genre: q.genre })))),
    );

    const getVinylWithComment = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylWithComment")(
      (vinylTitle: string): Effect.Effect<VinylWithComment[], CommentsNotFoundError> =>
        Effect.tryPromise({
          try: () =>
            db
              .select()
              .from(comment)
              .innerJoin(vinyl, eq(comment.vinylId, vinyl.id))
              .innerJoin(user, eq(comment.userId, user.id))
              .where(and(eq(vinyl.title, vinylTitle), isNull(comment.deletedAt))),
          catch: (cause) =>
            new CommentsNotFoundError({
              id: VinylTitle.make(vinylTitle),
              message: ErrorMessage.make("Could not query comments for vinyl"),
              cause,
            }),
        }),
    );

    const createVinyl = Effect.fn("@myvinylcollection/service/vinyl/VinylService/createVinyl")(
      (input: CreateVinylInput): Effect.Effect<void, CreateError> =>
        Effect.gen(function* () {
          const releaseDateMs = input.releaseDate.getTime();
          const recordDateMs = input.recordDate.getTime();
          const newVinylId = crypto.randomUUID();

          const genreIds = input.genre.map((g) => g.title);

          yield* Effect.tryPromise({
            try: () => {
              return db.transaction(async (tx) => {
                await tx.insert(vinyl).values({
                  id: newVinylId,
                  title: input.title,
                  name: input.name,
                  artist: input.artist,
                  label: input.productLabel,
                  description: input.description,
                  releaseDate: releaseDateMs,
                  recordDate: recordDateMs,
                  tracklist: input.tracklist,
                });

                if (genreIds.length > 0) {
                  await tx.insert(vinylGenre).values(
                    genreIds.map((genreId) => ({
                      vinylId: newVinylId,
                      genreId,
                    })),
                  );
                }
              });
            },
            catch: (cause) =>
              new CreateError({
                message: ErrorMessage.make("Failed to create vinyl"),
                cause,
              }),
          });
        }),
    );

    const searchVinyls = Effect.fn("@myvinylcollection/service/vinyl/VinylService/searchVinyls")(
      (term: string): Effect.Effect<VinylSearchResult[], GeneralError> => {
        const normalized = term.toLowerCase();
        const rank = (vinyl: Vinyl): number => {
          if (vinyl.name?.toLowerCase().includes(normalized)) return 0;
          if (vinyl.artist?.toLowerCase().includes(normalized)) return 1;
          return 2;
        };
        const pattern = `%${term}%`;

        return Effect.tryPromise({
          try: () =>
            db
              .select()
              .from(vinyl)
              .where(or(ilike(vinyl.name, pattern), ilike(vinyl.artist, pattern), ilike(vinyl.label, pattern)))
              .orderBy(vinyl.name),
          catch: (cause) =>
            new GeneralError({
              message: ErrorMessage.make("Error trying to search vinyls"),
              cause,
            }),
        }).pipe(
          Effect.map((rows) =>
            rows.sort((a, b) => rank(a) - rank(b)).map(({ id, title, name, artist }) => ({ id, title, name, artist })),
          ),
        );
      },
    );

    return Service.of({
      getVinylByTitle,
      getVinylById,
      getVinyls,
      getVinylBasedOnGenre,
      getVinylWithComment,
      createVinyl,
      searchVinyls,
    });
  }),
);

export { layer as VinylLayer, Service as VinylService, type VinylWithGenre };
