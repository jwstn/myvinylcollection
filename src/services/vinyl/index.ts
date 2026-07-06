import { eq } from "drizzle-orm"
import { Effect, Schema } from "effect"
import * as Context from "effect/Context"
import * as Layer from "effect/Layer"
import { genre, vinyl, vinylGenre } from "#/db/schema"
import type { Vinyl, VinylWithGenre } from "#/queries/vinyl/types"
import { Database } from "#/services/database"
import { Message, ErrorMessage } from "#/services/types"

const VinylId = Schema.String.pipe(Schema.brand("VinylId"))
type VinylId = typeof VinylId.Type

class GenerelVinylError extends Schema.TaggedClass<GenerelVinylError>()(
  "GenerelVinylError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class VinylNotFoundError extends Schema.TaggedErrorClass<VinylNotFoundError>()(
  "VinylNotFoundError",
  {
    id: VinylId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class VinylCouldNotBeCreatedError extends Schema.TaggedErrorClass<VinylCouldNotBeCreatedError>()(
  "VinylCouldNotBeCreatedError",
  {
    id: VinylId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

const VinylError = Schema.Union([
  GenerelVinylError,
  VinylNotFoundError,
  VinylCouldNotBeCreatedError,
])

export type VinylError = typeof VinylError.Type

export class VinylService extends Context.Service<
  VinylService,
  {
    readonly getVinyl: (
      title: string
    ) => Effect.Effect<Vinyl[], VinylNotFoundError>
    readonly getVinyls: () => Effect.Effect<Vinyl[], GenerelVinylError>
    readonly getVinylBasedOnGenre: (
      genreTitle: string
    ) => Effect.Effect<VinylWithGenre[], VinylNotFoundError>
  }
>()("myvinylcollection/services/vinyl/VinylService") {
  static readonly Live = Layer.effect(
    VinylService,
    Effect.gen(function* () {
      const db = yield* Database

      const getVinyls = Effect.fn("Vinyl.getVinyls")(
        (): Effect.Effect<Vinyl[], GenerelVinylError> =>
          Effect.tryPromise({
            try: () => db.select().from(vinyl),
            catch: (cause) =>
              new GenerelVinylError({
                message: ErrorMessage.make("Error tring to query vinyls"),
                cause,
              }),
          })
      )

      const getVinyl = Effect.fn("Vinyl.getVinyl")(
        (title: string): Effect.Effect<Vinyl[], VinylNotFoundError> =>
          Effect.tryPromise({
            try: () => db.select().from(vinyl).where(eq(vinyl.title, title)),
            catch: (cause) =>
              new VinylNotFoundError({
                id: VinylId.make(title),
                cause,
                message: ErrorMessage.make(
                  "Error trying to find Vinyl: " + title
                ),
              }),
          })
      )

      const getVinylBasedOnGenre = Effect.fn("Vinyl.getVinylBasedOnGenre")(
        (
          genreTitle: string
        ): Effect.Effect<VinylWithGenre[], VinylNotFoundError> =>
          Effect.tryPromise({
            try: async () => {
              const queryData = await db
                .select()
                .from(vinyl)
                .innerJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
                .innerJoin(genre, eq(genre.title, vinylGenre.genreId))
                .where(eq(vinylGenre.genreId, genreTitle))

              return queryData.map((q) => ({ vinyl: q.vinyl, genre: q.genre }))
            },
            catch: (cause) =>
              new VinylNotFoundError({
                id: VinylId.make(genreTitle),
                message: ErrorMessage.make(
                  "Couldn'd find vinyl based on genre"
                ),
                cause,
              }),
          })
      )

      return { getVinyls, getVinyl, getVinylBasedOnGenre }
    })
  )
}
