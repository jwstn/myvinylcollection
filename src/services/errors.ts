import { Schema } from "effect"
import { Message } from "#/services/types"
import { UserId } from "#/services/branded"

export class UnauthorizedError extends Schema.TaggedErrorClass<UnauthorizedError>()(
  "UnauthorizedError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

export class GeneralAuthError extends Schema.TaggedErrorClass<GeneralAuthError>()(
  "GeneralAuthError",
  {
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}

export class CouldNotCreateUserError extends Schema.TaggedErrorClass<CouldNotCreateUserError>()(
  "CouldNotCreateUserError",
  {
    id: UserId,
    message: Message.fields.message,
    cause: Message.fields.cause,
  }
) {}
