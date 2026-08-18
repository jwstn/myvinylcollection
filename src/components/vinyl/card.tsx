import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LibraryIcon, StarIcon } from "lucide-react";
import { toast } from "sonner";
import { AuthRestrictWrapper } from "#/components/auth-restricted-wrapper";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "#/components/ui/card";
import { STATUS_LABELS, type VinylStatus } from "#/db/types";
import { cn } from "#/lib/utils";
import { queryKeys } from "#/queries/query-keys";
import { setUserVinylFavoriteFn } from "#/queries/user-vinyl/server-fn";

type Props = {
  id: string;
  name: string | null;
  artist: string | null;
  genre: string[] | null;
  status: VinylStatus | null;
  favorite: boolean;
};

const STATUS_BADGE_VARIANT: Record<VinylStatus, "default" | "secondary" | "outline"> = {
  collected: "default",
  wishlist: "secondary",
  ordered: "outline",
};

function FavoriteStarButton({ vinylId, favorite }: { vinylId: string; favorite: boolean }) {
  const queryClient = useQueryClient();
  const setFavoriteMutation = useMutation({
    mutationFn: (next: boolean) => setUserVinylFavoriteFn({ data: { vinylId, favorite: next } }),
    onError: () => toast.error("Could not update favorite"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userVinyl.favorite(vinylId) });
      queryClient.invalidateQueries({ queryKey: ["userVinyl", "states"] });
    },
  });

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
      disabled={setFavoriteMutation.isPending}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setFavoriteMutation.mutate(!favorite);
      }}
    >
      <StarIcon className={cn("size-4", { "fill-current text-amber-400": favorite })} />
    </Button>
  );
}

function VinylCard({ id, name, artist, genre, status, favorite }: Props) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <span className="flex items-center gap-2">
            {name}
            {status && <Badge variant={STATUS_BADGE_VARIANT[status]}>{STATUS_LABELS[status]}</Badge>}
          </span>
        </CardTitle>
        <CardDescription>{artist}</CardDescription>
        <CardAction>
          <AuthRestrictWrapper>
            <FavoriteStarButton vinylId={id} favorite={favorite} />
          </AuthRestrictWrapper>
        </CardAction>
      </CardHeader>
      <CardFooter className="justify-between text-muted-foreground">
        {genre !== null && (
          <span className="inline-flex gap-2">
            <LibraryIcon className="text-muted-foreground" />
            {genre.map((g) => (
              <span key={g} className="last:ml-2">
                {g}
              </span>
            ))}
          </span>
        )}
        <span className="inline-flex gap-0.5">LP</span>
      </CardFooter>
    </Card>
  );
}

export { VinylCard };
