import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { buttonVariants } from "#/components/ui/button";
import { toLowerCaseId } from "#/lib/utils";
import { getGenresOptions } from "#/queries/genre/query-options";

export const Route = createFileRoute("/_appLayout/home")({
  loader: ({ location }) =>
    Sentry.startSpan(
      { name: "loader /_appLayout/home", op: "function" },
      () => ({ locationHref: location.href }),
    ),
  component: RouteComponent,
});

function RouteComponent() {
  const genresData = useSuspenseQuery(getGenresOptions());
  const loaderData = Route.useLoaderData();

  return (
    <div>
      <h1 className="text-4xl font-bold">Recently added!</h1>
      <div className="mt-10 flex gap-2">
        {genresData.data.map((genre) => (
          <Link
            key={genre.title}
            to="/home/$genreTitle"
            params={{ genreTitle: genre.title }}
            activeOptions={{
              includeHash: loaderData.locationHref.includes(
                toLowerCaseId(genre.title),
              ),
            }}
          >
            {({ isActive }) => {
              return (
                <span
                  className={buttonVariants({
                    variant: isActive ? "default" : "secondary",
                  })}
                >
                  {genre.value}
                </span>
              );
            }}
          </Link>
        ))}
      </div>
      <Outlet />
    </div>
  );
}
