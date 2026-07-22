import type { vinyl, vinylGenre, genre, comment, user } from "#/db/schema"
import type { InferInsertModel, InferSelectModel } from "drizzle-orm"

export type Vinyl = InferSelectModel<typeof vinyl>
export type NewVinyl = InferInsertModel<typeof vinyl>

export type VinylGenre = InferSelectModel<typeof vinylGenre>

export type Genre = InferSelectModel<typeof genre>
export type NewGenre = InferInsertModel<typeof genre>

export type User = InferSelectModel<typeof user>
export type NewUser = InferInsertModel<typeof user>

export type VinylComment = InferSelectModel<typeof comment>
export type NewVinylComment = InferInsertModel<typeof comment>

export type VinylWithGenre = {
  vinyl: Vinyl
  genre: Genre | null
}

export type VinylWithComment = {
  vinyl: Vinyl
  comment: VinylComment
  user: User
}
