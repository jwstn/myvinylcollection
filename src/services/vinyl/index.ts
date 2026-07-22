import { and, eq, isNull } from "drizzle-orm"
import { Effect, Schema } from "effect"
import * as Context from "effect/Context"
import * as Layer from "effect/Layer"
import { comment, genre, user, vinyl, vinylGenre } from "#/db/schema"
import type {
  Vinyl,
  VinylWithComment,
  VinylWithGenre,
} from "#/queries/vinyl/types"
import { Database } from "#/services/database"
import { Message, ErrorMessage } from "#/services/types"
import { VinylTitle } from "#/services/branded"
import type { CreateVinylInput } from "./types"

type VinylWithGenres = Vinyl & { genre: string[] }

class GeneralVinylError extends Schema.TaggedClass<GeneralVinylError>()(
  "GeneralVinylError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class VinylNotFoundError extends Schema.TaggedErrorClass<VinylNotFoundError>()(
  "VinylNotFoundError",
  {
    id: VinylTitle,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class CommentsNotFoundError extends Schema.TaggedErrorClass<CommentsNotFoundError>()(
  "CommentsNotFoundError",
  {
    id: VinylTitle,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class CreateVinylError extends Schema.TaggedErrorClass<CreateVinylError>()(
  "CreateVinylError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

const VinylError = Schema.Union([
  GeneralVinylError,
  VinylNotFoundError,
  CommentsNotFoundError,
  CreateVinylError,
])

export type VinylError = typeof VinylError.Type

export class VinylService extends Context.Service<
  VinylService,
  {
    readonly getVinyl: (
      title: string
    ) => Effect.Effect<VinylWithGenres[], VinylNotFoundError>
    readonly getVinyls: () => Effect.Effect<Vinyl[], GeneralVinylError>
    readonly getVinylBasedOnGenre: (
      genreTitle: string
    ) => Effect.Effect<VinylWithGenre[], VinylNotFoundError>
    readonly getVinylWithComment: (vinylTitle: string) => Effect.Effect<
      Array<{
        comment: {
          id: string
          text: string
          vinylId: string
          userId: string
          createdAt: Date
          updatedAt: Date
          deletedAt: Date | null
        }
        user: { id: string; name: string; email: string; image: string | null }
        vinyl: { id: string; title: string | null }
      }>,
      CommentsNotFoundError
    >
    readonly createVinyl: (
      input: CreateVinylInput
    ) => Effect.Effect<void, CreateVinylError>
  }
>()("myvinylcollection/services/vinyl/VinylService") {
  static readonly Live = Layer.effect(
    VinylService,
    Effect.gen(function* () {
      const db = yield* Database

      const getVinyls = Effect.fn("Vinyl.getVinyls")(
        (): Effect.Effect<Vinyl[], GeneralVinylError> =>
          Effect.tryPromise({
            try: () => db.select().from(vinyl),
            catch: (cause) =>
              new GeneralVinylError({
                message: ErrorMessage.make("Error trying to query vinyls"),
                cause,
              }),
          })
      )

      const getVinyl = Effect.fn("Vinyl.getVinyl")(
        (title: string): Effect.Effect<VinylWithGenres[], VinylNotFoundError> =>
          Effect.tryPromise({
            try: async () => {
              const rows = await db
                .select()
                .from(vinyl)
                .innerJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
                .innerJoin(genre, eq(genre.title, vinylGenre.genreId))
                .where(eq(vinyl.title, title))

              if (rows.length === 0) {
                const singleVinyl = await db
                  .select()
                  .from(vinyl)
                  .where(eq(vinyl.title, title))
                  .limit(1)

                if (singleVinyl.length === 0) return []

                return [{ ...singleVinyl[0], genre: [] }]
              }

              const genreNames = [
                ...new Set(rows.map((r) => r.genre.value)),
              ]

              return [{ ...rows[0].vinyl, genre: genreNames }]
            },
            catch: (cause) =>
              new VinylNotFoundError({
                id: VinylTitle.make(title),
                cause,
                message: ErrorMessage.make(
                  `Error trying to find Vinyl: ${title}`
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
                id: VinylTitle.make(genreTitle),
                message: ErrorMessage.make(
                  "Could not find vinyl based on genre"
                ),
                cause,
              }),
          })
      )

      const getVinylWithComment = Effect.fn("Vinyl.GetVinylWithComment")(
        (
          vinylTitle: string
        ): Effect.Effect<VinylWithComment[], CommentsNotFoundError> =>
          Effect.tryPromise({
            try: async () =>
              db
                .select()
                .from(comment)
                .innerJoin(vinyl, eq(comment.vinylId, vinyl.id))
                .innerJoin(user, eq(comment.userId, user.id))
                .where(
                  and(eq(vinyl.title, vinylTitle), isNull(comment.deletedAt))
                ),
            catch: (cause) =>
              new CommentsNotFoundError({
                id: VinylTitle.make(vinylTitle),
                message: ErrorMessage.make(
                  "Could not query comments for vinyl"
                ),
                cause,
              }),
          })
      )

      const createVinyl = Effect.fn("Vinyl.CreateVinyl")(
        (input: CreateVinylInput): Effect.Effect<void, CreateVinylError> =>
          Effect.gen(function* () {
            const releaseDateMs = input.releaseDate.getTime()
            const recordDateMs = input.recordDate.getTime()

            const newVinylId = crypto.randomUUID()

            yield* Effect.tryPromise({
              try: () =>
                db.transaction(async (tx) => {
                  await tx.insert(vinyl).values({
                    id: newVinylId,
                    title: input.title,
                    artist: input.artist,
                    label: input.productLabel,
                    description: input.description,
                    releaseDate: releaseDateMs,
                    recordDate: recordDateMs,
                    tracklist: input.tracklist,
                  })

                  if (input.genre.length > 0) {
                    await tx.insert(vinylGenre).values(
                      input.genre.map((g) => ({
                        vinylId: newVinylId,
                        genreId: g.title,
                      }))
                    )
                  }
                }),
              catch: (cause) =>
                new CreateVinylError({
                  message: ErrorMessage.make("Failed to create vinyl"),
                  cause,
                }),
            })
          })
      )

      return {
        getVinyls,
        getVinyl,
        getVinylBasedOnGenre,
        getVinylWithComment,
        createVinyl,
      }
    })
  )
}
