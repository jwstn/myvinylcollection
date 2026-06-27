import { getVinylOptions } from "#/queries/vinyl/query-options"
import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/database/vinyl/$vinylTitle")({
  loader: ({ params, context }) => {
    return context.queryClient.ensureQueryData(
      getVinylOptions(params.vinylTitle)
    )
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { vinylTitle } = Route.useParams()
  const vinylData = useSuspenseQuery(getVinylOptions(vinylTitle))
  return <div>{JSON.stringify(vinylData.data, null, 2)}</div>
}
