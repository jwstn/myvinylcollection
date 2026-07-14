import { createFileRoute, Outlet } from "@tanstack/react-router"
import { Fragment } from "react/jsx-runtime"
import * as Sentry from "@sentry/tanstackstart-react"

import Navigation from "#/components/navigation/nav"
import { getSessionOptions } from "#/queries/session/query-options"

export const Route = createFileRoute("/_appLayout")({
  loader: ({ context }) => {
    Sentry.startSpan({ name: "loader /_appLayout", op: "function" }, () => {
      return context.queryClient.ensureQueryData(getSessionOptions())
    })
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <Fragment>
      <Navigation />
      <main className="lg:max-w-4xl mx-auto">
        <Outlet />
      </main>
    </Fragment>
  )
}
