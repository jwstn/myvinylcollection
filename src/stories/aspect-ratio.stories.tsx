import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { AspectRatio } from "../components/ui/aspect-ratio";

const meta = {
  title: "UI/AspectRatio",
  component: AspectRatio,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof AspectRatio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SixteenByNine: Story = {
  args: {
    ratio: 16 / 9,
  },
  render: (args) => (
    <AspectRatio
      {...args}
      className="w-[400px] bg-muted rounded-lg overflow-hidden"
    >
      <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
        16:9
      </div>
    </AspectRatio>
  ),
};

export const FourByThree: Story = {
  args: {
    ratio: 4 / 3,
  },
  render: (args) => (
    <AspectRatio
      {...args}
      className="w-[400px] bg-muted rounded-lg overflow-hidden"
    >
      <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
        4:3
      </div>
    </AspectRatio>
  ),
};

export const Square: Story = {
  args: {
    ratio: 1,
  },
  render: (args) => (
    <AspectRatio
      {...args}
      className="w-[300px] bg-muted rounded-lg overflow-hidden"
    >
      <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
        1:1
      </div>
    </AspectRatio>
  ),
};

export const Comparison: Story = {
  render: () => (
    <div className="flex gap-4">
      <AspectRatio
        ratio={16 / 9}
        className="w-[200px] bg-muted rounded-lg overflow-hidden"
      >
        <div className="flex h-full items-center justify-center text-muted-foreground text-xs">
          16:9
        </div>
      </AspectRatio>
      <AspectRatio
        ratio={4 / 3}
        className="w-[200px] bg-muted rounded-lg overflow-hidden"
      >
        <div className="flex h-full items-center justify-center text-muted-foreground text-xs">
          4:3
        </div>
      </AspectRatio>
      <AspectRatio
        ratio={1}
        className="w-[200px] bg-muted rounded-lg overflow-hidden"
      >
        <div className="flex h-full items-center justify-center text-muted-foreground text-xs">
          1:1
        </div>
      </AspectRatio>
    </div>
  ),
};
