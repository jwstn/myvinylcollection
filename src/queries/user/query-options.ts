import { queryOptions } from "@tanstack/react-query"
import { getUserFn } from "./server-fn"

export function getUserQueryOptions(username: string) {
  return queryOptions({
    queryFn: () => getUserFn({ data: { username } }),
    queryKey: ["user", username],
    staleTime: 5 * 1000,
  })
}
