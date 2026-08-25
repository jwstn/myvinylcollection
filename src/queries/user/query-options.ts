import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "#/queries/query-keys";
import { getUserFn, getUsesrFn } from "./server-fn";

export function getUserQueryOptions(username: string) {
  return queryOptions({
    queryFn: () => getUserFn({ data: { username } }),
    queryKey: queryKeys.user.one(username),
    staleTime: 5 * 1000,
  });
}

export function getUsersQueryOptions() {
  return queryOptions({
    queryFn: () => getUsesrFn(),
    queryKey: queryKeys.user.all(),
    staleTime: 5 * 1000,
  });
}
