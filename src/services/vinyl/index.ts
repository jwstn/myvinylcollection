import { eq } from "drizzle-orm"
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

class CommentsNotFoundError extends Schema.TaggedErrorClass<CommentsNotFoundError>()(
  "CommentsNotFoundError",
  {
    id: VinylId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class CouldNotCommentOnVinylError extends Schema.TaggedErrorClass<CouldNotCommentOnVinylError>()(
  "CouldNotCommentOnVinylError",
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
  CommentsNotFoundError,
  CouldNotCommentOnVinylError,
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
    readonly getVinylWithComment: (
      vinylId: string
    ) => Effect.Effect<VinylWithComment[], CommentsNotFoundError>
    readonly commentOnVinyl: (
      text: string,
      vinylId: string,
      userId: string
    ) => Effect.Effect<void, CouldNotCommentOnVinylError>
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
                .where(eq(vinyl.title, vinylTitle)),
            catch: (cause) =>
              new CommentsNotFoundError({
                id: VinylId.make(vinylTitle),
                message: ErrorMessage.make(
                  "Could not query comments for vinyl"
                ),
                cause,
              }),
          })
      )

      const commentOnVinyl = Effect.fn("Vinyl.CommentOnVinyl")(
        (
          text: string,
          vinylId: string,
          userId: string
        ): Effect.Effect<void, CouldNotCommentOnVinylError> =>
          Effect.tryPromise({
            try: () =>
              db.insert(comment).values({
                text,
                vinylId,
                userId,
              }),
            catch: (cause) =>
              new CouldNotCommentOnVinylError({
                id: VinylId.make(vinylId),
                message: ErrorMessage.make("Could not comment on vinyl"),
                cause,
              }),
          })
      )

      return {
        getVinyls,
        getVinyl,
        getVinylBasedOnGenre,
        commentOnVinyl,
        getVinylWithComment,
      }
    })
  )
}
