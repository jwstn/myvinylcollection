import { getSessionOptions } from "#/queries/session/query-options"
import { useSuspenseQuery } from "@tanstack/react-query"

export function AuthRestrictWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session } = useSuspenseQuery(getSessionOptions())

  return session && session.user && children
}
