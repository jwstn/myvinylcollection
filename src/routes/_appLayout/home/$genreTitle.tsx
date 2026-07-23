import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { VinylCard } from "#/components/vinyl/card";
import { getVinylBaseOnGenreOptions } from "#/queries/vinyl/query-options";

export const Route = createFileRoute("/_appLayout/home/$genreTitle")({
  loader: ({ params, context }) =>
    Sentry.startSpan(
      { name: "loader /_appLayout/home/$genreTitle", op: "function" },
      () =>
        context.queryClient.ensureQueryData(
          getVinylBaseOnGenreOptions(params.genreTitle),
        ),
    ),
  component: RouteComponent,
});

function RouteComponent() {
  const { genreTitle } = Route.useParams();
  const vinylBasedOnGenreData = useSuspenseQuery(
    getVinylBaseOnGenreOptions(genreTitle),
  );
  return (
    <div className="mt-4 flex flex-col space-y-2">
      {vinylBasedOnGenreData.data.map((vinylBasedOnGenre) => (
        <div key={vinylBasedOnGenre.vinyl.id}>
          {vinylBasedOnGenre.vinyl.title && (
            <Link
              to="/database/vinyl/$vinylTitle"
              params={{ vinylTitle: vinylBasedOnGenre.vinyl.title }}
            >
              <VinylCard
                artist={vinylBasedOnGenre.vinyl.artist}
                name={vinylBasedOnGenre.vinyl.name}
                genre={vinylBasedOnGenre.genre}
              />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
