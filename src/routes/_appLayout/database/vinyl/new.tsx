import * as Sentry from "@sentry/tanstackstart-react";
import { useForm } from "@tanstack/react-form";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  type ErrorComponentProps,
  Link,
} from "@tanstack/react-router";
import { CalendarIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import * as z from "zod";
import TagCombobox from "#/components/database/TagCombobox";
import { Button } from "#/components/ui/button";
import { Calendar } from "#/components/ui/calendar";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "#/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "#/components/ui/popover";
import { formatDate, isValidDate, toLowerCaseId } from "#/lib/utils";
import { getGenresOptions } from "#/queries/genre/query-options";
import { createVinyl } from "#/queries/vinyl/server-fn";
import type { Item } from "#/routes/_appLayout/database/vinyl/-types";

export const Route = createFileRoute("/_appLayout/database/vinyl/new")({
  loader: async ({ context }) =>
    Sentry.startSpan(
      { name: "loader /_appLayout/database/vinyl/new", op: "function" },
      () => context.queryClient.ensureQueryData(getGenresOptions()),
    ),
  component: RouteComponent,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div>
      <pre>{JSON.stringify(error, null, 2)}</pre>
    </div>
  ),
});

const MAX_DESCRIPTION_LENGTH = 500;

const formSchema = z.object({
  name: z.string(),
  artist: z.string(),
  description: z.string().max(MAX_DESCRIPTION_LENGTH),
  genre: z.array(z.object({ title: z.string(), value: z.string() })).min(0),
  productLabel: z.string(),
  tracklist: z.array(
    z.object({
      title: z.string(),
    }),
  ),
  releaseDate: z.string(),
  recordDate: z.string(),
});

function RouteComponent() {
  const navigate = Route.useNavigate();
  const genre = useSuspenseQuery(getGenresOptions());
  const [releaseDateDialogState, setReleaseDateDialogState] = useState(false);
  const [releaseDateValue, setReleaseDateValue] = useState(
    formatDate(new Date("2001-04-17")),
  );
  const [recordDateDialogState, setRecordDateDialogState] = useState(false);
  const [recordDateValue, setRecordDateValue] = useState(
    formatDate(new Date("1996-04-19")),
  );

  const form = useForm({
    defaultValues: {
      name: "Audioslave",
      artist: "Audioslave",
      productLabel: "Epic",
      genre: [] as Item[],
      tracklist: [{ title: "Cochise" }],
      description: "Test 123",
      releaseDate: formatDate(new Date("2001-04-17")),
      recordDate: formatDate(new Date("1996-04-19")),
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const title = toLowerCaseId(value.name);
      await createVinyl({ data: { ...value, title } });
      toast.success("Vinyl was added!", {
        description: <pre>{JSON.stringify(value)}</pre>,
      });
      navigate({
        to: "/database/vinyl/$vinylTitle",
        params: { vinylTitle: title },
      });
    },
  });

  return (
    <form
      className="max-w-2xl"
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.Field
          name="name"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Name</FieldLabel>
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
            );
          }}
        />
        <form.Field
          name="artist"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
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
            );
          }}
        />
        <form.Field
          name="productLabel"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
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
            );
          }}
        />
        <form.Field
          name="genre"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel>Genre</FieldLabel>
                <pre>{JSON.stringify(field.state.value, null, 2)}</pre>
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
            );
          }}
        />

        <form.Field
          name="releaseDate"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Release Date</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    value={releaseDateValue}
                    onChange={(event) => {
                      setReleaseDateValue(event.target.value);
                      const date = new Date(event.target.value);
                      if (isValidDate(date)) {
                        field.handleChange(event.target.value);
                      }
                    }}
                    placeholder="April 17, 2001"
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setReleaseDateDialogState(true);
                      }
                    }}
                  />
                  <InputGroupAddon align={"inline-end"}>
                    <Popover
                      open={releaseDateDialogState}
                      onOpenChange={setReleaseDateDialogState}
                    >
                      <PopoverTrigger>
                        <InputGroupButton
                          id="release-date-picker"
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
                          selected={
                            field.state.value
                              ? new Date(field.state.value)
                              : undefined
                          }
                          onSelect={(date) => {
                            if (date) {
                              field.handleChange(formatDate(date));
                              setReleaseDateDialogState(false);
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </InputGroupAddon>
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        <form.Field
          name="recordDate"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Record Date</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    value={recordDateValue}
                    onChange={(event) => {
                      setRecordDateValue(event.target.value);
                      const date = new Date(event.target.value);
                      if (isValidDate(date)) {
                        field.handleChange(event.target.value);
                      }
                    }}
                    placeholder="April 17, 2001"
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setRecordDateDialogState(true);
                      }
                    }}
                  />
                  <InputGroupAddon align={"inline-end"}>
                    <Popover
                      open={recordDateDialogState}
                      onOpenChange={setRecordDateDialogState}
                    >
                      <PopoverTrigger>
                        <InputGroupButton
                          id="release-date-picker"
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
                          selected={
                            field.state.value
                              ? new Date(field.state.value)
                              : undefined
                          }
                          onSelect={(date) => {
                            if (date) {
                              field.handleChange(formatDate(date));
                              setRecordDateDialogState(false);
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </InputGroupAddon>
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        <form.Field
          name="tracklist"
          mode="array"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <FieldSet data-invalid={isInvalid}>
                <FieldLegend variant="label">Tracklist</FieldLegend>
                <FieldDescription>
                  Add the tracklist of given vinyl.
                </FieldDescription>
                <FieldGroup className="gap-4">
                  {field.state.value.map((_, index) => (
                    <form.Field
                      // biome-ignore lint/suspicious/noArrayIndexKey: form array items have no unique ID
                      key={index}
                      name={`tracklist[${index}].title`}
                      children={(subField) => {
                        const isSubFieldInvalid =
                          subField.state.meta.isTouched &&
                          !subField.state.meta.isValid;
                        return (
                          <Field
                            orientation="horizontal"
                            data-invalid={isSubFieldInvalid}
                          >
                            <FieldContent>
                              <InputGroup>
                                <InputGroupInput
                                  ref={(element: HTMLInputElement | null) => {
                                    if (
                                      element &&
                                      index === field.state.value.length - 1
                                    ) {
                                      element.focus();
                                    }
                                  }}
                                  id={`tracklist-subfield-${index}`}
                                  name={subField.name}
                                  value={subField.state.value}
                                  onBlur={subField.handleBlur}
                                  onChange={(event) =>
                                    subField.handleChange(event.target.value)
                                  }
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                      event.preventDefault();
                                      field.pushValue({ title: "" });
                                    }
                                  }}
                                  aria-invalid={isSubFieldInvalid}
                                  placeholder="Hey ya!"
                                  type="text"
                                />
                                {field.state.value.length > 1 && (
                                  <InputGroupAddon align="inline-end">
                                    <InputGroupButton
                                      type="button"
                                      variant="ghost"
                                      size="icon-xs"
                                      onClick={() => field.removeValue(index)}
                                      aria-label={`Remove song ${index + 1} from tracklist`}
                                    >
                                      <XIcon />
                                    </InputGroupButton>
                                  </InputGroupAddon>
                                )}
                              </InputGroup>
                              {isSubFieldInvalid && (
                                <FieldError
                                  errors={subField.state.meta.errors}
                                />
                              )}
                            </FieldContent>
                          </Field>
                        );
                      }}
                    />
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => field.pushValue({ title: "" })}
                  >
                    Add Song
                  </Button>
                </FieldGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </FieldSet>
            );
          }}
        />
        <form.Field
          name="description"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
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
            );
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
  );
}
