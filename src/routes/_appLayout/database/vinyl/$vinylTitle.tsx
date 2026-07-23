import * as Sentry from "@sentry/tanstackstart-react";
import { useForm } from "@tanstack/react-form";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarCheckIcon,
  CalendarCogIcon,
  DiscAlbumIcon,
  EllipsisIcon,
  TagIcon,
  TextIcon,
  UserIcon,
} from "lucide-react";
import { Fragment } from "react/jsx-runtime";
import { toast } from "sonner";
import * as z from "zod";
import { AuthRestrictWrapper } from "#/components/auth-restricted-wrapper";
import { Button, buttonVariants } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "#/components/ui/card";
import { Field, FieldError, FieldGroup } from "#/components/ui/field";
import {
  InboxItem,
  InboxItemActions,
  InboxItemAvatar,
  InboxItemContent,
  InboxItemDescription,
  InboxItemFooter,
  InboxItemHeader,
  InboxItemTitle,
} from "#/components/ui/inbox-item";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "#/components/ui/input-group";
import { Label } from "#/components/ui/label";
import {
  Metadata,
  MetadataItem,
  MetadataLabel,
  MetadataValue,
} from "#/components/ui/metadata";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { cn, formatDate } from "#/lib/utils";
import { queryKeys } from "#/queries/query-keys";
import {
  getCommentsForVinylOptions,
  getVinylOptions,
} from "#/queries/vinyl/query-options";
import { commentOnVinylFn } from "#/queries/vinyl/server-fn";

export const Route = createFileRoute("/_appLayout/database/vinyl/$vinylTitle")({
  loader: ({ params, context }) =>
    Sentry.startSpan(
      { name: "loader /_appLayout/database/vinyl/$vinylTitle", op: "function" },
      () =>
        Promise.all([
          context.queryClient.ensureQueryData(
            getVinylOptions(params.vinylTitle),
          ),
          context.queryClient.ensureQueryData(
            getCommentsForVinylOptions(params.vinylTitle),
          ),
        ]),
    ),
  component: RouteComponent,
});

const MAX_COMMENT_LENGTH = 500;
const formSchema = z.object({
  comment: z.string().min(1).max(MAX_COMMENT_LENGTH),
});

function RouteComponent() {
  const { vinylTitle } = Route.useParams();
  const queryClient = useQueryClient();
  const vinylData = useSuspenseQuery(getVinylOptions(vinylTitle));
  const commentsData = useSuspenseQuery(getCommentsForVinylOptions(vinylTitle));

  const form = useForm({
    defaultValues: {
      comment: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const response = await commentOnVinylFn({
        data: {
          vinylId: vinylData.data[0].id,
          comment: value.comment,
        },
      });

      if (response === undefined) {
        toast.error("You need to be logged in to comment!", {
          description: (
            <Link
              to="/signin"
              className={cn(buttonVariants({ variant: "link" }), "ml-0 pl-0")}
            >
              To Login
            </Link>
          ),
        });
        form.resetField("comment");
        return;
      }
      toast.success("Comment added!");
      queryClient.invalidateQueries({
        queryKey: queryKeys.comment.forVinyl(vinylTitle),
      });
      form.resetField("comment");
    },
  });

  return (
    <div className="size-full md:max-w-2xl lg:max-w-4xl">
      <Card className="border-none bg-background shadow-none">
        {vinylData.data.map((vinyl) => (
          <Fragment key={vinyl.id}>
            <CardHeader className="px-0">
              <Metadata>
                <MetadataItem>
                  <DiscAlbumIcon />
                  <MetadataLabel>Name</MetadataLabel>
                  <MetadataValue>{vinyl.name}</MetadataValue>
                </MetadataItem>
                <MetadataItem>
                  <UserIcon />
                  <MetadataLabel>Artist</MetadataLabel>
                  <MetadataValue>{vinyl.artist}</MetadataValue>
                </MetadataItem>
                {vinyl.genre.length > 0 && (
                  <MetadataItem>
                    <UserIcon />
                    <MetadataLabel>Genre</MetadataLabel>
                    <MetadataValue className="gap-0">
                      {vinyl.genre.map((genre) => {
                        return (
                          <Fragment key={genre}>
                            <span>{genre}</span>
                            <span className="last:hidden pr-2">,</span>
                          </Fragment>
                        );
                      })}
                    </MetadataValue>
                  </MetadataItem>
                )}
                <MetadataItem>
                  <TagIcon />
                  <MetadataLabel>Label</MetadataLabel>
                  <MetadataValue>{vinyl.label}</MetadataValue>
                </MetadataItem>
                <MetadataItem>
                  <CalendarCheckIcon />
                  <MetadataLabel>Release Date</MetadataLabel>
                  <MetadataValue>
                    {formatDate(new Date(vinyl.releaseDate))}
                  </MetadataValue>
                </MetadataItem>
                <MetadataItem>
                  <CalendarCogIcon />
                  <MetadataLabel>Record Datea</MetadataLabel>
                  <MetadataValue>
                    {formatDate(new Date(vinyl.recordDate))}
                  </MetadataValue>
                </MetadataItem>
              </Metadata>
            </CardHeader>
            <CardContent className="px-0">
              <MetadataItem>
                <TextIcon />
                <MetadataValue>{vinyl.description}</MetadataValue>
              </MetadataItem>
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

      <Label className="my-4">Comments</Label>
      <div className="space-y-4">
        <AuthRestrictWrapper>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.Field name="comment">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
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
                          <Button className="ml-auto" type="submit">
                            Comment
                          </Button>
                        </InputGroupAddon>
                      </InputGroup>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>
            </FieldGroup>
          </form>
        </AuthRestrictWrapper>
        {commentsData.data.map(({ comment, user }) => (
          <InboxItem key={comment.id}>
            <InboxItemAvatar>JD</InboxItemAvatar>
            <InboxItemContent>
              <InboxItemHeader>
                <InboxItemTitle>{user.name}</InboxItemTitle>
              </InboxItemHeader>
              <InboxItemDescription>{comment.text} </InboxItemDescription>
              <InboxItemFooter>
                {/*<InboxItemTime date={new Date().toLocaleTimeString()} time="42">*/}
                <InboxItemActions>
                  <Button variant="outline" size="icon-sm">
                    <EllipsisIcon />
                  </Button>
                </InboxItemActions>
              </InboxItemFooter>
            </InboxItemContent>
          </InboxItem>
        ))}
      </div>
    </div>
  );
}
