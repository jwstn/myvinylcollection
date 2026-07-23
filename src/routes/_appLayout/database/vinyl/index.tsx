import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { AuthRestrictWrapper } from "#/components/auth-restricted-wrapper";
import { Button, buttonVariants } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { VinylCard } from "#/components/vinyl/card";
import { cn } from "#/lib/utils";
import { getVinylsOptions } from "#/queries/vinyl/query-options";

export const Route = createFileRoute("/_appLayout/database/vinyl/")({
  loader: ({ context }) =>
    Sentry.startSpan(
      { name: "loader /_appLayout/database/", op: "function" },
      () => context.queryClient.ensureQueryData(getVinylsOptions()),
    ),
  component: RouteComponent,
});

function RouteComponent() {
  const vinylData = useSuspenseQuery(getVinylsOptions());

  return (
    <div className="container mx-auto">
      <div className="xl:min-w-2xl p-2">
        <div className="flex items-center justify-between py-4 gap-10">
          <Input
            className={cn(
              buttonVariants({ size: "xl", variant: null }),
              "flex-1",
            )}
          />
          <AuthRestrictWrapper>
            <Link to="/database/vinyl/new">
              <Button size="xl" className="text-xl">
                Inser vinyl <Plus className="size-6" />
              </Button>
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
                  >
                    <VinylCard
                      name={vinyl.name}
                      artist={vinyl.artist}
                      genre={null}
                    />
                  </Link>
                ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
