import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { EditIcon, InfoIcon } from "lucide-react";
import { ProfileCollection } from "#/components/profile/collection";
import { buttonVariants } from "#/components/ui/button";
import {
  ContentBoxGroup,
  ContentBoxGroupAddon,
  ContentBoxGroupContent,
  ContentBoxGroupText,
} from "#/components/ui/content-box";
import type { User } from "#/db/types";
import { getUserQueryOptions } from "#/queries/user/query-options";
import { getUserProfileCollectionOptions } from "#/queries/user-vinyl/query-options";

export const Route = createFileRoute("/_appLayout/profile/$username")({
  loader: ({ context, params }) =>
    Sentry.startSpan({ name: "loader /_appLayout/profile/$username", op: "function" }, async () => {
      const userOptions = getUserQueryOptions(params.username);
      await context.queryClient.ensureQueryData(userOptions);
      const [user] = context.queryClient.getQueryData<User[]>(userOptions.queryKey) ?? [];
      if (user) {
        await context.queryClient.ensureQueryData(getUserProfileCollectionOptions(user.id));
      }
    }),
  component: RouteComponent,
});

function RouteComponent() {
  const params = Route.useParams();
  const {
    data: [user],
  } = useSuspenseQuery(getUserQueryOptions(params.username));

  return (
    <div className="size-full flex flex-col space-y-4 mt-4">
      <div className="inline-flex items-center justify-between">
        <span className="text-2xl text-foreground font-medium">{user.name}</span>
        <Link
          to="/profile/$username/edit"
          params={{ username: user.name }}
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

      <ProfileCollection owner={user} />

      <Outlet />
    </div>
  );
}
