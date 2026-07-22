import { queryOptions } from "@tanstack/react-query"
import { getUserFn } from "./server-fn"
import { queryKeys } from "#/queries/query-keys"

export function getUserQueryOptions(username: string) {
  return queryOptions({
    queryFn: () => getUserFn({ data: { username } }),
    queryKey: queryKeys.user.one(username),
    staleTime: 5 * 1000,
  })
}
