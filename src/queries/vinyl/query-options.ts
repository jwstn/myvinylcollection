import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "#/queries/query-keys";
import {
  getCommentsForVinylFn,
  getVinyl,
  getVinyls,
  getVinylsBasedOnGenre,
} from "#/queries/vinyl/server-fn";

export function getVinylOptions(title: string) {
  return queryOptions({
    queryKey: queryKeys.vinyl.one(title),
    queryFn: () => getVinyl({ data: { title } }),
    staleTime: 5 * 1000,
  });
}

export function getVinylsOptions() {
  return queryOptions({
    queryKey: queryKeys.vinyl.list(),
    queryFn: () => getVinyls(),
    staleTime: 5 * 1000,
  });
}

export function getVinylBaseOnGenreOptions(genreTitle: string) {
  return queryOptions({
    queryKey: queryKeys.vinyl.byGenre(genreTitle),
    queryFn: () => getVinylsBasedOnGenre({ data: { title: genreTitle } }),
    staleTime: 5 * 1000,
  });
}

export function getCommentsForVinylOptions(title: string) {
  return queryOptions({
    queryKey: queryKeys.comment.forVinyl(title),
    queryFn: () => getCommentsForVinylFn({ data: { title } }),
    staleTime: 5 * 1000,
  });
}
