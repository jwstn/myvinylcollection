import { Button } from "#/components/ui/button"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Plus } from "lucide-react"

export const Route = createFileRoute("/database/")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="container mx-auto">
      <div className="xl:max-w-2xl mx-auto p-2">
        <div className="flex items-center flex-col justify-center mt-5">
          <h1 className="mb-5 text-2xl">
            Es konnten keine Vinyl's gefunden werden!
          </h1>
          <Link to="/database/new">
            <Button size="xl" className="text-xl">
              Vinyl Eintragen <Plus className="size-6" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
