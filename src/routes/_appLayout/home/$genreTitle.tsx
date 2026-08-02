import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { VinylCard } from "#/components/vinyl/card";
import type { VinylWithGenre } from "#/db/types";
import { getUserVinylStatesOptions } from "#/queries/user-vinyl/query-options";
import { getVinylBaseOnGenreOptions } from "#/queries/vinyl/query-options";

export const Route = createFileRoute("/_appLayout/home/$genreTitle")({
  loader: ({ params, context }) =>
    Sentry.startSpan({ name: "loader /_appLayout/home/$genreTitle", op: "function" }, async () => {
      const options = getVinylBaseOnGenreOptions(params.genreTitle);
      await context.queryClient.ensureQueryData(options);
      const vinyls = context.queryClient.getQueryData<VinylWithGenre[]>(options.queryKey) ?? [];
      await context.queryClient.ensureQueryData(getUserVinylStatesOptions(vinyls.map((vinyl) => vinyl.vinyl.id)));
    }),
  component: RouteComponent,
});

function RouteComponent() {
  const { genreTitle } = Route.useParams();
  const vinylBasedOnGenreData = useSuspenseQuery(getVinylBaseOnGenreOptions(genreTitle));
  const statesData = useSuspenseQuery(
    getUserVinylStatesOptions(vinylBasedOnGenreData.data.map((vinyl) => vinyl.vinyl.id)),
  );
  const statesByVinylId = new Map(statesData.data.map((state) => [state.vinylId, state]));

  return (
    <div className="mt-4 flex flex-col space-y-2">
      {vinylBasedOnGenreData.data.map((vinylBasedOnGenre) => (
        <div key={vinylBasedOnGenre.vinyl.id}>
          {vinylBasedOnGenre.vinyl.title && (
            <Link to="/database/vinyl/$vinylTitle" params={{ vinylTitle: vinylBasedOnGenre.vinyl.title }}>
              <VinylCard
                id={vinylBasedOnGenre.vinyl.id}
                artist={vinylBasedOnGenre.vinyl.artist}
                name={vinylBasedOnGenre.vinyl.name}
                genre={vinylBasedOnGenre.genre}
                status={statesByVinylId.get(vinylBasedOnGenre.vinyl.id)?.status ?? null}
                favorite={statesByVinylId.get(vinylBasedOnGenre.vinyl.id)?.favorite ?? false}
              />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
