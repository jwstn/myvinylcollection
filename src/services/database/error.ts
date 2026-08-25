import * as Schema from "effect/Schema";
import { Message } from "../types";

export class DatabaseError extends Schema.TaggedErrorClass<DatabaseError>()("DatabaseError", {
  message: Message.fields.message,
  cause: Message.fields.cause,
}) {}
