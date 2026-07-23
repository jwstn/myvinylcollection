import { Schema } from "effect";

export const ErrorMessage = Schema.String.pipe(Schema.brand("ErrorMessage"));
export type ErrorMessage = typeof ErrorMessage.Type;

export class Message extends Schema.Class<Message>("Message")({
  message: ErrorMessage,
  cause: Schema.Unknown,
}) {}
