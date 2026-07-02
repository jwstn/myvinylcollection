import type { vinyl, vinylGenre } from "#/db/schema"
import type { InferInsertModel, InferSelectModel } from "drizzle-orm"
import type { Genre } from "#/queries/genre/types"

export type Vinyl = InferSelectModel<typeof vinyl>
export type Newvinyl = InferInsertModel<typeof vinyl>

export type VinylGenre = InferSelectModel<typeof vinylGenre>

export type VinylWithGenre = {
  vinyl: Vinyl
  genre: Genre
}
