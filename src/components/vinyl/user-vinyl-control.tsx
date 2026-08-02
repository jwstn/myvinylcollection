import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { DiscAlbumIcon, StarIcon } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "#/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { MetadataItem, MetadataLabel, MetadataValue } from "#/components/ui/metadata";
import { STATUS_LABELS, VINYL_STATUSES, type VinylStatus } from "#/db/vinyl-status";
import { cn } from "#/lib/utils";
import { queryKeys } from "#/queries/query-keys";
import { getSessionOptions } from "#/queries/session/query-options";
import { getUserVinylFavoriteOptions, getUserVinylStatusOptions } from "#/queries/user-vinyl/query-options";
import { removeUserVinylStatusFn, setUserVinylFavoriteFn, setUserVinylStatusFn } from "#/queries/user-vinyl/server-fn";

type Props = {
  vinylId: string;
};

const STATES_QUERY_KEY = ["userVinyl", "states"] as const;

// Status dropdown + independent favorite star, rendered as two metadata rows on the vinyl detail page.
// See wayfinding/ui/tickets/05-status-control-prototype.md (variant A) and 14-favorite-boolean-column.md.
export function UserVinylControl({ vinylId }: Props) {
  const queryClient = useQueryClient();
  const sessionData = useSuspenseQuery(getSessionOptions());
  const statusData = useSuspenseQuery(getUserVinylStatusOptions(vinylId));
  const favoriteData = useSuspenseQuery(getUserVinylFavoriteOptions(vinylId));

  const setStatusMutation = useMutation({
    mutationFn: (status: VinylStatus) => setUserVinylStatusFn({ data: { vinylId, status } }),
    onError: () => toast.error("Could not set status"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userVinyl.status(vinylId) });
      queryClient.invalidateQueries({ queryKey: STATES_QUERY_KEY });
    },
  });
  const removeStatusMutation = useMutation({
    mutationFn: () => removeUserVinylStatusFn({ data: { vinylId } }),
    onError: () => toast.error("Could not remove status"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userVinyl.status(vinylId) });
      queryClient.invalidateQueries({ queryKey: STATES_QUERY_KEY });
    },
  });
  const setFavoriteMutation = useMutation({
    mutationFn: (favorite: boolean) => setUserVinylFavoriteFn({ data: { vinylId, favorite } }),
    onError: () => toast.error("Could not update favorite"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userVinyl.favorite(vinylId) });
      queryClient.invalidateQueries({ queryKey: STATES_QUERY_KEY });
    },
  });

  const isLoggedIn = Boolean(sessionData.data?.user);
  const status = statusData.data;
  const isFavorited = favoriteData.data;
  const isPending = setStatusMutation.isPending || removeStatusMutation.isPending || setFavoriteMutation.isPending;

  return (
    <>
      <MetadataItem>
        <DiscAlbumIcon />
        <MetadataLabel>Status</MetadataLabel>
        <MetadataValue>
          {!isLoggedIn ? (
            <Link to="/signin" className={cn(buttonVariants({ variant: "link" }), "ml-0 pl-0")}>
              Sign in to set status
            </Link>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" size="xs" />} disabled={isPending}>
                {status ? STATUS_LABELS[status] : "Not set"}
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuRadioGroup
                  value={status ?? ""}
                  onValueChange={(value) => {
                    if (value) {
                      setStatusMutation.mutate(value as VinylStatus);
                    }
                  }}
                >
                  {VINYL_STATUSES.map((s) => (
                    <DropdownMenuRadioItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                {status && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => removeStatusMutation.mutate()}>
                      Remove status
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </MetadataValue>
      </MetadataItem>
      <MetadataItem>
        <StarIcon />
        <MetadataLabel>Favorite</MetadataLabel>
        <MetadataValue>
          {!isLoggedIn ? (
            <Link to="/signin" className={cn(buttonVariants({ variant: "link" }), "ml-0 pl-0")}>
              Sign in
            </Link>
          ) : (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
              disabled={isPending}
              onClick={() => setFavoriteMutation.mutate(!isFavorited)}
            >
              <StarIcon className={cn("size-4", { "fill-current text-foreground": isFavorited })} />
            </Button>
          )}
        </MetadataValue>
      </MetadataItem>
    </>
  );
}
