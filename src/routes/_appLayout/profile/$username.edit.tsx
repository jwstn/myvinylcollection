import * as Sentry from "@sentry/tanstackstart-react";
import { useForm } from "@tanstack/react-form";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { XIcon } from "lucide-react";
import { useRef } from "react";
import * as z from "zod";
import { Button, buttonVariants } from "#/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { queryKeys } from "#/queries/query-keys";
import { getUserQueryOptions } from "#/queries/user/query-options";
import { updateUserFn } from "#/queries/user/server-fn";

export const Route = createFileRoute("/_appLayout/profile/$username/edit")({
  loader: ({ context, params }) => {
    Sentry.startSpan(
      { name: "loader /_appLayout/profile/$username/edit", op: "function" },
      () => {
        return context.queryClient.ensureQueryData(
          getUserQueryOptions(params.username),
        );
      },
    );
  },
  component: RouteComponent,
});

const formSchema = z.object({
  name: z.string(),
  email: z.email(),
  image: z.string(),
});

function RouteComponent() {
  const params = Route.useParams();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const {
    data: [user],
  } = useSuspenseQuery(getUserQueryOptions(params.username));

  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    defaultValues: {
      name: user.name ?? "",
      email: user.email ?? "",
      image: user.image ?? "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      await updateUserFn({
        data: {
          id: user.id,
          username: value.name,
          email: value.email,
          image: value.image,
        },
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.user.one(value.name),
      });
      navigate({ to: ".." });
    },
  });

  return (
    <div className="absolute inset-0 w-full h-full bg-black/60 flex items-center justify-center">
      <Card className="lg:min-w-lg">
        <CardHeader>
          <CardAction>
            <Link
              to=".."
              className={buttonVariants({
                variant: "ghost",
                size: "icon-xs",
              })}
            >
              <XIcon className="size-6" />
            </Link>
          </CardAction>
          <CardTitle>Edit Profile</CardTitle>
          <CardDescription>Foobar</CardDescription>
        </CardHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          <CardContent className="space-y-6">
            <form.Field name="name">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Username</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      aria-invalid={isInvalid}
                      placeholder="username"
                      autoComplete="name"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>
            <form.Field name="email">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field>
                    <FieldLabel htmlFor={field.name}>E-Mail</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      aria-invalid={isInvalid}
                      placeholder="email"
                      type="email"
                      autoComplete="email"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="image">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field>
                    <FieldLabel htmlFor={field.name}>
                      Profile Picture
                    </FieldLabel>
                    <Input
                      ref={fileInputRef}
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            field.handleChange(e.target?.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      aria-invalid={isInvalid}
                      placeholder="email"
                      type="file"
                      accept="image/*"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>
          </CardContent>
          <CardFooter className="mt-6 inline-flex items-center justify-between w-full">
            <Button type="submit">Update Profile</Button>
            <Link to=".." className={buttonVariants({ variant: "outline" })}>
              Cancel
            </Link>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
