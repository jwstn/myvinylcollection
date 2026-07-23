import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "#/queries/query-keys";
import { getUserFn } from "./server-fn";

export function getUserQueryOptions(username: string) {
  return queryOptions({
    queryFn: () => getUserFn({ data: { username } }),
    queryKey: queryKeys.user.one(username),
    staleTime: 5 * 1000,
  });
}
