import { createFileRoute, Outlet } from "@tanstack/react-router"
import Navigation from "#/components/navigation/nav"
import { Fragment } from "react/jsx-runtime"

export const Route = createFileRoute("/_appLayout")({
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
