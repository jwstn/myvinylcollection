import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { BookmarkIcon, DiscAlbumIcon, EditIcon, InfoIcon, PackageIcon } from "lucide-react";
import * as z from "zod";
import { CollectionGrid, EmptyState } from "#/components/profile/user-vinyl-collection";
import { buttonVariants } from "#/components/ui/button";
import {
  ContentBoxGroup,
  ContentBoxGroupAddon,
  ContentBoxGroupContent,
  ContentBoxGroupText,
} from "#/components/ui/content-box";

import type { User } from "#/db/types";
import { cn } from "#/lib/utils";
import { getUserQueryOptions } from "#/queries/user/query-options";
import {
  getUserVinylCountByStatusOptions,
  getVinylCollectionByStatusOptions,
} from "#/queries/user-vinyl/query-options";

export const Route = createFileRoute("/_appLayout/profile/$username")({
  validateSearch: zodValidator(
    z.object({
      collectionStatus: z.enum(["collected", "wishlist", "ordered"]).optional(),
    }),
  ),
  beforeLoad: ({ search }) => ({ collectionStatus: search.collectionStatus }),
  loaderDeps: ({ search: { collectionStatus } }) => ({ collectionStatus: collectionStatus ?? "collected" }),
  loader: ({ context, params, deps }) =>
    Sentry.startSpan({ name: "loader /_appLayout/profile/$username", op: "function" }, async () => {
      const userOptions = getUserQueryOptions(params.username);
      await context.queryClient.ensureQueryData(userOptions);
      const [user] = context.queryClient.getQueryData<User[]>(userOptions.queryKey) ?? [];
      if (user) {
        await context.queryClient.ensureQueryData(getVinylCollectionByStatusOptions(user.id, deps.collectionStatus));
        await context.queryClient.ensureQueryData(getUserVinylCountByStatusOptions(user.id, deps.collectionStatus));
      }
    }),
  component: RouteComponent,
});

function RouteComponent() {
  const params = Route.useParams();
  const {
    data: [user],
  } = useSuspenseQuery(getUserQueryOptions(params.username));
  const { collectionStatus } = Route.useLoaderDeps();

  const { data: userVinylByStatusData } = useSuspenseQuery(
    getVinylCollectionByStatusOptions(user.id, collectionStatus),
  );
  const { data: userVinylCount } = useSuspenseQuery(getUserVinylCountByStatusOptions(user.id, collectionStatus));
  return (
    <div className="size-full flex flex-col space-y-4 mt-4">
      <div className="inline-flex items-center justify-between">
        <span className="text-2xl text-foreground font-medium">{user.name}</span>
        <Link
          to="/profile/$username/edit"
          params={{ username: user.name }}
          search={(prev) => ({ ...prev })}
          className={buttonVariants({
            size: "icon-sm",
            variant: "ghost",
          })}
        >
          <EditIcon className="size-5" />
        </Link>
      </div>

      <div className="w-full min-h-64 h-64 relative">
        <div className="w-full h-1/2 bg-secondary"></div>
        <div className="w-full h-1/2 bg-primary"></div>
        <div className="group/pb absolute rounded-full size-40 left-1/2 border-4 top-1/2 -translate-y-1/2 -translate-x-1/2">
          {user.image && (
            <img src={user.image} alt={`${user.name}'s avatar`} className="size-full rounded-full bg-cover" />
          )}
          <Link
            to="/profile/$username/edit"
            params={{ username: user.name }}
            search={(prev) => ({ ...prev })}
            className="size-full bg-primary/40 hidden group-hover/pb:flex items-center justify-center rounded-full"
          >
            <EditIcon className="size-10 text-white" />
          </Link>
        </div>
      </div>

      <ContentBoxGroup>
        <ContentBoxGroupAddon align="block-start" className="border-b">
          <InfoIcon className="size-5" />
          <ContentBoxGroupText className="text-base">About</ContentBoxGroupText>
        </ContentBoxGroupAddon>
        <ContentBoxGroupContent>dasdas</ContentBoxGroupContent>
      </ContentBoxGroup>

      <section aria-label="Collection" className="space-y-4">
        <h2 className="text-xl font-medium">Collection</h2>
        <div className="flex gap-6">
          <nav aria-label="Collection filters" className="flex shrink-0 flex-col gap-1">
            <Link
              to="/profile/$username"
              params={{ username: user.name }}
              search={(prev) => ({ ...prev, collectionStatus: "collected" })}
              className={cn(buttonVariants({ size: "lg", variant: "default" }), "justify-center")}
            >
              <span className="inline-flex items-center gap-2">
                <DiscAlbumIcon className="size-4" />
                Collected
              </span>
              <span className="tabular-nums">
                {userVinylCount.filter((value) => value.status === "collected")[0].count}
              </span>
            </Link>
            <Link
              to="/profile/$username"
              params={{ username: user.name }}
              search={(prev) => ({ ...prev, collectionStatus: "wishlist" })}
              className={cn(buttonVariants({ size: "lg", variant: "default" }), "justify-center")}
            >
              <span className="inline-flex items-center gap-2">
                <BookmarkIcon className="size-4" />
                Wishlist
              </span>
              {userVinylCount.filter((value) => value.status === "wishlist")[0].count}
            </Link>
            <Link
              to="/profile/$username"
              params={{ username: user.name }}
              search={(prev) => ({ ...prev, collectionStatus: "ordered" })}
              className={cn(buttonVariants({ size: "lg", variant: "default" }), "justify-center")}
            >
              <span className="inline-flex items-center gap-2">
                <PackageIcon className="size-4" />
                Ordered
              </span>
              {userVinylCount.filter((value) => value.status === "ordered")[0].count}
            </Link>
          </nav>
          <div className="min-w-0 flex-1">
            {userVinylByStatusData.length === 0 && <EmptyState status={collectionStatus} />}

            <div className="flex flex-row flex-wrap gap-2 flex-1 shrink-0">
              {userVinylByStatusData.length !== 0 &&
                userVinylByStatusData.map((vinyl) => (
                  <CollectionGrid key={vinyl.id} vinyl={vinyl} status={collectionStatus} />
                ))}
            </div>
          </div>
        </div>
      </section>

      <Outlet />
    </div>
  );
}
