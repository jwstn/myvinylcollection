import { queryOptions } from "@tanstack/react-query"
import { getSessionFn } from "#/queries/session/server-fn"
import { queryKeys } from "#/queries/query-keys"

export function getSessionOptions() {
  return queryOptions({
    queryKey: queryKeys.session.current(),
    queryFn: () => getSessionFn(),
    staleTime: 5 * 1000,
  })
}
