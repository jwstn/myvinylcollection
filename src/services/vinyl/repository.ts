import { and, eq, isNull } from "drizzle-orm"
import { comment, genre, user, vinyl, vinylGenre } from "#/db/schema"
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js"
import * as schema from "#/db/schema"

export class VinylRepository {
  constructor(private readonly db: PostgresJsDatabase<typeof schema>) {}

  async findAll() {
    return this.db.select().from(vinyl)
  }

  async findByTitle(title: string) {
    return this.db
      .select()
      .from(vinyl)
      .innerJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
      .innerJoin(genre, eq(genre.title, vinylGenre.genreId))
      .where(eq(vinyl.title, title))
  }

  async findSingleByTitle(title: string) {
    return this.db
      .select()
      .from(vinyl)
      .where(eq(vinyl.title, title))
      .limit(1)
  }

  async findByGenre(genreTitle: string) {
    return this.db
      .select()
      .from(vinyl)
      .innerJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
      .innerJoin(genre, eq(genre.title, vinylGenre.genreId))
      .where(eq(vinylGenre.genreId, genreTitle))
  }

  async findWithComments(vinylTitle: string) {
    return this.db
      .select()
      .from(comment)
      .innerJoin(vinyl, eq(comment.vinylId, vinyl.id))
      .innerJoin(user, eq(comment.userId, user.id))
      .where(and(eq(vinyl.title, vinylTitle), isNull(comment.deletedAt)))
  }

  async create(
    input: {
      id: string
      title: string
      artist: string
      label: string
      description: string
      releaseDate: number
      recordDate: number
      tracklist: Array<{ title: string }>
    },
    genreIds: string[]
  ) {
    await this.db.transaction(async (tx) => {
      await tx.insert(vinyl).values(input)

      if (genreIds.length > 0) {
        await tx.insert(vinylGenre).values(
          genreIds.map((genreId) => ({
            vinylId: input.id,
            genreId,
          }))
        )
      }
    })
  }
}
