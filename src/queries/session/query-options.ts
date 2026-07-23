import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "#/queries/query-keys";
import { getSessionFn } from "#/queries/session/server-fn";

export function getSessionOptions() {
  return queryOptions({
    queryKey: queryKeys.session.current(),
    queryFn: () => getSessionFn(),
    staleTime: 5 * 1000,
  });
}
