import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "#/queries/query-keys";
import {
  getUserVinylStatusFn,
  getUserVinylsByStatusFn,
} from "#/queries/user-vinyl/server-fn";
import type { VinylStatus } from "#/db/vinyl-status";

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
