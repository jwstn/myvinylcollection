import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "#/queries/query-keys";
import {
  getCommentsForVinylFn,
  getVinylById,
  getVinylByTitle,
  getVinyls,
  getVinylsBasedOnGenre,
} from "#/queries/vinyl/server-fn";

export function getVinylByTitleOptions(title: string) {
  return queryOptions({
    queryKey: queryKeys.vinyl.one(title),
    queryFn: () => getVinylByTitle({ data: { title } }),
    staleTime: 5 * 1000,
  });
}

export function getVinylByIdOptions(id: string) {
  return queryOptions({
    queryKey: queryKeys.vinyl.one(id),
    queryFn: () => getVinylById({ data: { id } }),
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
