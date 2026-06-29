import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table"
import { getVinylOptions } from "#/queries/vinyl/query-options"
import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Fragment } from "react/jsx-runtime"

export const Route = createFileRoute("/database/vinyl/$vinylTitle")({
  loader: ({ params, context }) => {
    return context.queryClient.ensureQueryData(
      getVinylOptions(params.vinylTitle)
    )
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { vinylTitle } = Route.useParams()
  const vinylData = useSuspenseQuery(getVinylOptions(vinylTitle))
  return (
    <Card className="border-none bg-background shadow-none">
      {vinylData.data.map((vinyl) => (
        <Fragment key={vinyl.id}>
          <CardHeader>
            <CardTitle>{vinyl.title}</CardTitle>
            <CardDescription>{vinyl.artist}</CardDescription>
            <h1>{vinyl.label}</h1>
            <span>{new Date(vinyl.releaseDate).toLocaleDateString()}</span>
            <span>{new Date(vinyl.recordDate).toLocaleDateString()}</span>
          </CardHeader>
          <CardContent>
            <p>{vinyl.description}</p>
          </CardContent>
          <CardFooter>
            {vinyl.tracklist && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Track Name</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vinyl.tracklist.map((track) => (
                    <TableRow key={track.title}>
                      <TableCell>{track.title}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardFooter>
        </Fragment>
      ))}
    </Card>
  )
}
