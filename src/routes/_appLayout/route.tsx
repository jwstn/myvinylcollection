import { createFileRoute, Outlet } from "@tanstack/react-router"
import Navigation from "#/components/navigation/nav"

export const Route = createFileRoute("/_appLayout")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="lg:max-w-4xl">
      <Navigation />
      <Outlet />
    </main>
  )
}
