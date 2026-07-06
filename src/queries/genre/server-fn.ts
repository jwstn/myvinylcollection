import { genreEffectRuntimeMiddleware } from "#/middleware/effect"
import {
  createGenreFlow,
  getGenreFlow,
  getGenresFlow,
  getTop5GenreFlow,
} from "#/services/genre"

import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

const GetGenreSchema = z.object({
  title: z.string(),
})

export const getGenre = createServerFn({ method: "GET" })
  .middleware([genreEffectRuntimeMiddleware])
  .validator(GetGenreSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(getGenreFlow(data.title))
  })

export const getGenres = createServerFn({ method: "GET" })
  .middleware([genreEffectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(getGenresFlow)
  })

const UpdateGenreSchema = z.object({
  title: z.string(),
  value: z.string(),
})

export const updateGenre = createServerFn({ method: "POST" })
  .middleware([genreEffectRuntimeMiddleware])
  .validator(UpdateGenreSchema)
  .handler(async ({ data, context }) => {
    return await context.runEffect(createGenreFlow(data.title, data.value))
  })

export const getTop5Genres = createServerFn({ method: "GET" })
  .middleware([genreEffectRuntimeMiddleware])
  .handler(async ({ context }) => {
    return await context.runEffect(getTop5GenreFlow)
  })
