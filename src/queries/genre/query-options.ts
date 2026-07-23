import { queryOptions } from "@tanstack/react-query";
import { getGenre, getGenres, getTop5Genres } from "#/queries/genre/server-fn";
import { queryKeys } from "#/queries/query-keys";

export function getGenreOptions(title: string) {
  return queryOptions({
    queryKey: queryKeys.genre.one(title),
    queryFn: () => getGenre({ data: { title } }),
    staleTime: 5 * 1000,
  });
}

export function getGenresOptions() {
  return queryOptions({
    queryKey: queryKeys.genre.list(),
    queryFn: () => getGenres(),
    staleTime: 5 * 1000,
  });
}

export function getTop5GenresOption() {
  return queryOptions({
    queryKey: queryKeys.genre.list(),
    queryFn: () => getTop5Genres(),
    staleTime: 5 * 1000,
  });
}
