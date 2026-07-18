import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { BookmarkIcon, LibraryIcon } from "lucide-react";

type VinylCardProps = {
  title: string | null;
  artist: string | null;
  genre: { title: string; value: string } | null;
};

function VinylCard({ title, artist, genre }: VinylCardProps) {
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
  );
}

const meta = {
  title: "Vinyl/VinylCard",
  component: VinylCard,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    title: { control: "text" },
    artist: { control: "text" },
    genre: { control: "object" },
  },
} satisfies Meta<typeof VinylCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Abbey Road",
    artist: "The Beatles",
    genre: { title: "rock", value: "Rock" },
  },
};

export const NullGenre: Story = {
  args: {
    title: "Kind of Blue",
    artist: "Miles Davis",
    genre: null,
  },
};

export const NullValues: Story = {
  args: {
    title: null,
    artist: null,
    genre: null,
  },
};

export const LongTitle: Story = {
  args: {
    title: "The Dark Side of the Moon (Remastered 30th Anniversary Edition)",
    artist: "Pink Floyd",
    genre: { title: "progressive-rock", value: "Progressive Rock" },
  },
};

export const MultipleCards: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4 justify-center">
      <VinylCard
        title="Abbey Road"
        artist="The Beatles"
        genre={{ title: "rock", value: "Rock" }}
      />
      <VinylCard
        title="Kind of Blue"
        artist="Miles Davis"
        genre={{ title: "jazz", value: "Jazz" }}
      />
      <VinylCard
        title="The Dark Side of the Moon"
        artist="Pink Floyd"
        genre={{ title: "progressive-rock", value: "Progressive Rock" }}
      />
      <VinylCard
        title="Back in Black"
        artist="AC/DC"
        genre={{ title: "hard-rock", value: "Hard Rock" }}
      />
    </div>
  ),
};
