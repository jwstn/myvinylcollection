import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { StarIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import { queryKeys } from "#/queries/query-keys";
import { getUserVinylFavoriteOptions } from "#/queries/user-vinyl/query-options";
import { setUserVinylFavoriteFn } from "#/queries/user-vinyl/server-fn";

type Props = {
  vinylId: string;
};

const STATES_QUERY_KEY = ["userVinyl", "states"] as const;

export function VinylFavoriteForm({ vinylId }: Props) {
  const queryClient = useQueryClient();
  const favoriteData = useSuspenseQuery(getUserVinylFavoriteOptions(vinylId));

  const setFavoriteMutation = useMutation({
    mutationFn: (favorite: boolean) => setUserVinylFavoriteFn({ data: { vinylId, favorite } }),
    onError: () => toast.error("Could not update favorite"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userVinyl.favorite(vinylId) });
      queryClient.invalidateQueries({ queryKey: STATES_QUERY_KEY });
    },
  });

  const isFavorited = favoriteData.data;

  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
      onClick={() => setFavoriteMutation.mutate(!isFavorited)}
    >
      <StarIcon className={cn("size-4", { "fill-current text-foreground": isFavorited })} />
    </Button>
  );
}
