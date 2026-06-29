import { db } from "#/db"
import { genre } from "#/db/schema"

import { createServerFn } from "@tanstack/react-start"
import { eq } from "drizzle-orm"
import { z } from "zod"

const GetGenreSchema = z.object({
  title: z.string(),
})

export const getGenre = createServerFn({ method: "GET" })
  .validator(GetGenreSchema)
  .handler(async ({ data }) => {
    return await db.select().from(genre).where(eq(genre.title, data.title))
  })

export const getGenres = createServerFn({ method: "GET" }).handler(async () => {
  return await db.select().from(genre)
})

const UpdateGenreSchema = z.object({
  title: z.string(),
  value: z.string(),
})

export const updateGenre = createServerFn({ method: "POST" })
  .validator(UpdateGenreSchema)
  .handler(async ({ data }) => {
    console.log(data, "[data in updateGenre]")
    const newGenres = await db
      .insert(genre)
      .values({ title: data.title, value: data.value })
      .onConflictDoNothing()
      .returning({ title: genre.title, value: genre.value })
    return newGenres
  })

export const getTop5Genres = createServerFn({ method: "GET" }).handler(
  async () => {
    return await db.select().from(genre).limit(5)
  }
)
