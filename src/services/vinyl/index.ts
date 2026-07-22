import { Effect, Schema } from "effect"
import * as Context from "effect/Context"
import * as Layer from "effect/Layer"
import type {
  Vinyl,
  VinylWithComment,
  VinylWithGenre,
} from "#/db/types"
import { Database } from "#/services/database"
import { ErrorMessage } from "#/services/types"
import { VinylTitle } from "#/services/branded"
import type { CreateVinylInput } from "./types"
import { VinylRepository } from "./repository"
import {
  GeneralVinylError,
  VinylNotFoundError,
  CommentsNotFoundError,
  CreateVinylError,
} from "#/db/errors"

type VinylWithGenres = Vinyl & { genre: string[] }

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
      const repo = new VinylRepository(db)

      const getVinyls = Effect.fn("Vinyl.getVinyls")(
        (): Effect.Effect<Vinyl[], GeneralVinylError> =>
          Effect.tryPromise({
            try: () => repo.findAll(),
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
              const rows = await repo.findByTitle(title)

              if (rows.length === 0) {
                const singleVinyl = await repo.findSingleByTitle(title)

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
              const queryData = await repo.findByGenre(genreTitle)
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
            try: () => repo.findWithComments(vinylTitle),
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
          Effect.tryPromise({
            try: () => {
              const releaseDateMs = input.releaseDate.getTime()
              const recordDateMs = input.recordDate.getTime()
              const newVinylId = crypto.randomUUID()

              return repo.create(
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
                input.genre.map((g) => g.title)
              )
            },
            catch: (cause) =>
              new CreateVinylError({
                message: ErrorMessage.make("Failed to create vinyl"),
                cause,
              }),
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
