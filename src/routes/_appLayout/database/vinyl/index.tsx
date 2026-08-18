import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { AuthRestrictWrapper } from "#/components/auth-restricted-wrapper";
import { buttonVariants } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import {
  VinylCard,
  VinylCardAction,
  VinylCardDescription,
  VinylCardFooter,
  VinylCardGenre,
  VinylCardHeader,
  VinylCardStatus,
  VinylCardTitle,
} from "#/components/vinyl/card";
import type { Vinyl } from "#/db/types";
import { cn } from "#/lib/utils";
import { getUserVinylStatesOptions } from "#/queries/user-vinyl/query-options";
import { getVinylsOptions } from "#/queries/vinyl/query-options";

export const Route = createFileRoute("/_appLayout/database/vinyl/")({
  loader: ({ context }) =>
    Sentry.startSpan({ name: "loader /_appLayout/database/", op: "function" }, async () => {
      await context.queryClient.ensureQueryData(getVinylsOptions());
      const vinyls = context.queryClient.getQueryData<Vinyl[]>(getVinylsOptions().queryKey) ?? [];
      await context.queryClient.ensureQueryData(getUserVinylStatesOptions(vinyls.map((vinyl) => vinyl.id)));
    }),
  component: RouteComponent,
});

function RouteComponent() {
  const vinylData = useSuspenseQuery(getVinylsOptions());
  const statesData = useSuspenseQuery(getUserVinylStatesOptions(vinylData.data.map((vinyl) => vinyl.id)));
  const statesByVinylId = new Map(statesData.data.map((state) => [state.vinylId, state]));

  return (
    <div className="container mx-auto">
      <div className="xl:min-w-2xl p-2">
        <div className="flex items-center justify-between py-4 gap-10">
          <Input aria-label="Search vinyl" className={cn(buttonVariants({ size: "xl", variant: null }), "flex-1")} />
          <AuthRestrictWrapper>
            <Link to="/database/vinyl/new" className={`${buttonVariants({ size: "xl" })} text-xl`}>
              Insert vinyl <Plus className="size-6" data-icon="inline-end" />
            </Link>
          </AuthRestrictWrapper>
        </div>
        <div className="flex flex-col justify-center mt-5">
          <div className="flex flex-row flex-wrap gap-2">
            {vinylData.data.map(
              (vinyl) =>
                vinyl.title && (
                  <Link
                    key={vinyl.title}
                    to="/database/vinyl/$vinylTitle"
                    className="min-w-xs"
                    params={{ vinylTitle: vinyl.title }}
                    aria-label={`${vinyl.name} by ${vinyl.artist}`}
                  >
                    <VinylCard>
                      <VinylCardHeader>
                        <VinylCardTitle>
                          {vinyl.name}
                          <VinylCardStatus>{statesByVinylId.get(vinyl.id)?.status}</VinylCardStatus>
                        </VinylCardTitle>
                        <VinylCardDescription>{vinyl.artist}</VinylCardDescription>
                        <VinylCardAction>Foobar</VinylCardAction>
                      </VinylCardHeader>
                      <VinylCardFooter>
                        <VinylCardGenre genre={vinyl.genre} />
                      </VinylCardFooter>
                    </VinylCard>
                  </Link>
                ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
