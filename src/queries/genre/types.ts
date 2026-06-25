import type { genre } from "#/db/schema"
import type { InferInsertModel, InferSelectModel } from "drizzle-orm"

export type Genre = InferSelectModel<typeof genre>
export type NewGenre = InferInsertModel<typeof genre>
