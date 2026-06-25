import { db } from "#/db"
import { genre } from "#/db/schema"
import { queryOptions } from "@tanstack/react-query"
import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

export const getGenre = createServerFn({ method: "GET" }).handler(async () => {
  const allGenre = await db.select().from(genre)
  console.log(allGenre)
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
  value: z.string(),
})

export const updateGenre = createServerFn({ method: "POST" })
  .validator(UpdateGenreSchema)
  .handler(async ({ data }) => {
    const newGenres = await db
      .insert(genre)
      .values({ value: data.value })
      .onConflictDoNothing()
      .returning({ id: genre.id, value: genre.value })
    return newGenres
  })
