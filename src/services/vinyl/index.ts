import { Effect } from "effect";
import * as Context from "effect/Context";
import * as Layer from "effect/Layer";
import type { Vinyl, VinylSearchResult, VinylWithComment, VinylWithGenre } from "#/db/types";
import { VinylTitle } from "#/services/branded";
import { ErrorMessage } from "#/services/types";
import { CommentsNotFoundError, CreateError, GeneralError, NotFoundError } from "#/services/vinyl/errors";
import { VinylRepo } from "#/services/vinyl/repository";
import type { CreateVinylInput } from "#/services/vinyl/types";

export type VinylWithGenres = Vinyl & { genre: string[] };

function deduplicateGenres(rows: VinylWithGenre[]): VinylWithGenres[] {
  if (rows.length === 0) return [];
  const genreNames = [...new Set(rows.flatMap(({ genre }) => (genre ? [genre.value] : [])))];
  return [{ ...rows[0].vinyl, genre: genreNames }];
}

export type VinylError = GeneralError | NotFoundError | CommentsNotFoundError | CreateError;

interface Interface {
  readonly getVinylByTitle: (title: string) => Effect.Effect<VinylWithGenres[], NotFoundError>;
  readonly getVinylById: (id: string) => Effect.Effect<VinylWithGenres[], NotFoundError>;
  readonly getVinyls: () => Effect.Effect<Vinyl[], GeneralError>;
  readonly getVinylBasedOnGenre: (genreTitle: string) => Effect.Effect<VinylWithGenre[], NotFoundError>;
  readonly getVinylWithComment: (vinylTitle: string) => Effect.Effect<VinylWithComment[], CommentsNotFoundError>;
  readonly createVinyl: (input: CreateVinylInput) => Effect.Effect<void, CreateError>;
  readonly searchVinyls: (term: string) => Effect.Effect<VinylSearchResult[], GeneralError>;
}

class Service extends Context.Service<Service, Interface>()("@myvinylcollection/service/vinyl/VinylService") {}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const repo = yield* VinylRepo;

    const getVinyls = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinyls")(
      (): Effect.Effect<Vinyl[], GeneralError> =>
        repo.findAll().pipe(
          Effect.mapError(
            (cause) =>
              new GeneralError({
                message: ErrorMessage.make("Error trying to query vinyls"),
                cause,
              }),
          ),
        ),
    );

    const getVinylById = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylById")(
      (id: string): Effect.Effect<VinylWithGenres[], NotFoundError> =>
        Effect.gen(function* () {
          const rows = yield* repo.findById(id);
          return deduplicateGenres(rows);
        }).pipe(
          Effect.mapError(
            (cause) =>
              new NotFoundError({
                id: VinylTitle.make(title),
                cause,
                message: ErrorMessage.make(`Error trying to find Vinyl: ${title}`),
              }),
          ),
        ),
    );

    const getVinylByTitle = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylByTitle")(
      (title: string): Effect.Effect<VinylWithGenres[], NotFoundError> =>
        Effect.gen(function* () {
          const rows = yield* repo.findByTitle(title);
          return deduplicateGenres(rows);
        }).pipe(
          Effect.mapError(
            (cause) =>
              new NotFoundError({
                id: VinylTitle.make(title),
                cause,
                message: ErrorMessage.make(`Error trying to find Vinyl: ${title}`),
              }),
          ),
        ),
    );

    const getVinylBasedOnGenre = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylBasedOnGenre")(
      (genreTitle: string): Effect.Effect<VinylWithGenre[], NotFoundError> =>
        repo.findByGenre(genreTitle).pipe(
          Effect.map((queryData) => queryData.map((q) => ({ vinyl: q.vinyl, genre: q.genre }))),
          Effect.mapError(
            (cause) =>
              new NotFoundError({
                id: VinylTitle.make(genreTitle),
                message: ErrorMessage.make("Could not find vinyl based on genre"),
                cause,
              }),
          ),
        ),
    );

    const getVinylWithComment = Effect.fn("@myvinylcollection/service/vinyl/VinylService/getVinylWithComment")(
      (vinylTitle: string): Effect.Effect<VinylWithComment[], CommentsNotFoundError> =>
        repo.findWithComments(vinylTitle).pipe(
          Effect.mapError(
            (cause) =>
              new CommentsNotFoundError({
                id: VinylTitle.make(vinylTitle),
                message: ErrorMessage.make("Could not query comments for vinyl"),
                cause,
              }),
          ),
        ),
    );

    const createVinyl = Effect.fn("@myvinylcollection/service/vinyl/VinylService/createVinyl")(
      (input: CreateVinylInput): Effect.Effect<void, CreateError> =>
        Effect.gen(function* () {
          const releaseDateMs = input.releaseDate.getTime();
          const recordDateMs = input.recordDate.getTime();
          const newVinylId = crypto.randomUUID();

          yield* repo.create(
            {
              id: newVinylId,
              title: input.title,
              artist: input.artist,
              label: input.productLabel,
              description: input.description,
              releaseDate: releaseDateMs,
              recordDate: recordDateMs,
              tracklist: input.tracklist,
            },
            input.genre.map((g) => g.title),
          );
        }).pipe(
          Effect.mapError(
            (cause) =>
              new CreateError({
                message: ErrorMessage.make("Failed to create vinyl"),
                cause,
              }),
          ),
        ),
    );

    const searchVinyls = Effect.fn("@myvinylcollection/service/vinyl/VinylService/searchVinyls")(
      (term: string): Effect.Effect<VinylSearchResult[], GeneralError> => {
        const normalized = term.toLowerCase();
        const rank = (vinyl: Vinyl): number => {
          if (vinyl.name?.toLowerCase().includes(normalized)) return 0;
          if (vinyl.artist?.toLowerCase().includes(normalized)) return 1;
          return 2;
        };

        return repo.searchVinyls(term).pipe(
          Effect.map((rows) =>
            rows.sort((a, b) => rank(a) - rank(b)).map(({ id, title, name, artist }) => ({ id, title, name, artist })),
          ),
          Effect.mapError(
            (cause) =>
              new GeneralError({
                message: ErrorMessage.make("Error trying to search vinyls"),
                cause,
              }),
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

export { Service as VinylService, layer as VinylLayer, type VinylWithGenre };
