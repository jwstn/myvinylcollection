import { getSession } from "#/lib/auth.functions"
import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/_appLayout/profile")({
  beforeLoad: async ({ location }) => {
    const session = await getSession()

    if (!session) {
      throw redirect({
        to: "/signin",
        search: { redirect: location.href },
      })
    }

    return { user: session.user }
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_appLayout/profile"!</div>
}
