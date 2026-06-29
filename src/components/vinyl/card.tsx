import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import { Button } from "@base-ui/react"
import { BookmarkIcon, LibraryIcon } from "lucide-react"

type Props = {
  title: string | null
  artist: string | null
  genre: {
    title: string
    value: string
  } | null
}

function VinylCard({ title, artist, genre }: Props) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{artist}</CardDescription>
        <CardAction>
          <Button type="button">
            <BookmarkIcon />
          </Button>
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
  )
}

export { VinylCard }
