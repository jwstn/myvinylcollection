import { queryOptions } from "@tanstack/react-query"
import {
  getVinyls,
  getVinyl,
  getVinylsBasedOnGenre,
  getCommentsForVinylFn,
} from "#/queries/vinyl/server-fn"

export function getVinylOptions(title: string) {
  return queryOptions({
    queryKey: ["vinyl", title],
    queryFn: () => getVinyl({ data: { title } }),
    staleTime: 5 * 1000,
  })
}

export function getVinylsOptions() {
  return queryOptions({
    queryKey: ["vinyls"],
    queryFn: () => getVinyls(),
    staleTime: 5 * 1000,
  })
}

export function getVinylBaseOnGenreOptions(genreTitle: string) {
  return queryOptions({
    queryKey: ["vinylBasedOnGenre", genreTitle],
    queryFn: () => getVinylsBasedOnGenre({ data: { title: genreTitle } }),
    staleTime: 5 * 1000,
  })
}

export function getCommentsForVinylOptions(title: string) {
  return queryOptions({
    queryKey: ["commentsForVinyl", title],
    queryFn: () => getCommentsForVinylFn({ data: { title } }),
    staleTime: 5 * 1000,
  })
}
