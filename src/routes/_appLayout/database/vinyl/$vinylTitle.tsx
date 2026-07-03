import * as Sentry from "@sentry/tanstackstart-react"
import { useForm } from "@tanstack/react-form"
import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Fragment } from "react/jsx-runtime"
import { toast } from "sonner"
import * as z from "zod"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "#/components/ui/input-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table"
import { getVinylOptions } from "#/queries/vinyl/query-options"

export const Route = createFileRoute("/_appLayout/database/vinyl/$vinylTitle")({
  loader: ({ params, context }) =>
    Sentry.startSpan(
      { name: "loader /_appLayout/database/vinyl/$vinylTitle", op: "function" },
      () =>
        context.queryClient.ensureQueryData(getVinylOptions(params.vinylTitle))
    ),
  component: RouteComponent,
})

const MAX_COMMENT_LENGTH = 500
const formSchema = z.object({
  comment: z.string().max(MAX_COMMENT_LENGTH),
})

function RouteComponent() {
  const { vinylTitle } = Route.useParams()
  const vinylData = useSuspenseQuery(getVinylOptions(vinylTitle))

  const form = useForm({
    defaultValues: {
      comment: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      toast.success("Comment added!", {
        description: <pre>{JSON.stringify(value.comment)}</pre>,
      })
    },
  })

  return (
    <div className="size-full">
      <Card className="border-none bg-background shadow-none">
        {vinylData.data.map((vinyl) => (
          <Fragment key={vinyl.id}>
            <CardHeader className="px-0">
              <CardTitle>{vinyl.title}</CardTitle>
              <CardDescription>{vinyl.artist}</CardDescription>
              <h1>{vinyl.label}</h1>
              <span>{new Date(vinyl.releaseDate).toLocaleDateString()}</span>
              <span>{new Date(vinyl.recordDate).toLocaleDateString()}</span>
            </CardHeader>
            <CardContent className="px-0">
              <p>{vinyl.description}</p>
            </CardContent>
            <CardFooter className="px-0">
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

      <div className="mt-10">
        <form>
          <FieldGroup>
            <form.Field name="comment">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Comment</FieldLabel>
                    <InputGroup>
                      <InputGroupTextarea
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        placeholder="Leave a Comment. Something you want to know or want to tell other members!"
                        rows={6}
                        className="min-h-24 resize-none"
                        aria-invalid={isInvalid}
                      />
                      <InputGroupAddon align="block-end">
                        <InputGroupText className="tabular-nums">
                          {field.state.value.length}/{MAX_COMMENT_LENGTH}{" "}
                          characters
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            </form.Field>
          </FieldGroup>
        </form>
      </div>
    </div>
  )
}
