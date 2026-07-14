import { useSession } from "#/lib/auth-client"

export function AuthRestrictWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session } = useSession()
  return session && session.user && children
}
