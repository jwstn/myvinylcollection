import * as Sentry from "@sentry/tanstackstart-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  CalendarCheckIcon,
  CalendarCogIcon,
  DiscAlbumIcon,
  EllipsisIcon,
  StarIcon,
  TagIcon,
  TextIcon,
  UserIcon,
} from "lucide-react";
import { Fragment } from "react/jsx-runtime";
import { AuthRestrictWrapper } from "#/components/auth-restricted-wrapper";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "#/components/ui/card";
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
import { Label } from "#/components/ui/label";
import { Metadata, MetadataItem, MetadataLabel, MetadataValue } from "#/components/ui/metadata";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/components/ui/table";
import { VinylCommentForm } from "#/components/vinyl/vinyl-comment-form";
import { VinylFavoriteForm } from "#/components/vinyl/vinyl-favorite-form";
import { VinylStatusForm } from "#/components/vinyl/vinyl-status-form";
import { formatDate } from "#/lib/utils";
import { getCommentsForVinylOptions, getVinylByTitleOptions } from "#/queries/vinyl/query-options";

export const Route = createFileRoute("/_appLayout/database/vinyl/$vinylTitle")({
  loader: ({ params, context }) =>
    Sentry.startSpan({ name: "loader /_appLayout/database/vinyl/$vinylTitle", op: "function" }, () =>
      Promise.all([
        context.queryClient.ensureQueryData(getVinylByTitleOptions(params.vinylTitle)),
        context.queryClient.ensureQueryData(getCommentsForVinylOptions(params.vinylTitle)),
      ]),
    ),
  component: RouteComponent,
});

function RouteComponent() {
  const { vinylTitle } = Route.useParams();
  const vinylData = useSuspenseQuery(getVinylByTitleOptions(vinylTitle));
  const commentsData = useSuspenseQuery(getCommentsForVinylOptions(vinylTitle));

  return (
    <div className="size-full md:max-w-2xl lg:max-w-4xl">
      <Card className="border-none bg-background shadow-none">
        <CardHeader className="px-0">
          <Metadata>
            <MetadataItem>
              <DiscAlbumIcon />
              <MetadataLabel>Name</MetadataLabel>
              <MetadataValue>{vinylData.data.name}</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <UserIcon />
              <MetadataLabel>Artist</MetadataLabel>
              <MetadataValue>{vinylData.data.artist}</MetadataValue>
            </MetadataItem>
            {vinylData.data.genre.length > 0 && (
              <MetadataItem>
                <UserIcon />
                <MetadataLabel>Genre</MetadataLabel>
                <MetadataValue className="gap-0">
                  {vinylData.data.genre.map((genre) => {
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
              <MetadataValue>{vinylData.data.label}</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <CalendarCheckIcon />
              <MetadataLabel>Release Date</MetadataLabel>
              <MetadataValue>{formatDate(new Date(vinylData.data.releaseDate))}</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <CalendarCogIcon />
              <MetadataLabel>Record Datea</MetadataLabel>
              <MetadataValue>{formatDate(new Date(vinylData.data.recordDate))}</MetadataValue>
            </MetadataItem>
            <AuthRestrictWrapper>
              <MetadataItem>
                <DiscAlbumIcon />
                <MetadataLabel>Status</MetadataLabel>
                <MetadataValue>
                  <VinylStatusForm vinylId={vinylData.data.id} />
                </MetadataValue>
              </MetadataItem>
            </AuthRestrictWrapper>
            <MetadataItem>
              <StarIcon />
              <MetadataLabel>Favorite</MetadataLabel>
              <MetadataValue>
                <VinylFavoriteForm vinylId={vinylData.data.id} />
              </MetadataValue>
            </MetadataItem>
          </Metadata>
        </CardHeader>
        <CardContent className="px-0">
          <MetadataItem>
            <TextIcon />
            <MetadataValue>{vinylData.data.description}</MetadataValue>
          </MetadataItem>
        </CardContent>
        <CardFooter className="px-0">
          {vinylData.data.tracklist && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Track Name</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vinylData.data.tracklist.map((track) => (
                  <TableRow key={track.title}>
                    <TableCell>{track.title}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardFooter>
      </Card>

      <Label className="my-4">Comments</Label>
      <div className="space-y-4">
        <AuthRestrictWrapper>
          <VinylCommentForm vinylId={vinylData.data.id} vinylTitle={vinylTitle} />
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
                  <Button variant="outline" size="icon-sm" aria-label="More actions">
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
