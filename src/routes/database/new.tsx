import {
  createFileRoute,
  Link,
  type ErrorComponentProps,
} from "@tanstack/react-router"
import { useForm } from "@tanstack/react-form"

import * as z from "zod"
import { toast } from "sonner"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field"
import { Input } from "#/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "#/components/ui/input-group"
import { getGenreOptions } from "#/queries/genre/query-options"
import { useSuspenseQuery } from "@tanstack/react-query"

import TagCombobox from "#/components/dashboard/TagCombobox"
import { Button } from "#/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "#/components/ui/popover"
import { CalendarIcon } from "lucide-react"
import { Calendar } from "#/components/ui/calendar"
import { formatDate, isValidDate } from "#/lib/utils"
import { useState } from "react"

export const Route = createFileRoute("/database/new")({
  loader: async ({ context }) => {
    return context.queryClient.ensureQueryData(getGenreOptions())
  },
  component: RouteComponent,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div>
      <pre>{JSON.stringify(error, null, 2)}</pre>
    </div>
  ),
})

const MAX_DESCRIPTION_LENGTH = 200

const formSchema = z.object({
  title: z.string(),
  artist: z.string(),
  description: z.string().max(MAX_DESCRIPTION_LENGTH),
  genre: z.array(z.string()).min(0),
  productLabel: z.string(),
  releaseDate: z.string(),
})

function RouteComponent() {
  const genre = useSuspenseQuery(getGenreOptions())
  const [dateDialogState, setDateDialogState] = useState(false)

  const form = useForm({
    defaultValues: {
      title: "",
      artist: "",
      productLabel: "",
      genre: [] as string[],
      description: "",
      releaseDate: "2001-04-17",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const sanitized = {
        ...value,
        genre: value.genre.filter((s) => s.length > 0),
        releaseDate: value.releaseDate,
      }
      const res = await fetch("/api/genre", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sanitized),
      })
      if (!res.ok) throw new Error("Failed to submit")
      const data = await res.json()
      toast.success("Vinyl was added!", {
        description: <pre>{JSON.stringify(data)}</pre>,
      })
    },
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field
          name="title"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Title</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Title of the Vinyl"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="artist"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Artist/Band</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Name of the Artist/Band"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="productLabel"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Label</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Name of the Label that helped to produce this song"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="genre"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel>Genre</FieldLabel>
                <TagCombobox
                  items={genre.data}
                  values={field.state.value}
                  handleChange={field.handleChange}
                />
                <FieldDescription>
                  What genre match the vinyl??
                </FieldDescription>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="releaseDate"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Release Date</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    placeholder="April 17, 2001"
                    onChange={(event) => {
                      const date = new Date(event.target.value)
                      if (isValidDate(date)) {
                        field.handleChange(formatDate(date))
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault()
                        setDateDialogState(true)
                      }
                    }}
                  />
                  <InputGroupAddon align={"inline-end"}>
                    <Popover
                      open={dateDialogState}
                      onOpenChange={setDateDialogState}
                    >
                      <PopoverTrigger asChild>
                        <InputGroupButton
                          id="date-picker"
                          variant={"ghost"}
                          size={"icon-xs"}
                          aria-label="select date"
                        >
                          <CalendarIcon />
                          <span className="sr-only">Select Date</span>
                        </InputGroupButton>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto overflow-hidden p-0"
                        align="end"
                        alignOffset={-8}
                        sideOffset={10}
                      >
                        <Calendar
                          mode="single"
                          selected={new Date(field.state.value)}
                          onSelect={(date) => {
                            field.handleChange(formatDate(date))
                            setDateDialogState(false)
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </InputGroupAddon>
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
        <form.Field
          name="description"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                <InputGroup>
                  <InputGroupTextarea
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="The Story behind this vinyl is..."
                    rows={6}
                    className="min-h-24 resize-none"
                    aria-invalid={isInvalid}
                  />
                  <InputGroupAddon align="block-end">
                    <InputGroupText className="tabular-nums">
                      {field.state.value.length}/{MAX_DESCRIPTION_LENGTH}{" "}
                      characters
                    </InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>
                  Give the Vinyl an description you like. This can be edited
                  later.
                </FieldDescription>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
      </FieldGroup>

      <div className="w-full mt-10 flex gap-10">
        <Button type="button">
          <Link to="..">Cancel</Link>
        </Button>
        <Button type="submit">Submit</Button>
      </div>
    </form>
  )
}
