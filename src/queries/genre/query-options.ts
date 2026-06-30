import { queryOptions } from "@tanstack/react-query"
import { getGenre, getGenres, getTop5Genres } from "#/queries/genre/server-fn"

export function getGenreOptions(title: string) {
  return queryOptions({
    queryKey: ["genre", title],
    queryFn: () => getGenre({ data: { title } }),
    staleTime: 5 * 1000,
  })
}

export function getGenresOptions() {
  return queryOptions({
    queryKey: ["genres"],
    queryFn: () => getGenres(),
    staleTime: 5 * 1000,
  })
}

export function getTop5GenresOption() {
  return queryOptions({
    queryKey: ["genres"],
    queryFn: () => getTop5Genres(),
    staleTime: 5 * 1000,
  })
}
