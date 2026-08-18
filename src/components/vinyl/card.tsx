import { LibraryIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "#/components/ui/card";
import { cn } from "#/lib/utils";

// function FavoriteStarButton({ vinylId, favorite }: { vinylId: string; favorite: boolean }) {
//   const queryClient = useQueryClient();
//   const setFavoriteMutation = useMutation({
//     mutationFn: (next: boolean) => setUserVinylFavoriteFn({ data: { vinylId, favorite: next } }),
//     onError: () => toast.error("Could not update favorite"),
//     onSettled: () => {
//       queryClient.invalidateQueries({ queryKey: queryKeys.userVinyl.favorite(vinylId) });
//       queryClient.invalidateQueries({ queryKey: ["userVinyl", "states"] });
//     },
//   });

//   return (
//     <Button
//       type="button"
//       variant="ghost"
//       size="icon-xs"
//       aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
//       disabled={setFavoriteMutation.isPending}
//       onClick={(event) => {
//         event.preventDefault();
//         event.stopPropagation();
//         setFavoriteMutation.mutate(!favorite);
//       }}
//     >
//       <StarIcon className={cn("size-4", { "fill-current text-amber-400": favorite })} />
//     </Button>
//   );
// }

function VinylCard({ className, ...props }: React.ComponentProps<"div">) {
  return <Card className="w-full h-full relative" {...props} />;
}

function VinylCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <CardHeader className={cn(className)} {...props} />;
}

function VinylCardTitle({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <CardTitle className={cn(className)} {...props}>
      <span className="inline-flex gap-2 pr-2">{children}</span>
    </CardTitle>
  );
}

function VinylCardStatus({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <Badge variant={"default"} className={cn(className)} {...props}>
      {children}
    </Badge>
  );
}

function VinylCardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <CardDescription className={cn(className)} {...props} />;
}

function VinylCardAction({ className, ...props }: React.ComponentProps<"div">) {
  return <CardAction className={cn(className)} {...props} />;
}

function VinylCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <CardFooter className={cn("justify-between text-muted-foreground mt-auto", className)} {...props} />;
}

type VinylCardGenreProps = {
  genre: string[];
} & React.ComponentProps<"span">;

function VinylCardGenre({ className, genre, ...props }: VinylCardGenreProps) {
  return (
    <span className={cn("inline-flex gap-2", className)} {...props}>
      <LibraryIcon className="text-muted-foreground" />
      {genre.map((g) => (
        <span key={g} className="last:ml-2">
          {g}
        </span>
      ))}
    </span>
  );
}

export {
  VinylCard,
  VinylCardHeader,
  VinylCardTitle,
  VinylCardStatus,
  VinylCardDescription,
  VinylCardAction,
  VinylCardFooter,
  VinylCardGenre,
};
