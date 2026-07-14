import { Button, buttonVariants } from "#/components/ui/button"
import { signOut } from "#/lib/auth-client"
import { getSessionOptions } from "#/queries/session/query-options"
import { useSuspenseQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { useNavigate } from "@tanstack/react-router"

export default function BetterAuthHeader() {
  const navigate = useNavigate()
  const { data: session, isPending } = useSuspenseQuery(getSessionOptions())

  if (isPending) {
    return (
      <div className="size-12 border-2 rounded-full bg-background animate-pulse" />
    )
  }

  if (session === null) {
    return (
      <Link to="/signin" className={buttonVariants({ variant: "outline" })}>
        Sign in
      </Link>
    )
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link to="/profile/$username" params={{ username: session.user.name }}>
          {session.user.image ? (
            <img src={session.user.image} alt="" className="size-12" />
          ) : (
            <div className="size-12 bg-background flex items-center justify-center">
              <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                {session.user.name?.charAt(0).toUpperCase() || "U"}
              </span>
            </div>
          )}
        </Link>
        <Button
          onClick={() => {
            void signOut()
            navigate({ to: "/signin" })
          }}
          variant="outline"
        >
          Sign out
        </Button>
      </div>
    )
  }
}
