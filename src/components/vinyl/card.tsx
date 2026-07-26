import { Button } from "@base-ui/react";
import { BookmarkIcon, LibraryIcon } from "lucide-react";
import { AuthRestrictWrapper } from "#/components/auth-restricted-wrapper";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "#/components/ui/card";

type Props = {
  name: string | null;
  artist: string | null;
  genre: {
    title: string;
    value: string;
  } | null;
};

function VinylCard({ name, artist, genre }: Props) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{name}</CardTitle>
        <CardDescription>{artist}</CardDescription>
        <CardAction>
          <AuthRestrictWrapper>
            <Button type="button" aria-label="Bookmark vinyl">
              <BookmarkIcon />
            </Button>
          </AuthRestrictWrapper>
        </CardAction>
      </CardHeader>
      <CardFooter className="justify-between text-muted-foreground">
        {genre && (
          <span className="inline-flex gap-2">
            <LibraryIcon className="text-muted-foreground" />
            {genre.value}
          </span>
        )}
        <span className="inline-flex gap-0.5">LP</span>
      </CardFooter>
    </Card>
  );
}

export { VinylCard };
