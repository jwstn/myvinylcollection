import type { user } from "#/db/schema"
import type { InferInsertModel, InferSelectModel } from "drizzle-orm"

export type User = InferSelectModel<typeof user>
export type NewUser = InferInsertModel<typeof user>
