import { VinylCard } from "#/components/vinyl/card"
import { getVinylBaseOnGenreOptions } from "#/queries/vinyl/query-options"
import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"

export const Route = createFileRoute("/_appLayout/home/$genreTitle")({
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
          {vinylBasedOnGenre.vinyl.title && (
            <Link
              to="/database/vinyl/$vinylTitle"
              params={{ vinylTitle: vinylBasedOnGenre.vinyl.title }}
            >
              <VinylCard
                artist={vinylBasedOnGenre.vinyl.artist}
                title={vinylBasedOnGenre.vinyl.title}
                genre={vinylBasedOnGenre.genre}
              />
            </Link>
          )}
        </div>
      ))}
    </div>
  )
}
