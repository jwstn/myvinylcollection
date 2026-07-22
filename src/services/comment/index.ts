import { and, eq, isNull } from "drizzle-orm"
import { Effect, Schema } from "effect"
import * as Context from "effect/Context"
import * as Layer from "effect/Layer"
import { comment } from "#/db/schema"
import { Database } from "#/services/database"
import { Message, ErrorMessage } from "#/services/types"
import { CommentId } from "#/services/branded"

class CommentNotFoundError extends Schema.TaggedErrorClass<CommentNotFoundError>()(
  "CommentNotFoundError",
  {
    id: CommentId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class CouldNotCreateCommentError extends Schema.TaggedErrorClass<CouldNotCreateCommentError>()(
  "CouldNotCreateCommentError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class CouldNotEditCommentError extends Schema.TaggedErrorClass<CouldNotEditCommentError>()(
  "CouldNotEditCommentError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class CouldNotDeleteCommentError extends Schema.TaggedErrorClass<CouldNotDeleteCommentError>()(
  "CouldNotDeleteCommentError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

class UnauthorizedCommentActionError extends Schema.TaggedErrorClass<UnauthorizedCommentActionError>()(
  "UnauthorizedCommentActionError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

const CommentError = Schema.Union([
  CommentNotFoundError,
  CouldNotCreateCommentError,
  CouldNotEditCommentError,
  CouldNotDeleteCommentError,
  UnauthorizedCommentActionError,
])

export type CommentError = typeof CommentError.Type

export class CommentService extends Context.Service<
  CommentService,
  {
    readonly commentOnVinyl: (
      text: string,
      vinylId: string,
      userId: string
    ) => Effect.Effect<void, CouldNotCreateCommentError>
    readonly editComment: (
      commentId: string,
      text: string,
      userId: string,
      isAdmin: boolean
    ) => Effect.Effect<
      void,
      | CommentNotFoundError
      | CouldNotEditCommentError
      | UnauthorizedCommentActionError
    >
    readonly deleteComment: (
      commentId: string,
      userId: string,
      isAdmin: boolean
    ) => Effect.Effect<
      void,
      | CommentNotFoundError
      | CouldNotDeleteCommentError
      | UnauthorizedCommentActionError
    >
  }
>()("myvinylcollection/services/comment/CommentService") {
  static readonly Live = Layer.effect(
    CommentService,
    Effect.gen(function* () {
      const db = yield* Database

      const requireCommentAuthorization = (
        commentId: string,
        userId: string,
        isAdmin: boolean,
        action: "edit" | "delete"
      ): Effect.Effect<
        { userId: string },
        CommentNotFoundError | UnauthorizedCommentActionError
      > =>
        Effect.gen(function* () {
          const existingComment = yield* Effect.tryPromise({
            try: async () => {
              const result = await db
                .select({ userId: comment.userId })
                .from(comment)
                .where(
                  and(eq(comment.id, commentId), isNull(comment.deletedAt))
                )
                .limit(1)
              return result[0]
            },
            catch: (cause) =>
              new CommentNotFoundError({
                id: CommentId.make(commentId),
                message: ErrorMessage.make("Comment not found"),
                cause,
              }),
          })

          if (!existingComment) {
            return yield* new CommentNotFoundError({
              id: CommentId.make(commentId),
              message: ErrorMessage.make("Comment not found"),
              cause: new Error("Comment does not exist or is deleted"),
            })
          }

          if (existingComment.userId !== userId && !isAdmin) {
            return yield* new UnauthorizedCommentActionError({
              message: ErrorMessage.make(
                `Not authorized to ${action} this comment`
              ),
              cause: new Error("User is not comment author or admin"),
            })
          }

          return existingComment
        })

      const commentOnVinyl = Effect.fn("Comment.Create")(
        (
          text: string,
          vinylId: string,
          userId: string
        ): Effect.Effect<void, CouldNotCreateCommentError> =>
          Effect.tryPromise({
            try: () =>
              db.insert(comment).values({
                text,
                vinylId,
                userId,
              }),
            catch: (cause) =>
              new CouldNotCreateCommentError({
                message: ErrorMessage.make("Could not comment on vinyl"),
                cause,
              }),
          })
      )

      const editComment = Effect.fn("Comment.Edit")(
        (
          commentId: string,
          text: string,
          userId: string,
          isAdmin: boolean
        ): Effect.Effect<
          void,
          | CommentNotFoundError
          | CouldNotEditCommentError
          | UnauthorizedCommentActionError
        > =>
          Effect.gen(function* () {
            yield* requireCommentAuthorization(
              commentId,
              userId,
              isAdmin,
              "edit"
            )

            yield* Effect.tryPromise({
              try: () =>
                db
                  .update(comment)
                  .set({ text, updatedAt: new Date() })
                  .where(eq(comment.id, commentId)),
              catch: (cause) =>
                new CouldNotEditCommentError({
                  message: ErrorMessage.make("Could not edit comment"),
                  cause,
                }),
            })
          })
      )

      const deleteComment = Effect.fn("Comment.Delete")(
        (
          commentId: string,
          userId: string,
          isAdmin: boolean
        ): Effect.Effect<
          void,
          | CommentNotFoundError
          | CouldNotDeleteCommentError
          | UnauthorizedCommentActionError
        > =>
          Effect.gen(function* () {
            yield* requireCommentAuthorization(
              commentId,
              userId,
              isAdmin,
              "delete"
            )

            yield* Effect.tryPromise({
              try: () =>
                db
                  .update(comment)
                  .set({ deletedAt: new Date() })
                  .where(eq(comment.id, commentId)),
              catch: (cause) =>
                new CouldNotDeleteCommentError({
                  message: ErrorMessage.make("Could not delete comment"),
                  cause,
                }),
            })
          })
      )

      return {
        commentOnVinyl,
        editComment,
        deleteComment,
      }
    })
  )
}
