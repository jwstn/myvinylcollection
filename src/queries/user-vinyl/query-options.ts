import { queryOptions } from "@tanstack/react-query";
import type { VinylStatus } from "#/db/types";
import { queryKeys } from "#/queries/query-keys";
import {
  getUserFavoriteVinylsFn,
  // getUserProfileCollectionFn,
  getUserVinylFavoriteFn,
  getUserVinylStatesFn,
  getUserVinylStatusFn,
  getUserVinylsByStatusFn,
} from "#/queries/user-vinyl/server-fn";

export function getUserVinylStatusOptions(vinylId: string) {
  return queryOptions({
    queryKey: queryKeys.userVinyl.status(vinylId),
    queryFn: () => getUserVinylStatusFn({ data: { vinylId } }),
    staleTime: 5 * 1000,
  });
}

export function getUserVinylsByStatusOptions(userId: string, status: VinylStatus) {
  return queryOptions({
    queryKey: queryKeys.userVinyl.byStatus(userId, status),
    queryFn: () => getUserVinylsByStatusFn({ data: { userId, status } }),
    staleTime: 5 * 1000,
  });
}

export function getUserVinylFavoriteOptions(vinylId: string) {
  return queryOptions({
    queryKey: queryKeys.userVinyl.favorite(vinylId),
    queryFn: () => getUserVinylFavoriteFn({ data: { vinylId } }),
    staleTime: 5 * 1000,
  });
}

export function getUserFavoriteVinylsOptions(userId: string) {
  return queryOptions({
    queryKey: queryKeys.userVinyl.favorites(userId),
    queryFn: () => getUserFavoriteVinylsFn({ data: { userId } }),
    staleTime: 5 * 1000,
  });
}

// export function getUserProfileCollectionOptions(userId: string) {
//   return queryOptions({
//     queryKey: queryKeys.userVinyl.profileCollection(userId),
//     queryFn: () => getUserProfileCollectionFn({ data: { userId } }),
//     staleTime: 5 * 1000,
//   });
// }

export function getUserVinylStatesOptions(vinylIds: string[]) {
  return queryOptions({
    queryKey: queryKeys.userVinyl.states(vinylIds),
    queryFn: () => getUserVinylStatesFn({ data: { vinylIds } }),
    staleTime: 5 * 1000,
  });
}
