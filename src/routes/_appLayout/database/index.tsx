import * as Sentry from "@sentry/tanstackstart-react"
import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Plus } from "lucide-react"
import { Button } from "#/components/ui/button"
import { VinylCard } from "#/components/vinyl/card"
import { getVinylsOptions } from "#/queries/vinyl/query-options"

export const Route = createFileRoute("/_appLayout/database/")({
  loader: async ({ context }) =>
    Sentry.startSpan(
      { name: "loader /_appLayout/database/", op: "function" },
      () => context.queryClient.ensureQueryData(getVinylsOptions())
    ),
  component: RouteComponent,
})

function RouteComponent() {
  const vinylData = useSuspenseQuery(getVinylsOptions())

  return (
    <div className="container mx-auto">
      <div className="xl:max-w-2xl p-2">
        <div className="flex flex-col justify-center mt-5">
          <h1 className="mb-5 text-2xl flex flex-col space-y-2">
            {vinylData.data.map(
              (vinyl) =>
                vinyl.title && (
                  <Link
                    key={vinyl.title}
                    to="/database/vinyl/$vinylTitle"
                    params={{ vinylTitle: vinyl.title }}
                  >
                    <VinylCard
                      title={vinyl.title}
                      artist={vinyl.artist}
                      genre={vinyl}
                    />
                  </Link>
                )
            )}
          </h1>
          <Link to="/database/vinyl/new">
            <Button size="xl" className="text-xl">
              Vinyl Eintragen <Plus className="size-6" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
