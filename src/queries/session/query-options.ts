import { queryOptions } from "@tanstack/react-query"
import { getSessionFn } from "#/queries/session/server-fn"

export function getSessionOptions() {
  return queryOptions({
    queryKey: ["genres"],
    queryFn: () => getSessionFn(),
    staleTime: 5 * 1000,
  })
}
