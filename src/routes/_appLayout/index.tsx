import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_appLayout/")({
  loader: () => {
    return redirect({ to: "/home" });
  },
});
