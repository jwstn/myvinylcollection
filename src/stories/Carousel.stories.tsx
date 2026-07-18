import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "../components/ui/carousel";

const meta = {
  title: "UI/Carousel",
  component: Carousel,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  { id: 1, title: "Abbey Road", artist: "The Beatles" },
  { id: 2, title: "Dark Side of the Moon", artist: "Pink Floyd" },
  { id: 3, title: "Rumours", artist: "Fleetwood Mac" },
  { id: 4, title: "Hotel California", artist: "Eagles" },
  { id: 5, title: "Led Zeppelin IV", artist: "Led Zeppelin" },
  { id: 6, title: "Thriller", artist: "Michael Jackson" },
];

export const Horizontal: Story = {
  render: () => (
    <div className="w-[400px]">
      <Carousel>
        <CarouselContent>
          {items.map((item) => (
            <CarouselItem key={item.id}>
              <div className="flex h-40 items-center justify-center rounded-lg border bg-muted p-4">
                <div className="text-center">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.artist}</p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="h-[300px]">
      <Carousel orientation="vertical">
        <CarouselContent className="h-[250px]">
          {items.slice(0, 4).map((item) => (
            <CarouselItem key={item.id}>
              <div className="flex h-full items-center justify-center rounded-lg border bg-muted p-4">
                <div className="text-center">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.artist}</p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
};

export const SingleItem: Story = {
  render: () => (
    <div className="w-[400px]">
      <Carousel opts={{ loop: true }}>
        <CarouselContent>
          {items.slice(0, 1).map((item) => (
            <CarouselItem key={item.id}>
              <div className="flex h-40 items-center justify-center rounded-lg border bg-muted p-4">
                <div className="text-center">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.artist}</p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
};

export const WithoutNavigation: Story = {
  render: () => (
    <div className="w-[400px]">
      <Carousel>
        <CarouselContent>
          {items.slice(0, 3).map((item) => (
            <CarouselItem key={item.id}>
              <div className="flex h-40 items-center justify-center rounded-lg border bg-muted p-4">
                <div className="text-center">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.artist}</p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  ),
};

export const Looping: Story = {
  render: () => (
    <div className="w-[400px]">
      <Carousel opts={{ loop: true }}>
        <CarouselContent>
          {items.slice(0, 3).map((item) => (
            <CarouselItem key={item.id}>
              <div className="flex h-40 items-center justify-center rounded-lg border bg-muted p-4">
                <div className="text-center">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.artist}</p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
};
