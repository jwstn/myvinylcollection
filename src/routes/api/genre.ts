import { updateGenre } from "#/queries/genre/query-options"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/genre")({
  server: {
    handlers: {
      GET: async ({ request, context, next, params, pathname }) => {
        console.log(request, context, next, params, pathname)
        return new Response(
          JSON.stringify({ message: "Hello from '/api/genre'" }),
          {
            headers: { "Content-Type": "application/json" },
          }
        )
      },
      POST: async ({ request }) => {
        const body = (await request.json()) as { value: string }
        await updateGenre({ data: { value: body.value } })
        return new Response(JSON.stringify(body), {
          headers: { "Content-Type": "application/json" },
        })
      },
    },
  },
})
