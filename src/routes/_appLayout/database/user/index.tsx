import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getUsersQueryOptions } from "#/queries/user/query-options";

export const Route = createFileRoute("/_appLayout/database/user/")({
  context: () => ({
    usersQueryOptions: getUsersQueryOptions(),
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(context.usersQueryOptions);
  },
  component: RouteComponent,
});

function RouteComponent() {
  const routeContext = Route.useRouteContext();
  const { data } = useSuspenseQuery(routeContext.usersQueryOptions);
  return (
    <div className="w-full h-full flex">
      {data.map((user) => {
        return (
          <Link key={user.id} to="/profile/$username" params={{ username: user.name }}>
            {user.name}
          </Link>
        );
      })}
    </div>
  );
}
