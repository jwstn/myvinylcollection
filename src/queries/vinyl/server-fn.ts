import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"
import { db } from "#/db"
import { vinyl, vinylGenre } from "#/db/schema"
import { VinylService } from "#/services/vinyl"
import { viynlEffectRuntimeMiddleware } from "#/middleware/effect"
import * as Effect from "effect/Effect"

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

export const getVinyls = createServerFn({ method: "GET" })
  .middleware([viynlEffectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService
        return yield* vinylService.getVinyls()
      })
    )
  })

const GetVinylSchema = z.object({
  title: z.string(),
})

export const getVinyl = createServerFn({ method: "GET" })
  .middleware([viynlEffectRuntimeMiddleware])
  .validator(GetVinylSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService
        return yield* vinylService.getVinyl(data.title)
      })
    )
  })

const GetVinylsBasedOnGenre = z.object({
  title: z.string(),
})

export const getVinylsBasedOnGenre = createServerFn({ method: "GET" })
  .middleware([viynlEffectRuntimeMiddleware])
  .validator(GetVinylsBasedOnGenre)
  .handler(async ({ data, context }) => {
    return await context.runEffect(
      Effect.gen(function* () {
        const vinylService = yield* VinylService
        return yield* vinylService.getVinylBasedOnGenre(data.title)
      })
    )
  })
