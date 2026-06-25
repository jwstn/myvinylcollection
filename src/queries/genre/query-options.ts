import { db } from "#/db"
import { genre } from "#/db/schema"
import { queryOptions } from "@tanstack/react-query"
import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

export const getGenre = createServerFn({ method: "GET" }).handler(async () => {
  const allGenre = await db.select().from(genre)
  return allGenre
})

export function getGenreOptions() {
  return queryOptions({
    queryKey: ["genre"],
    queryFn: () => getGenre(),
    staleTime: 5 * 1000,
  })
}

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
