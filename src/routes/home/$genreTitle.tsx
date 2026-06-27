import { getVinylBaseOnGenreOptions } from "#/queries/vinyl/query-options"
import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/home/$genreTitle")({
  loader: ({ params, context }) => {
    return context.queryClient.ensureQueryData(
      getVinylBaseOnGenreOptions(params.genreTitle)
    )
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { genreTitle } = Route.useParams()
  const vinylBasedOnGenreData = useSuspenseQuery(
    getVinylBaseOnGenreOptions(genreTitle)
  )
  return (
    <div className="mt-4 flex flex-col space-y-2">
      {vinylBasedOnGenreData.data.map((vinylBasedOnGenre) => (
        <div key={vinylBasedOnGenre.vinyl.title}>
          <div>
            {vinylBasedOnGenre.vinyl.title} - {vinylBasedOnGenre.vinyl.artist}
          </div>
        </div>
      ))}
    </div>
  )
}
