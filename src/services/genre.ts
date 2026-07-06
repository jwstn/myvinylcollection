import { eq } from "drizzle-orm"
import { Effect, Schema } from "effect"
import * as Context from "effect/Context"
import * as Layer from "effect/Layer"
import { genre } from "#/db/schema"
import { Database } from "#/services/database"
import type { Genre } from "#/queries/genre/types"

const GenreId = Schema.String.pipe(Schema.brand("GenreId"))
type GenreId = typeof GenreId.Type

const ErrorMessage = Schema.String.pipe(Schema.brand("ErrorMessage"))
type ErrorMessage = typeof ErrorMessage.Type

class Message extends Schema.Class<Message>("Message")({
  message: ErrorMessage,
  cause: Schema.Unknown,
}) {}

class GenerelGenreError extends Schema.TaggedClass<GenerelGenreError>()(
  "GenerelGenreError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class GenreNotFoundError extends Schema.TaggedErrorClass<GenreNotFoundError>()(
  "GenreNotFoundError",
  {
    id: GenreId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class GenreCouldNotBeCreatedError extends Schema.TaggedErrorClass<GenreCouldNotBeCreatedError>()(
  "GenreCouldNotBeCreatedError",
  {
    id: GenreId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

const GenreError = Schema.Union([
  GenerelGenreError,
  GenreNotFoundError,
  GenreCouldNotBeCreatedError,
])

export type GenreError = typeof GenreError.Type

export class GenreService extends Context.Service<
  GenreService,
  {
    readonly getGenre: (
      title: string
    ) => Effect.Effect<Genre[], GenreNotFoundError>
    readonly getTop5Genre: () => Effect.Effect<Genre[], GenerelGenreError>
    readonly getGenres: () => Effect.Effect<Genre[], GenerelGenreError>
    readonly createGenre: (
      title: string,
      value: string
    ) => Effect.Effect<Genre[], GenreCouldNotBeCreatedError>
  }
>()("myvinylcollection/services/genre/GenreService") {
  static readonly Live = Layer.effect(
    GenreService,
    Effect.gen(function* () {
      const db = yield* Database

      const getGenre = Effect.fn("Vinyl.getVinyl")(
        (genreTitle: string): Effect.Effect<Genre[], GenreNotFoundError> =>
          Effect.tryPromise({
            try: () =>
              db.select().from(genre).where(eq(genre.title, genreTitle)),
            catch: (cause) =>
              new GenreNotFoundError({
                id: GenreId.make(genreTitle),
                message: ErrorMessage.make("Genre could not be found!"),
                cause,
              }),
          })
      )

      const getTop5Genre = Effect.fn("getTop5Genre")(
        (): Effect.Effect<Genre[], GenerelGenreError> =>
          Effect.tryPromise({
            try: () => db.select().from(genre).limit(5),
            catch: (cause) =>
              new GenerelGenreError({
                message: ErrorMessage.make("Could not query top 5 genre"),
                cause,
              }),
          })
      )

      const getGenres = Effect.fn("Vinyl.getVinyls")(
        (): Effect.Effect<Genre[], GenerelGenreError> =>
          Effect.tryPromise({
            try: () => db.select().from(genre),
            catch: (cause) =>
              new GenerelGenreError({
                message: ErrorMessage.make("Could not query Genre"),
                cause,
              }),
          })
      )

      const createGenre = Effect.fn("Vinyl.createGenre")(
        (
          title: string,
          value: string
        ): Effect.Effect<Genre[], GenreCouldNotBeCreatedError> =>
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
                message: ErrorMessage.make("Could not query Genre"),
                cause,
              }),
          })
      )

      return { getGenre, getTop5Genre, getGenres, createGenre }
    })
  )
}

export const getGenreFlow = (title: string) =>
  Effect.gen(function* () {
    const genreService = yield* GenreService
    return yield* genreService.getGenre(title)
  })

export const getTop5GenreFlow = Effect.gen(function* () {
  const genreService = yield* GenreService
  return yield* genreService.getTop5Genre()
})

export const getGenresFlow = Effect.gen(function* () {
  const genreService = yield* GenreService
  return yield* genreService.getGenres()
})

export const createGenreFlow = (title: string, value: string) =>
  Effect.gen(function* () {
    const genreService = yield* GenreService
    return yield* genreService.createGenre(title, value)
  })
