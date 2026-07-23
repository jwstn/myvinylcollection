import { useSuspenseQuery } from "@tanstack/react-query";
import { getSessionOptions } from "#/queries/session/query-options";

export function AuthRestrictWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSuspenseQuery(getSessionOptions());

  return session?.user && children;
}
