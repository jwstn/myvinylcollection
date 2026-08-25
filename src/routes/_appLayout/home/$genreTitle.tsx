import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { VinylCard, VinylCardDescription, VinylCardHeader, VinylCardTitle } from "#/components/vinyl/card";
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

  return (
    <div className="w-full mt-4 flex flex-col gap-2 flex-1 shrink-0">
      {vinylBasedOnGenreData.data.map((vinylBasedOnGenre) => (
        <div key={vinylBasedOnGenre.vinyl.id}>
          {vinylBasedOnGenre.vinyl.title && (
            <Link
              to="/database/vinyl/$vinylTitle"
              params={{ vinylTitle: vinylBasedOnGenre.vinyl.title }}
              className="min-w-20"
            >
              <VinylCard id={vinylBasedOnGenre.vinyl.id}>
                <VinylCardHeader>
                  <VinylCardTitle>{vinylBasedOnGenre.vinyl.name}</VinylCardTitle>
                  <VinylCardDescription>{vinylBasedOnGenre.vinyl.artist}</VinylCardDescription>
                </VinylCardHeader>
              </VinylCard>
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
