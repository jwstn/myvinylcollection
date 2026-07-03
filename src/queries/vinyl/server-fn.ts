import { createServerFn } from "@tanstack/react-start"
import * as Effect from "effect/Effect"
import { z } from "zod"
import { db } from "#/db"
import { vinyl, vinylGenre } from "#/db/schema"
import { AppLayer } from "#/services/app"
import {
  getVinylBasedOnGenreFlow,
  getVinylFlow,
  getVinylsFlow,
} from "#/services/vinyl"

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
  return await Effect.runPromise(getVinylsFlow.pipe(Effect.provide(AppLayer)))
})

const GetVinylSchema = z.object({
  title: z.string(),
})

export const getVinyl = createServerFn({ method: "GET" })
  .validator(GetVinylSchema)
  .handler(async ({ data }) => {
    return await Effect.runPromise(
      getVinylFlow(data.title).pipe(Effect.provide(AppLayer))
    )
  })

const GetVinylsBasedOnGenre = z.object({
  title: z.string(),
})

export const getVinylsBasedOnGenre = createServerFn({ method: "GET" })
  .validator(GetVinylsBasedOnGenre)
  .handler(async ({ data }) => {
    return await Effect.runPromise(
      getVinylBasedOnGenreFlow(data.title).pipe(Effect.provide(AppLayer))
    )
  })
