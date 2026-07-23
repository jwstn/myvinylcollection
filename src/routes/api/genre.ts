import { createFileRoute } from "@tanstack/react-router";
import { updateGenre } from "#/queries/genre/server-fn";

export const Route = createFileRoute("/api/genre")({
  server: {
    handlers: {
      GET: async ({ request, context, next, params, pathname }) => {
        console.log(request, context, next, params, pathname);
        return new Response(
          JSON.stringify({ message: "Hello from '/api/genre'" }),
          {
            headers: { "Content-Type": "application/json" },
          },
        );
      },
      POST: async ({ request }) => {
        const body = (await request.json()) as { title: string; value: string };
        await updateGenre({ data: { value: body.value, title: body.title } });
        return new Response(JSON.stringify(body), {
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
