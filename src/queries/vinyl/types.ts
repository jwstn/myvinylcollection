import type { vinyl, vinylGenre, comment } from "#/db/schema"
import type { InferInsertModel, InferSelectModel } from "drizzle-orm"
import type { Genre } from "#/queries/genre/types"
import type { User } from "#/queries/user/types"

export type Vinyl = InferSelectModel<typeof vinyl>
export type Newvinyl = InferInsertModel<typeof vinyl>

export type VinylGenre = InferSelectModel<typeof vinylGenre>

export type VinylWithGenre = {
  vinyl: Vinyl
  genre: Genre
}

export type VinylComment = InferSelectModel<typeof comment>
export type NewVinylComment = InferInsertModel<typeof comment>

export type VinylWithComment = {
  vinyl: Vinyl
  comment: VinylComment
  user: User
}
