import { db } from "#/db"
import { genre, vinyl, vinylGenre } from "#/db/schema"
import { createServerFn } from "@tanstack/react-start"
import { eq } from "drizzle-orm"
import { z } from "zod"

const CreateVinylSchema = z.object({
  title: z.string(),
  artist: z.string(),
  productLabel: z.string(),
  description: z.string(),
  releaseDate: z.string(),
  recordDate: z.string(),
  genre: z.array(z.object({ title: z.string(), value: z.string() })),
  tracklist: z.array(z.object({ title: z.string() })),
})

export const createVinyl = createServerFn({ method: "POST" })
  .validator(CreateVinylSchema)
  .handler(async ({ data }) => {
    const releaseDateMs = new Date(data.releaseDate).getTime()
    const recordDateMs = new Date(data.recordDate).getTime()

    const newVinylId = crypto.randomUUID()

    await db.transaction(async (tx) => {
      await tx.insert(vinyl).values({
        id: newVinylId,
        title: data.title,
        artist: data.artist,
        label: data.productLabel,
        description: data.description,
        releaseDate: releaseDateMs,
        recordDate: recordDateMs,
        tracklist: data.tracklist,
      })

      if (data.genre.length > 0) {
        await tx.insert(vinylGenre).values(
          data.genre.map((g) => ({
            vinylId: newVinylId,
            genreId: g.title,
          }))
        )
      }
    })
  })

export const getVinyls = createServerFn({ method: "GET" }).handler(async () => {
  return await db
    .select({ title: vinyl.title, artist: vinyl.artist })
    .from(vinyl)
})

const GetVinylSchema = z.object({
  title: z.string(),
})

export const getVinyl = createServerFn({ method: "GET" })
  .validator(GetVinylSchema)
  .handler(async ({ data }) => {
    return await db.select().from(vinyl).where(eq(vinyl.title, data.title))
  })

const GetVinylsBasedOnGenre = z.object({
  title: z.string(),
})

export const getVinylsBasedOnGenre = createServerFn({ method: "GET" })
  .validator(GetVinylsBasedOnGenre)
  .handler(async ({ data }) => {
    const queryData = await db
      .select()
      .from(vinyl)
      .leftJoin(vinylGenre, eq(vinyl.id, vinylGenre.vinylId))
      .leftJoin(genre, eq(genre.title, vinylGenre.genreId))
      .where(eq(vinylGenre.genreId, data.title))

    return queryData.map((q) => ({ vinyl: q.vinyl, genre: q.genre }))
  })
