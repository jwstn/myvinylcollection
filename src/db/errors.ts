import { Schema } from "effect";
import { CommentId, GenreId, UserId, VinylId, VinylTitle } from "#/services/branded";
import { Message } from "#/services/types";

// --- Vinyl errors ---

export class GeneralVinylError extends Schema.TaggedErrorClass<GeneralVinylError>()("GeneralVinylError", {
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

export class VinylNotFoundError extends Schema.TaggedErrorClass<VinylNotFoundError>()("VinylNotFoundError", {
  id: VinylTitle,
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

export class CommentsNotFoundError extends Schema.TaggedErrorClass<CommentsNotFoundError>()("CommentsNotFoundError", {
  id: VinylTitle,
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

export class CreateVinylError extends Schema.TaggedErrorClass<CreateVinylError>()("CreateVinylError", {
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

// --- Genre errors ---

export class GeneralGenreError extends Schema.TaggedErrorClass<GeneralGenreError>()("GeneralGenreError", {
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

export class GenreNotFoundError extends Schema.TaggedErrorClass<GenreNotFoundError>()("GenreNotFoundError", {
  id: GenreId,
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

export class GenreCouldNotBeCreatedError extends Schema.TaggedErrorClass<GenreCouldNotBeCreatedError>()(
  "GenreCouldNotBeCreatedError",
  {
    id: GenreId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

// --- Comment errors ---

export class CommentNotFoundError extends Schema.TaggedErrorClass<CommentNotFoundError>()("CommentNotFoundError", {
  id: CommentId,
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

export class CouldNotCreateCommentError extends Schema.TaggedErrorClass<CouldNotCreateCommentError>()(
  "CouldNotCreateCommentError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

export class CouldNotEditCommentError extends Schema.TaggedErrorClass<CouldNotEditCommentError>()(
  "CouldNotEditCommentError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

export class CouldNotDeleteCommentError extends Schema.TaggedErrorClass<CouldNotDeleteCommentError>()(
  "CouldNotDeleteCommentError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

export class UnauthorizedCommentActionError extends Schema.TaggedErrorClass<UnauthorizedCommentActionError>()(
  "UnauthorizedCommentActionError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

// --- User errors ---

export class UserNotFoundError extends Schema.TaggedErrorClass<UserNotFoundError>()("UserNotFoundError", {
  id: UserId,
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

export class CouldNotUpdateUser extends Schema.TaggedErrorClass<CouldNotUpdateUser>()("CouldNotUpdateUser", {
  id: UserId,
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

// --- UserVinyl errors ---

export class GeneralUserVinylError extends Schema.TaggedErrorClass<GeneralUserVinylError>()("GeneralUserVinylError", {
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}

export class UserVinylNotFoundError extends Schema.TaggedErrorClass<UserVinylNotFoundError>()(
  "UserVinylNotFoundError",
  {
    userId: UserId,
    vinylId: VinylId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

export class CouldNotSetUserVinylStatusError extends Schema.TaggedErrorClass<CouldNotSetUserVinylStatusError>()(
  "CouldNotSetUserVinylStatusError",
  {
    userId: UserId,
    vinylId: VinylId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

export class CouldNotSetUserVinylFavoriteError extends Schema.TaggedErrorClass<CouldNotSetUserVinylFavoriteError>()(
  "CouldNotSetUserVinylFavoriteError",
  {
    userId: UserId,
    vinylId: VinylId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}
