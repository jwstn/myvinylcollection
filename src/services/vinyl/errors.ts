import { Schema } from "effect";
import { VinylTitle } from "#/services/branded";
import { Message } from "#/services/types";

export class GeneralError extends Schema.TaggedErrorClass<GeneralError>()(
  "@myvinylcollection/service/vinyl/VinylService/GeneralError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

export class NotFoundError extends Schema.TaggedErrorClass<NotFoundError>()(
  "@myvinylcollection/service/vinyl/VinylService/NotFoundError",
  {
    id: VinylTitle,
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

export class CommentsNotFoundError extends Schema.TaggedErrorClass<CommentsNotFoundError>()(
  "@myvinylcollection/service/vinyl/VinylService/CommentsNotFoundError",
  {
    id: VinylTitle,
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}

export class CreateError extends Schema.TaggedErrorClass<CreateError>()(
  "@myvinylcollection/service/vinyl/VinylService/CreateError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  },
) {}
